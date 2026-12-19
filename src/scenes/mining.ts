import { selectAutomations, selectLastDig, selectLayers, type GameState, type LastDig, type TierId } from "../core";
import { drawDepthGauge } from "./depthGauge";
import { drawFindPicture } from "./findPicture";
import { layerLook, type LayerLook } from "./layerLooks";
import { OUTLINE_COLOR, TIER_COLORS } from "./palette";
import { fitWorld, type Scene } from "./scene";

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

// A Relic is revealed instead of flying out: the cave darkens, and the Relic
// rises to the middle with its tier and name. In milliseconds after impact.
const REVEAL_X = 120;
const REVEAL_Y = 60;
const REVEAL_FLASH_MS = 180;
const REVEAL_DARKEN_MS = 250;
const REVEAL_RISE_MS = 450;
const REVEAL_FADE_MS = 450;
const REVEAL_RING_MS = 700;

// A first discovery is marked apart from any reveal: a burst around the Find
// and a NEW badge that pops up beside it. In milliseconds after it arrives.
const DISCOVERY_POP_MS = 260;
const DISCOVERY_BURST_MS = 600;
const DISCOVERY_RAYS = 8;

interface RevealStyle {
  readonly ms: number;
  readonly size: number;
  readonly rays: number;
  readonly flash: number;
}

/** The rarer the tier, the grander its reveal. */
const RARE_REVEAL: RevealStyle = { ms: 2400, size: 11, rays: 8, flash: 0.45 };
const REVEAL_STYLES: Partial<Record<TierId, RevealStyle>> = {
  epic: { ms: 3200, size: 14, rays: 14, flash: 0.85 },
};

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
/** Overshoots 1 a little before settling on it, for things that pop up. */
const easeOutBack = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;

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

// Auto-dig: a cart under the timber frame with a turning gear and a lamp that
// glows while it works. The miner's swings without a tap are its Digs.
const CART_LEFT = 42;
const CART_RIGHT = 72;
const CART_TOP = FLOOR_Y - 15;
const GEAR_TURN_MS = 2400;

function drawAutoDig(ctx: CanvasRenderingContext2D, now: number) {
  // Rails.
  ctx.fillStyle = "#4a3b2e";
  ctx.fillRect(CART_LEFT - 8, FLOOR_Y - 2, CART_RIGHT - CART_LEFT + 16, 2);

  // A gear on a post behind the cart.
  const gearX = (CART_LEFT + CART_RIGHT) / 2;
  const gearY = CART_TOP - 9;
  ctx.fillStyle = "#3c434b";
  ctx.fillRect(gearX - 1, gearY, 2, 9);
  ctx.save();
  ctx.translate(gearX, gearY);
  ctx.rotate(((now % GEAR_TURN_MS) / GEAR_TURN_MS) * Math.PI * 2);
  ctx.fillStyle = "#8b96a2";
  for (let tooth = 0; tooth < 8; tooth++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-1.2, -7.5, 2.4, 3);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3c434b";
  ctx.beginPath();
  ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The cart, heaped with Ore.
  ctx.fillStyle = TIER_COLORS.common;
  for (const [x, y, r] of [
    [CART_LEFT + 7, CART_TOP, 3.5],
    [CART_LEFT + 14, CART_TOP - 2, 4],
    [CART_LEFT + 22, CART_TOP, 3.5],
  ] as const) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#5d6772";
  ctx.beginPath();
  ctx.moveTo(CART_LEFT, CART_TOP);
  ctx.lineTo(CART_RIGHT, CART_TOP);
  ctx.lineTo(CART_RIGHT - 3, FLOOR_Y - 5);
  ctx.lineTo(CART_LEFT + 3, FLOOR_Y - 5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#3c434b";
  for (const x of [CART_LEFT + 7, CART_RIGHT - 7]) {
    ctx.beginPath();
    ctx.arc(x, FLOOR_Y - 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // The lamp, pulsing.
  ctx.globalAlpha = 0.6 + Math.sin(now / 260) * 0.4;
  ctx.fillStyle = "#6cc46f";
  ctx.beginPath();
  ctx.arc(CART_RIGHT - 4, CART_TOP + 4, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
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

/**
 * Marks a Find the player has just discovered, of size `r` at (x, y): gold
 * rays burst out of it and a NEW badge pops up above it. `since` is the time
 * since the Find arrived; the badge stays until the Find goes.
 */
function drawDiscoveryMark(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, since: number) {
  if (since < 0) return;
  ctx.save();
  if (since < DISCOVERY_BURST_MS) {
    const t = since / DISCOVERY_BURST_MS;
    ctx.save();
    ctx.globalAlpha *= 1 - t;
    ctx.strokeStyle = "#ffe27a";
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    for (let ray = 0; ray < DISCOVERY_RAYS; ray++) {
      const angle = ((ray + 0.5) / DISCOVERY_RAYS) * Math.PI * 2;
      const from = r + 2 + easeOut(t) * 12;
      const to = from + 5 * (1 - t);
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(angle) * from, y + Math.sin(angle) * from);
      ctx.lineTo(x + Math.cos(angle) * to, y + Math.sin(angle) * to);
      ctx.stroke();
    }
    ctx.restore();
  }

  const pop = since < DISCOVERY_POP_MS ? easeOutBack(since / DISCOVERY_POP_MS) : 1;
  ctx.translate(x + r + 6, y - r - 5);
  ctx.rotate(-0.22);
  ctx.scale(pop, pop);
  ctx.beginPath();
  ctx.roundRect(-11, -5.5, 22, 11, 3);
  ctx.fillStyle = "#e9c23f";
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.font = "bold 7px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#2a1d0e";
  ctx.fillText("NEW", 0, 0.5);
  ctx.restore();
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
  const r = 3 + 4 * easeOut(flight);
  const { tier, name, firstDiscovery, kept } = shown.dig;
  ctx.globalAlpha = alpha;
  drawFindPicture(ctx, tier, x, y, r, 1);

  if (flight === 1) {
    // A Find auto-dig left in the rock, its stack being at its storage cap, adds nothing.
    const label = kept ? `+1 ${name}` : `${name} full`;
    ctx.font = "bold 8px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.5;
    ctx.strokeText(label, x, y + 10);
    ctx.fillStyle = kept ? TIER_COLORS[tier] : "#e8904c";
    ctx.fillText(label, x, y + 10);
  }
  if (firstDiscovery) drawDiscoveryMark(ctx, x, y, r, sinceImpact - FIND_FLIGHT_MS);
  ctx.globalAlpha = 1;
}

function drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r * 2);
  ctx.lineTo(x + r * 0.5, y - r * 0.5);
  ctx.lineTo(x + r * 2, y);
  ctx.lineTo(x + r * 0.5, y + r * 0.5);
  ctx.lineTo(x, y + r * 2);
  ctx.lineTo(x - r * 0.5, y + r * 0.5);
  ctx.lineTo(x - r * 2, y);
  ctx.lineTo(x - r * 0.5, y - r * 0.5);
  ctx.closePath();
  ctx.fill();
}

/** Draws a Relic's reveal over the whole Scene; false once it is over. */
function drawReveal(
  ctx: CanvasRenderingContext2D,
  { dig, start }: ShownFind,
  now: number,
  left: number,
  top: number,
  right: number,
  bottom: number,
): boolean {
  const style = REVEAL_STYLES[dig.tier] ?? RARE_REVEAL;
  const since = now - start;
  if (since >= style.ms) return false;
  if (since < 0) return true;
  const color = TIER_COLORS[dig.tier];
  const fadeOut = Math.min((style.ms - since) / REVEAL_FADE_MS, 1);
  const rise = easeOut(Math.min(since / REVEAL_RISE_MS, 1));

  ctx.fillStyle = `rgba(8, 5, 3, ${0.62 * Math.min(since / REVEAL_DARKEN_MS, 1) * fadeOut})`;
  ctx.fillRect(left, top, right - left, bottom - top);
  if (since < REVEAL_FLASH_MS) {
    ctx.fillStyle = `rgba(255, 246, 220, ${style.flash * (1 - since / REVEAL_FLASH_MS)})`;
    ctx.fillRect(left, top, right - left, bottom - top);
  }

  const x = lerp(IMPACT_X, REVEAL_X, rise);
  const y = lerp(IMPACT_Y, REVEAL_Y, rise) - Math.sin(rise * Math.PI) * 14 + Math.sin(since / 320) * 1.5 * rise;
  const pop = 1 + 0.18 * Math.sin(Math.min(since / REVEAL_RISE_MS, 1) * Math.PI);
  const size = lerp(3, style.size, rise) * pop;

  // Rays turning slowly behind the Relic, and a glow.
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(since / 1600);
  ctx.globalAlpha = 0.3 * fadeOut;
  ctx.fillStyle = color;
  const reach = size * 5;
  for (let ray = 0; ray < style.rays; ray++) {
    const angle = (ray / style.rays) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle - 0.12) * reach, Math.sin(angle - 0.12) * reach);
    ctx.lineTo(Math.cos(angle + 0.12) * reach, Math.sin(angle + 0.12) * reach);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
  glow.addColorStop(0, color);
  glow.addColorStop(1, `${color}00`);
  ctx.globalAlpha = 0.55 * fadeOut;
  ctx.fillStyle = glow;
  ctx.fillRect(x - size * 3, y - size * 3, size * 6, size * 6);

  // A ring bursts out as the Relic arrives.
  const sinceArrival = since - REVEAL_RISE_MS * 0.6;
  if (sinceArrival > 0 && sinceArrival < REVEAL_RING_MS) {
    ctx.globalAlpha = 1 - sinceArrival / REVEAL_RING_MS;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, size + sinceArrival * 0.08, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = "#fff3b0";
  for (let i = 0; i < 10; i++) {
    const angle = noise(dig.number * 3 + i) * Math.PI * 2;
    const distance = size * (1.6 + noise(dig.number * 5 + i) * 2.2) * rise;
    ctx.globalAlpha = Math.max(0, Math.sin(since / 140 + i * 1.7)) * fadeOut;
    drawSparkle(ctx, x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, 1.4);
  }

  ctx.globalAlpha = fadeOut;
  drawFindPicture(ctx, dig.tier, x, y, size, 1.2);
  if (dig.firstDiscovery) drawDiscoveryMark(ctx, x, y, size, since - REVEAL_RISE_MS);

  // Its tier and its name: two short lines under it.
  if (since > REVEAL_RISE_MS) {
    ctx.globalAlpha = Math.min((since - REVEAL_RISE_MS) / 200, 1) * fadeOut;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.lineJoin = "round";
    ctx.strokeStyle = OUTLINE_COLOR;
    const textY = REVEAL_Y + style.size + 8;
    const label = `${dig.tierName} Relic`.toUpperCase();
    ctx.font = "bold 7px system-ui, sans-serif";
    ctx.lineWidth = 2;
    ctx.strokeText(label, REVEAL_X, textY);
    ctx.fillStyle = color;
    ctx.fillText(label, REVEAL_X, textY);
    ctx.font = "bold 11px system-ui, sans-serif";
    ctx.lineWidth = 3;
    ctx.strokeText(dig.name, REVEAL_X, textY + 9);
    ctx.fillStyle = "#fff6e0";
    ctx.fillText(dig.name, REVEAL_X, textY + 9);
  }
  ctx.globalAlpha = 1;
  return true;
}

/**
 * The Mining Scene: the miner Digs at the rock face of their layer and each
 * Find flies out of it; a Relic gets a reveal of its own.
 */
export function createMiningScene(): Scene {
  let seenDig: number | null = null;
  let lastDigAt = Number.NEGATIVE_INFINITY;
  const shownFinds: ShownFind[] = [];
  let reveal: ShownFind | null = null;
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
        if (lastDig.kind === "relic") {
          reveal = { dig: lastDig, start: now + IMPACT_MS };
          shownFinds.length = 0;
        } else {
          shownFinds.push({ dig: lastDig, start: now + IMPACT_MS });
        }
      }
      while (shownFinds.length > 0 && now - shownFinds[0]!.start > FIND_FADE_END_MS) shownFinds.shift();

      const { scale, offsetX, offsetY, left, top, right, bottom } = fitWorld(
        width,
        height,
        WORLD_WIDTH,
        WORLD_HEIGHT,
        CAVE_SHARE,
      );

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
      if (selectAutomations(game).some((automation) => automation.track === "mining" && automation.built)) {
        drawAutoDig(ctx, now);
      }
      const swinging = sinceDig < RECOVER_MS;
      drawMiner(ctx, pickaxeAngle(sinceDig), swinging ? 0 : Math.sin(now / 600) * 0.6);
      drawDebris(ctx, digNumber, sinceImpact);
      shownFinds.forEach((shown, index) => {
        drawFind(ctx, shown, now, shownFinds[index + 1]?.start ?? null);
      });
      if (reveal && !drawReveal(ctx, reveal, now, left, top, right, bottom)) reveal = null;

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
