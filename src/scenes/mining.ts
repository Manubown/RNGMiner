import { selectLastDig, selectLayers, type GameState, type LastDig, type TierId } from "../core";
import { drawDepthGauge } from "./depthGauge";
import { layerLook, type LayerLook } from "./layerLooks";
import { TIER_COLORS } from "./palette";
import type { Scene } from "./scene";

// The Scene is laid out in a fixed world, scaled to fit the canvas; the cave
// and the floor stretch to fill whatever space is left around it, the cave
// taking the larger share.
const WORLD_WIDTH = 240;
const WORLD_HEIGHT = 180;
const FLOOR_Y = 132;
const CAVE_SHARE = 0.7;

// The pickaxe turns about the miner's shoulder. Angles are in radians from
// pointing right, growing clockwise.
const SHOULDER_X = 104;
const SHOULDER_Y = FLOOR_Y - 29;
const HANDLE_LENGTH = 26;
const REST_ANGLE = -1.95;
const RAISED_ANGLE = -2.45;
const STRIKE_ANGLE = 0.1;
const IMPACT_X = SHOULDER_X + Math.cos(STRIKE_ANGLE) * HANDLE_LENGTH;
const IMPACT_Y = SHOULDER_Y + Math.sin(STRIKE_ANGLE) * HANDLE_LENGTH;

// The swing, in milliseconds after the Dig. The Find leaves the rock on impact.
const WINDUP_MS = 70;
const IMPACT_MS = 140;
const HOLD_MS = 200;
const RECOVER_MS = 360;

// The Find, in milliseconds after impact.
const FIND_X = 118;
const FIND_Y = 46;
const FIND_FLIGHT_MS = 350;
const FIND_FADE_START_MS = 2000;
const FIND_FADE_END_MS = 2400;
const REPLACED_FADE_MS = 160;
const DEBRIS_MS = 500;
/** How long the Scene takes to come out of black after the miner moves to another layer. */
const LAYER_FADE_MS = 400;

const OUTLINE_COLOR = "#1a120c";

/** Ore specks in the rock face: where they sit and the tier they hint at. */
const SPECKS: readonly (readonly [number, number, TierId])[] = [
  [146, 92, "common"],
  [160, 72, "uncommon"],
  [178, 102, "common"],
  [196, 62, "rare"],
  [204, 116, "common"],
  [222, 84, "epic"],
  [170, 120, "uncommon"],
  [214, 50, "common"],
];

interface ShownFind {
  readonly dig: LastDig;
  /** When the Find left the rock. */
  readonly start: number;
}

const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
const easeIn = (t: number) => t * t;

/** A stable pseudo-random value in [0, 1), so debris looks the same every frame of one Dig. */
function noise(n: number): number {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function pickaxeAngle(sinceDig: number): number {
  if (sinceDig < WINDUP_MS) return lerp(REST_ANGLE, RAISED_ANGLE, easeOut(sinceDig / WINDUP_MS));
  if (sinceDig < IMPACT_MS) {
    return lerp(RAISED_ANGLE, STRIKE_ANGLE, easeIn((sinceDig - WINDUP_MS) / (IMPACT_MS - WINDUP_MS)));
  }
  if (sinceDig < HOLD_MS) return STRIKE_ANGLE;
  if (sinceDig < RECOVER_MS) {
    const t = (sinceDig - HOLD_MS) / (RECOVER_MS - HOLD_MS);
    return lerp(STRIKE_ANGLE, REST_ANGLE, t * t * (3 - 2 * t));
  }
  return REST_ANGLE;
}

/** Glowing shards on the cave wall, in layers that have them: where they sit, how tall and how tilted. */
const SHARDS: readonly (readonly [number, number, number, number])[] = [
  [14, 92, 9, -0.3],
  [20, 96, 6, 0.4],
  [102, 38, 8, 0.2],
  [118, 78, 7, -0.4],
  [52, 22, 6, 0.1],
];

function drawCave(
  ctx: CanvasRenderingContext2D,
  look: LayerLook,
  left: number,
  top: number,
  right: number,
  bottom: number,
) {
  const width = right - left;
  ctx.fillStyle = look.wall;
  ctx.fillRect(left, top, width, FLOOR_Y - top);
  ctx.fillStyle = look.wallPatches;
  for (const [x, y, rx, ry] of [
    [20, 30, 18, 8],
    [70, 18, 12, 6],
    [40, 100, 14, 6],
    [120, 22, 16, 7],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (look.shards) {
    ctx.fillStyle = look.shards;
    for (const [x, y, height, tilt] of SHARDS) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt);
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      ctx.ellipse(0, -height / 2, height * 0.6, height * 0.8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.moveTo(0, -height);
      ctx.lineTo(height * 0.3, -height * 0.3);
      ctx.lineTo(0, 0);
      ctx.lineTo(-height * 0.3, -height * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Timber frame holding up the tunnel, with a lantern.
  ctx.fillStyle = look.timber;
  ctx.fillRect(34, 64, 5, FLOOR_Y - 64);
  ctx.fillRect(76, 64, 5, FLOOR_Y - 64);
  ctx.fillRect(28, 60, 60, 6);
  ctx.fillStyle = look.timberShadow;
  ctx.fillRect(28, 65, 60, 1);
  ctx.strokeStyle = "#3a2a1e";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(58, 66);
  ctx.lineTo(58, 72);
  ctx.stroke();
  ctx.fillStyle = "#f3d27a";
  ctx.fillRect(55, 72, 6, 7);

  ctx.fillStyle = look.floor;
  ctx.fillRect(left, FLOOR_Y, width, bottom - FLOOR_Y);
  ctx.fillStyle = look.floorEdge;
  ctx.fillRect(left, FLOOR_Y, width, 2);
  ctx.fillStyle = look.floorBands;
  ctx.fillRect(left, FLOOR_Y + 16, width, 5);
  ctx.fillRect(left, FLOOR_Y + 34, width, 9);
  ctx.fillRect(left, FLOOR_Y + 62, width, bottom - FLOOR_Y - 62);
}

function drawLight(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, now: number) {
  const flicker = 1 + Math.sin(now / 130) * 0.04 + Math.sin(now / 47) * 0.02;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * flicker);
  glow.addColorStop(0, "rgba(255, 214, 140, 0.22)");
  glow.addColorStop(1, "rgba(255, 214, 140, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius * 1.1, y - radius * 1.1, radius * 2.2, radius * 2.2);
}

function drawRock(ctx: CanvasRenderingContext2D, look: LayerLook, right: number, shake: number) {
  ctx.save();
  ctx.translate(shake, 0);
  ctx.fillStyle = look.rock;
  ctx.beginPath();
  ctx.moveTo(131, FLOOR_Y);
  for (const [x, y] of [
    [128, 118],
    [132, 106],
    [129, 94],
    [135, 80],
    [131, 68],
    [142, 56],
    [156, 46],
    [176, 40],
    [200, 34],
    [230, 28],
  ] as const) {
    ctx.lineTo(x, y);
  }
  ctx.lineTo(right + 2, 24);
  ctx.lineTo(right + 2, FLOOR_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = look.rockEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = look.rockSeam;
  ctx.beginPath();
  ctx.moveTo(150, FLOOR_Y);
  ctx.lineTo(158, 98);
  ctx.lineTo(186, 84);
  ctx.lineTo(212, 98);
  ctx.lineTo(226, FLOOR_Y);
  ctx.closePath();
  ctx.fill();

  for (const [x, y, tier] of SPECKS) {
    ctx.fillStyle = TIER_COLORS[tier];
    ctx.beginPath();
    ctx.moveTo(x, y - 2.5);
    ctx.lineTo(x + 2.5, y);
    ctx.lineTo(x, y + 2.5);
    ctx.lineTo(x - 2.5, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawMiner(ctx: CanvasRenderingContext2D, angle: number, bob: number) {
  // Legs and boots stay on the floor; the rest of the miner breathes.
  ctx.fillStyle = "#3e4c6e";
  ctx.fillRect(97, FLOOR_Y - 13, 5, 11);
  ctx.fillRect(105, FLOOR_Y - 13, 5, 11);
  ctx.fillStyle = "#2a1f18";
  ctx.fillRect(96, FLOOR_Y - 3, 7, 3);
  ctx.fillRect(104, FLOOR_Y - 3, 8, 3);
  ctx.save();
  ctx.translate(0, bob);

  // Body and belt.
  ctx.fillStyle = "#b9553b";
  ctx.fillRect(95, FLOOR_Y - 33, 17, 21);
  ctx.fillStyle = "#3a2a1e";
  ctx.fillRect(95, FLOOR_Y - 16, 17, 3);

  // Head, eye and helmet with its lamp.
  ctx.fillStyle = "#e3b58c";
  ctx.beginPath();
  ctx.arc(104, FLOOR_Y - 40, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = OUTLINE_COLOR;
  ctx.fillRect(107, FLOOR_Y - 41, 1.5, 1.5);
  ctx.fillStyle = "#e9c23f";
  ctx.beginPath();
  ctx.arc(104, FLOOR_Y - 42, 7.5, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(95, FLOOR_Y - 43, 18, 2);
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath();
  ctx.arc(110.5, FLOOR_Y - 45, 2, 0, Math.PI * 2);
  ctx.fill();

  // Pickaxe: handle from just behind the grip, head across the far end.
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const endX = SHOULDER_X + dx * HANDLE_LENGTH;
  const endY = SHOULDER_Y + dy * HANDLE_LENGTH;
  ctx.strokeStyle = "#8a5a30";
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(SHOULDER_X - dx * 3, SHOULDER_Y - dy * 3);
  ctx.lineTo(endX, endY);
  ctx.stroke();
  // The head runs across the handle: (-dy, dx) is perpendicular to it.
  ctx.fillStyle = "#aeb6bf";
  ctx.strokeStyle = "#4b5259";
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(endX - dy * 9, endY + dx * 9);
  ctx.lineTo(endX + dx * 2.2 - dy * 1.2, endY + dy * 2.2 + dx * 1.2);
  ctx.lineTo(endX + dx * 2.2 + dy * 1.2, endY + dy * 2.2 - dx * 1.2);
  ctx.lineTo(endX + dy * 7, endY - dx * 7);
  ctx.lineTo(endX - dx * 1.8 + dy * 1.2, endY - dy * 1.8 - dx * 1.2);
  ctx.lineTo(endX - dx * 1.8 - dy * 1.2, endY - dy * 1.8 + dx * 1.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Arm reaching to the grip.
  const gripX = SHOULDER_X + dx * 7;
  const gripY = SHOULDER_Y + dy * 7;
  ctx.strokeStyle = "#a54a33";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(104, FLOOR_Y - 30);
  ctx.lineTo(gripX, gripY);
  ctx.stroke();
  ctx.fillStyle = "#e3b58c";
  ctx.beginPath();
  ctx.arc(gripX, gripY, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDebris(ctx: CanvasRenderingContext2D, digNumber: number, sinceImpact: number) {
  if (sinceImpact < 0 || sinceImpact >= DEBRIS_MS) return;
  ctx.globalAlpha = 1 - sinceImpact / DEBRIS_MS;
  ctx.fillStyle = "#8a735e";
  for (let i = 0; i < 7; i++) {
    const vx = (noise(digNumber * 7 + i) - 0.75) * 0.09;
    const vy = -(0.03 + noise(digNumber * 13 + i + 0.5) * 0.06);
    const x = IMPACT_X + vx * sinceImpact;
    const y = Math.min(FLOOR_Y - 1, IMPACT_Y + vy * sinceImpact + 0.0002 * sinceImpact * sinceImpact);
    const size = 1.2 + noise(digNumber + i * 3.1) * 1.6;
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
  }
  ctx.globalAlpha = 1;
}

/** Each tier has its own placeholder shape, so tiers differ by more than colour. */
function traceFindShape(ctx: CanvasRenderingContext2D, tier: TierId, x: number, y: number, r: number) {
  ctx.beginPath();
  switch (tier) {
    case "common":
      ctx.moveTo(x - r, y - r * 0.3);
      ctx.lineTo(x - r * 0.4, y - r);
      ctx.lineTo(x + r * 0.6, y - r * 0.8);
      ctx.lineTo(x + r, y + r * 0.1);
      ctx.lineTo(x + r * 0.5, y + r * 0.9);
      ctx.lineTo(x - r * 0.6, y + r * 0.8);
      break;
    case "uncommon":
      ctx.moveTo(x, y - r * 1.15);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r * 1.15);
      ctx.lineTo(x - r, y);
      break;
    case "rare":
      ctx.ellipse(x, y, r * 1.1, r * 0.8, -0.3, 0, Math.PI * 2);
      break;
    case "epic":
      for (let point = 0; point < 10; point++) {
        const angle = -Math.PI / 2 + (point * Math.PI) / 5;
        const reach = point % 2 === 0 ? r * 1.3 : r * 0.55;
        ctx.lineTo(x + Math.cos(angle) * reach, y + Math.sin(angle) * reach);
      }
      break;
  }
  ctx.closePath();
}

function drawFind(ctx: CanvasRenderingContext2D, shown: ShownFind, now: number, replacedAt: number | null) {
  const sinceImpact = now - shown.start;
  if (sinceImpact < 0) return;
  const flight = Math.min(sinceImpact / FIND_FLIGHT_MS, 1);
  let alpha = 1;
  let rise = 0;
  if (replacedAt !== null) alpha = Math.max(0, 1 - (now - replacedAt) / REPLACED_FADE_MS);
  if (sinceImpact > FIND_FADE_START_MS) {
    const fade = (sinceImpact - FIND_FADE_START_MS) / (FIND_FADE_END_MS - FIND_FADE_START_MS);
    alpha *= Math.max(0, 1 - fade);
    rise = fade * 10;
  }
  if (alpha <= 0) return;

  const x = lerp(IMPACT_X, FIND_X, easeOut(flight));
  const y = lerp(IMPACT_Y, FIND_Y, flight) - Math.sin(flight * Math.PI) * 18 - rise;
  const { tier, name } = shown.dig;
  ctx.globalAlpha = alpha;
  traceFindShape(ctx, tier, x, y, 3 + 4 * easeOut(flight));
  ctx.fillStyle = TIER_COLORS[tier];
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 1;
  ctx.stroke();

  if (flight === 1) {
    ctx.font = "bold 8px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.5;
    ctx.strokeText(`+1 ${name}`, x, y + 10);
    ctx.fillStyle = TIER_COLORS[tier];
    ctx.fillText(`+1 ${name}`, x, y + 10);
  }
  ctx.globalAlpha = 1;
}

/** The Mining Scene: the miner Digs at the rock face of their layer and each Find flies out of it. */
export function createMiningScene(): Scene {
  let seenDig: number | null = null;
  let lastDigAt = Number.NEGATIVE_INFINITY;
  const shownFinds: ShownFind[] = [];
  let seenDepth: number | null = null;
  let movedAt = Number.NEGATIVE_INFINITY;

  return {
    draw(ctx: CanvasRenderingContext2D, game: GameState, width: number, height: number, now: number) {
      const layers = selectLayers(game);
      const depth = layers.find((layer) => layer.current)!.depth;
      // The layer the Scene opens in needs no fade.
      if (seenDepth !== null && depth !== seenDepth) movedAt = now;
      seenDepth = depth;
      const look = layerLook(depth);
      const lastDig = selectLastDig(game);
      const digNumber = lastDig?.number ?? 0;
      // A game that already holds Digs when the Scene opens shows no swing for them.
      if (seenDig === null) seenDig = digNumber;
      if (lastDig && digNumber !== seenDig) {
        seenDig = digNumber;
        lastDigAt = now;
        shownFinds.push({ dig: lastDig, start: now + IMPACT_MS });
      }
      while (shownFinds.length > 0 && now - shownFinds[0]!.start > FIND_FADE_END_MS) shownFinds.shift();

      const scale = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
      const offsetX = (width - WORLD_WIDTH * scale) / 2;
      const offsetY = (height - WORLD_HEIGHT * scale) * CAVE_SHARE;
      const left = -offsetX / scale;
      const top = -offsetY / scale;
      const right = (width - offsetX) / scale;
      const bottom = (height - offsetY) / scale;

      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);

      const sinceDig = now - lastDigAt;
      const sinceImpact = sinceDig - IMPACT_MS;
      const shake = sinceImpact >= 0 && sinceImpact < 120 ? Math.sin(sinceImpact / 12) * 0.8 : 0;
      drawCave(ctx, look, left, top, right, bottom);
      drawLight(ctx, 58, 76, 46, now);
      drawRock(ctx, look, right, shake);
      drawLight(ctx, 112, FLOOR_Y - 45, 70, now + 500);
      const swinging = sinceDig < RECOVER_MS;
      drawMiner(ctx, pickaxeAngle(sinceDig), swinging ? 0 : Math.sin(now / 600) * 0.6);
      drawDebris(ctx, digNumber, sinceImpact);
      shownFinds.forEach((shown, index) => {
        drawFind(ctx, shown, now, shownFinds[index + 1]?.start ?? null);
      });

      ctx.restore();

      const sinceMove = now - movedAt;
      if (sinceMove < LAYER_FADE_MS) {
        ctx.fillStyle = `rgba(0, 0, 0, ${1 - sinceMove / LAYER_FADE_MS})`;
        ctx.fillRect(0, 0, width, height);
      }
      drawDepthGauge(ctx, layers, height);
    },
  };
}
