import {
  selectFactory,
  selectHeld,
  selectParts,
  type FactoryMachine,
  type FactoryRecipe,
  type GameState,
  type MachineStatus,
  type PartId,
  type RecipeInput,
} from "../core";
import { PART_COLORS, TIER_COLORS } from "./palette";
import { fitWorld, type Scene } from "./scene";

// The Scene is laid out in a fixed world, scaled to fit the canvas; the wall
// and the floor stretch to fill whatever space is left around it, the wall
// taking the larger share. Machines stand in bays: two on the floor, and two
// more on a gallery above it, which is built once a third bay is needed.
const WORLD_WIDTH = 240;
const WORLD_HEIGHT = 210;
const GALLERY_Y = 98;
const FLOOR_Y = 186;
const WALL_SHARE = 0.7;

/** Each bay's left edge and the floor it stands on, in the order the machine slots unlock. */
const BAYS: readonly { readonly left: number; readonly floor: number }[] = [
  { left: 8, floor: FLOOR_Y },
  { left: 124, floor: FLOOR_Y },
  { left: 8, floor: GALLERY_Y },
  { left: 124, floor: GALLERY_Y },
];
/** How much smaller than drawn below a bay is in the world. */
const BAY_SCALE = 0.55;

// One bay, drawn in its own units and scaled into the world: the machine, a
// box with a gear, a window showing its recipe, a progress bar and a lamp;
// what it takes goes in from the hopper on its left, and the Parts it makes
// come out of the chute on its right onto the tray. Its floor is at BAY_FLOOR.
const BAY_LEFT = 34;
const BAY_RIGHT = 230;
const BAY_FLOOR = 132;
const MACHINE_LEFT = 86;
const MACHINE_RIGHT = 158;
const MACHINE_TOP = 66;
const GEAR_X = 108;
const GEAR_Y = 102;
const GEAR_RADIUS = 13;
const WINDOW_LEFT = 128;
const WINDOW_TOP = 76;
const WINDOW_SIZE = 22;
const LAMP_X = 122;
const LAMP_Y = MACHINE_TOP;
const HOPPER_TOP = 54;
const HOPPER_BOTTOM = 84;
const HOPPER_LEFT = 34;
const HOPPER_RIGHT = 76;
const CHUTE_START_X = MACHINE_RIGHT;
const CHUTE_START_Y = 112;
const CHUTE_END_X = 176;
const CHUTE_END_Y = 124;
const TRAY_LEFT = 178;
const TRAY_RIGHT = 230;

/** What the hopper shows at most: one per Ore or Part held. */
const HOPPER_CHUNKS = 15;
/** Parts the tray shows at most. */
const TRAY_PARTS = 12;
/** A full turn of the gear while the machine runs, in milliseconds. */
const GEAR_TURN_MS = 2400;
const PART_SLIDE_MS = 380;
const BLINK_MS = 450;

const STEEL_DARK = "#3c434b";
const STEEL_LIGHT = "#8b96a2";
const OUTLINE_COLOR = "#14100c";
/** A machine's body for each tier, from tier 1 up: steel, then bronze, then brass. */
const TIER_BODIES: readonly string[] = ["#5d6772", "#7c5c3e", "#8f7a3c"];

/** The lamp's colour for each status; an idle machine's lamp is off. */
const STATUS_COLORS: Readonly<Record<MachineStatus, string>> = {
  running: "#6cc46f",
  starved: "#e8604c",
  full: "#e8a84c",
  idle: "#4a4f55",
};
const CAPTION_COLORS: Readonly<Record<MachineStatus, string>> = { ...STATUS_COLORS, idle: "#a8957f" };

interface SlidingPart {
  readonly part: PartId;
  readonly start: number;
}

/** What the Scene keeps of one machine between frames, for its animations. */
interface MachineMotion {
  gearAngle: number;
  /** The recipe and progress seen last frame: progress falling back on the same recipe means a Part was made. */
  recipe: string | null;
  progress: number;
  readonly sliding: SlidingPart[];
}

const easeOut = (t: number) => 1 - (1 - t) * (1 - t);

function drawRoom(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  right: number,
  bottom: number,
  gallery: boolean,
) {
  const width = right - left;
  ctx.fillStyle = "#2a231e";
  ctx.fillRect(left, top, width, FLOOR_Y - top);
  // Brick courses, every other one offset by half a brick.
  ctx.strokeStyle = "#211b17";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let row = 0, y = FLOOR_Y - 9; y > top; row++, y -= 9) {
    ctx.moveTo(left, y + 0.5);
    ctx.lineTo(right, y + 0.5);
    for (let x = Math.floor(left / 20) * 20 + (row % 2) * 10; x < right; x += 20) {
      ctx.moveTo(x + 0.5, y);
      ctx.lineTo(x + 0.5, y + 9);
    }
  }
  ctx.stroke();

  // A high window between the gallery's bays lets in daylight.
  ctx.fillStyle = "#3f3428";
  ctx.fillRect(100, 8, 40, 30);
  ctx.fillStyle = "#6f8aa0";
  ctx.fillRect(103, 11, 34, 24);
  ctx.fillStyle = "#8fa9bd";
  ctx.fillRect(103, 11, 34, 7);
  ctx.fillStyle = "#3f3428";
  ctx.fillRect(119, 11, 2, 24);
  ctx.fillRect(103, 22, 34, 2);

  if (gallery) {
    // A steel walkway across the room on posts.
    ctx.fillStyle = STEEL_DARK;
    for (let x = Math.floor(left / 40) * 40 + 20; x < right; x += 40) ctx.fillRect(x, GALLERY_Y, 3, FLOOR_Y - GALLERY_Y);
    ctx.fillStyle = "#4a525b";
    ctx.fillRect(left, GALLERY_Y, width, 5);
    ctx.fillStyle = STEEL_LIGHT;
    ctx.fillRect(left, GALLERY_Y, width, 1);
  }

  ctx.fillStyle = "#463d35";
  ctx.fillRect(left, FLOOR_Y, width, bottom - FLOOR_Y);
  ctx.fillStyle = "#574c42";
  ctx.fillRect(left, FLOOR_Y, width, 2);
  ctx.fillStyle = "#3b332c";
  for (let x = Math.floor(left / 30) * 30; x < right; x += 30) ctx.fillRect(x, FLOOR_Y + 2, 1, bottom - FLOOR_Y);
}

/** A chunk of Ore: a lumpy hexagon, as Ore Finds are drawn in the Mining Scene. */
function drawOreChunk(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.moveTo(x - r, y - r * 0.3);
  ctx.lineTo(x - r * 0.4, y - r);
  ctx.lineTo(x + r * 0.6, y - r * 0.8);
  ctx.lineTo(x + r, y + r * 0.1);
  ctx.lineTo(x + r * 0.5, y + r * 0.9);
  ctx.lineTo(x - r * 0.6, y + r * 0.8);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 0.75;
  ctx.stroke();
}

/** A Part: a coil seen end on. */
function drawPart(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 0.75;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(20, 16, 12, 0.55)";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = OUTLINE_COLOR;
  ctx.fill();
}

/** The hopper on its stand, holding one chunk per Ore or Part held of what the recipe takes first, up to a full hopper. */
function drawHopper(ctx: CanvasRenderingContext2D, chunks: number, input: RecipeInput | undefined) {
  ctx.fillStyle = STEEL_DARK;
  ctx.fillRect(HOPPER_LEFT + 6, HOPPER_BOTTOM, 3, BAY_FLOOR - HOPPER_BOTTOM);
  ctx.fillRect(HOPPER_RIGHT - 12, HOPPER_BOTTOM, 3, BAY_FLOOR - HOPPER_BOTTOM);
  // The pipe from the hopper into the machine.
  ctx.fillRect(HOPPER_RIGHT - 18, HOPPER_BOTTOM - 2, MACHINE_LEFT - HOPPER_RIGHT + 18, 8);

  ctx.beginPath();
  ctx.moveTo(HOPPER_LEFT, HOPPER_TOP);
  ctx.lineTo(HOPPER_RIGHT, HOPPER_TOP);
  ctx.lineTo(HOPPER_RIGHT - 8, HOPPER_BOTTOM);
  ctx.lineTo(HOPPER_LEFT + 8, HOPPER_BOTTOM);
  ctx.closePath();
  ctx.fillStyle = "#1c1814";
  ctx.fill();

  // Chunks fill the hopper from the bottom up, in rows that widen with it.
  const rows = [4, 5, 6];
  let drawn = 0;
  rows.forEach((perRow, row) => {
    const y = HOPPER_BOTTOM - 6 - row * 9;
    const halfWidth = (HOPPER_RIGHT - HOPPER_LEFT) / 2 - 10 + row * 2.5;
    const centre = (HOPPER_LEFT + HOPPER_RIGHT) / 2;
    for (let i = 0; i < perRow && drawn < chunks; i++, drawn++) {
      const x = centre - halfWidth + ((i + 0.5) * 2 * halfWidth) / perRow;
      if (input?.kind === "part") drawPart(ctx, x, y + (i % 2) * 1.5, 3.4, PART_COLORS[input.part]);
      else drawOreChunk(ctx, x, y + (i % 2) * 1.5, 3.6, TIER_COLORS[input?.tier ?? "common"]);
    }
  });

  ctx.beginPath();
  ctx.moveTo(HOPPER_LEFT, HOPPER_TOP);
  ctx.lineTo(HOPPER_RIGHT, HOPPER_TOP);
  ctx.lineTo(HOPPER_RIGHT - 8, HOPPER_BOTTOM);
  ctx.lineTo(HOPPER_LEFT + 8, HOPPER_BOTTOM);
  ctx.closePath();
  ctx.strokeStyle = STEEL_LIGHT;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawGear(ctx: CanvasRenderingContext2D, angle: number) {
  const teeth = 8;
  ctx.save();
  ctx.translate(GEAR_X, GEAR_Y);
  ctx.rotate(angle);
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const reach = i % 2 === 0 ? GEAR_RADIUS : GEAR_RADIUS - 3;
    const from = (i * Math.PI) / teeth - 0.12;
    const to = ((i + 1) * Math.PI) / teeth + 0.12;
    ctx.arc(0, 0, reach, from, to);
  }
  ctx.closePath();
  ctx.fillStyle = STEEL_LIGHT;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = STEEL_DARK;
  ctx.fillRect(-GEAR_RADIUS + 4, -1, 2 * GEAR_RADIUS - 8, 2);
  ctx.beginPath();
  ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMachine(
  ctx: CanvasRenderingContext2D,
  number: number,
  machine: FactoryMachine,
  recipe: FactoryRecipe | undefined,
  gearAngle: number,
  now: number,
) {
  const { status, progress, tier } = machine;
  const body = TIER_BODIES[tier - 1] ?? TIER_BODIES.at(-1)!;
  // Chimney, then the body over its foot.
  ctx.fillStyle = STEEL_DARK;
  ctx.fillRect(140, 44, 10, MACHINE_TOP - 44);
  ctx.fillStyle = body;
  ctx.fillRect(138, 42, 14, 4);

  ctx.fillRect(MACHINE_LEFT, MACHINE_TOP, MACHINE_RIGHT - MACHINE_LEFT, BAY_FLOOR - MACHINE_TOP);
  ctx.fillStyle = STEEL_LIGHT;
  ctx.fillRect(MACHINE_LEFT, MACHINE_TOP, MACHINE_RIGHT - MACHINE_LEFT, 3);
  ctx.fillStyle = STEEL_DARK;
  ctx.fillRect(MACHINE_LEFT, BAY_FLOOR - 6, MACHINE_RIGHT - MACHINE_LEFT, 6);
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = 1;
  ctx.strokeRect(MACHINE_LEFT + 0.5, MACHINE_TOP + 0.5, MACHINE_RIGHT - MACHINE_LEFT - 1, BAY_FLOOR - MACHINE_TOP - 1);

  drawGear(ctx, gearAngle);

  // The machine's number on a plate, and one stud for each tier it has.
  ctx.fillStyle = "#e9dcc6";
  ctx.fillRect(MACHINE_LEFT + 5, MACHINE_TOP + 7, 12, 12);
  ctx.font = "bold 10px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = OUTLINE_COLOR;
  ctx.fillText(String(number), MACHINE_LEFT + 11, MACHINE_TOP + 13.5);
  ctx.fillStyle = "#e9c23f";
  for (let stud = 0; stud < tier; stud++) {
    ctx.beginPath();
    ctx.arc(WINDOW_LEFT + 4 + stud * 7, BAY_FLOOR - 14, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // The window shows the Part the recipe makes, or a question mark while the slot has no recipe.
  ctx.fillStyle = "#171c21";
  ctx.fillRect(WINDOW_LEFT, WINDOW_TOP, WINDOW_SIZE, WINDOW_SIZE);
  ctx.strokeStyle = STEEL_LIGHT;
  ctx.strokeRect(WINDOW_LEFT - 0.5, WINDOW_TOP - 0.5, WINDOW_SIZE + 1, WINDOW_SIZE + 1);
  const windowX = WINDOW_LEFT + WINDOW_SIZE / 2;
  const windowY = WINDOW_TOP + WINDOW_SIZE / 2;
  if (recipe) {
    ctx.globalAlpha = status === "running" ? 1 : 0.55;
    drawPart(ctx, windowX, windowY, 6.5, PART_COLORS[recipe.part]);
    ctx.globalAlpha = 1;
  } else {
    ctx.font = "bold 14px system-ui, sans-serif";
    ctx.fillStyle = "#8a7a68";
    ctx.fillText("?", windowX, windowY + 1);
  }

  // How far the Part being made has come.
  const barTop = WINDOW_TOP + WINDOW_SIZE + 5;
  ctx.fillStyle = "#171c21";
  ctx.fillRect(WINDOW_LEFT, barTop, WINDOW_SIZE, 4);
  ctx.fillStyle = STATUS_COLORS[status === "idle" ? "idle" : "running"];
  ctx.fillRect(WINDOW_LEFT, barTop, WINDOW_SIZE * progress, 4);

  // The lamp: steady green while running, blinking red while starved, steady amber while full, dark while idle.
  const lit = status === "running" || status === "full" || (status === "starved" && Math.floor(now / BLINK_MS) % 2 === 0);
  ctx.beginPath();
  ctx.arc(LAMP_X, LAMP_Y, 5, Math.PI, 0);
  ctx.fillStyle = lit ? STATUS_COLORS[status] : STATUS_COLORS.idle;
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(LAMP_X, LAMP_Y - 2, 0, LAMP_X, LAMP_Y - 2, 18);
    glow.addColorStop(0, `${STATUS_COLORS[status]}88`);
    glow.addColorStop(1, `${STATUS_COLORS[status]}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(LAMP_X - 18, LAMP_Y - 20, 36, 36);
  }

  // The chute down to the tray.
  ctx.strokeStyle = STEEL_DARK;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(CHUTE_START_X, CHUTE_START_Y);
  ctx.lineTo(CHUTE_END_X, CHUTE_END_Y);
  ctx.stroke();
  ctx.lineCap = "butt";
}

/** Smoke from the chimney while the machine runs. */
function drawSmoke(ctx: CanvasRenderingContext2D, now: number) {
  const period = 1800;
  for (let puff = 0; puff < 3; puff++) {
    const t = ((now + (puff * period) / 3) % period) / period;
    ctx.globalAlpha = 0.45 * (1 - t);
    ctx.fillStyle = "#a59c92";
    ctx.beginPath();
    ctx.arc(145 + Math.sin(t * 5 + puff) * 3 + t * 6, 40 - t * 30, 3 + t * 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** The tray with `count` of a Part on it, up to a full tray. */
function drawTray(ctx: CanvasRenderingContext2D, part: PartId | undefined, count: number) {
  ctx.fillStyle = "#4d3a28";
  ctx.fillRect(TRAY_LEFT, BAY_FLOOR - 5, TRAY_RIGHT - TRAY_LEFT, 5);
  ctx.fillStyle = "#6b5138";
  ctx.fillRect(TRAY_LEFT, BAY_FLOOR - 5, TRAY_RIGHT - TRAY_LEFT, 1.5);
  if (!part) return;
  for (let index = 0; index < Math.min(count, TRAY_PARTS); index++) {
    const row = Math.floor(index / 6);
    const x = TRAY_LEFT + 5 + (index % 6) * 8.4 + row * 4.2;
    drawPart(ctx, x, BAY_FLOOR - 9 - row * 7.5, 4, PART_COLORS[part]);
  }
}

/** A Part sliding down the chute onto the tray; false once it has landed. */
function drawSlidingPart(ctx: CanvasRenderingContext2D, sliding: SlidingPart, now: number): boolean {
  const t = (now - sliding.start) / PART_SLIDE_MS;
  if (t >= 1) return false;
  const eased = easeOut(Math.max(0, t));
  const x = CHUTE_START_X + (CHUTE_END_X + 6 - CHUTE_START_X) * eased;
  const y = CHUTE_START_Y - 4 + (CHUTE_END_Y - CHUTE_START_Y) * eased;
  drawPart(ctx, x, y, 4, PART_COLORS[sliding.part]);
  return true;
}

/** A bay whose slot is not unlocked yet: an empty plate on the floor. */
function drawEmptyBay(ctx: CanvasRenderingContext2D) {
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = "#5a4c3f";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(MACHINE_LEFT + 0.5, MACHINE_TOP + 0.5, MACHINE_RIGHT - MACHINE_LEFT - 1, BAY_FLOOR - MACHINE_TOP - 1);
  ctx.setLineDash([]);
  ctx.fillStyle = "#3b322a";
  ctx.fillRect(MACHINE_LEFT - 6, BAY_FLOOR - 4, MACHINE_RIGHT - MACHINE_LEFT + 12, 4);
}

/** What a machine is doing, in one short line under it. */
function caption(game: GameState, status: MachineStatus, recipe: FactoryRecipe | undefined): string {
  if (status === "idle" || !recipe) return "No recipe";
  if (status === "full") return `${recipe.name} full`;
  if (status === "starved") {
    const short = recipe.inputs.filter((input) => inputHeld(game, input) < input.count);
    return `Needs ${short.map(({ name }) => name).join(", ")}`;
  }
  return `Making ${recipe.name}`;
}

function partHeld(game: GameState, part: PartId): number {
  return selectParts(game).find((held) => held.part === part)?.count ?? 0;
}

/** How many of what a recipe takes the player holds. */
function inputHeld(game: GameState, input: RecipeInput): number {
  if (input.kind === "part") return partHeld(game, input.part);
  return selectHeld(game).find(({ find }) => find === input.find)?.count ?? 0;
}

/** A caption under a bay, shrunk to fit the bay's width. */
function drawCaption(ctx: CanvasRenderingContext2D, text: string, color: string, x: number, y: number, width: number) {
  ctx.font = "bold 7px system-ui, sans-serif";
  const fit = Math.min(1, width / ctx.measureText(text).width);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(fit, fit);
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.lineJoin = "round";
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/**
 * The Factory Scene: every machine in its bay, what it takes in the hopper
 * beside it, and the Parts it makes sliding out onto a tray. Each machine's
 * lamp, gear and caption show at a glance whether it is running, idle,
 * starved or full; its body and studs show its tier. The bay of the next
 * machine slot to unlock stands empty.
 */
export function createFactoryScene(): Scene {
  let lastFrame: number | null = null;
  const motions: MachineMotion[] = [];

  return {
    draw(ctx: CanvasRenderingContext2D, game: GameState, width: number, height: number, now: number) {
      const factory = selectFactory(game);
      const machines = factory?.machines ?? [];
      const sinceFrame = lastFrame === null ? 0 : now - lastFrame;
      lastFrame = now;

      const { scale, offsetX, offsetY, left, top, right, bottom } = fitWorld(
        width,
        height,
        WORLD_WIDTH,
        WORLD_HEIGHT,
        WALL_SHARE,
      );
      const bays = Math.min(BAYS.length, machines.length + (factory?.nextSlot ? 1 : 0));
      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(scale, scale);
      drawRoom(ctx, left, top, right, bottom, bays > 2);
      for (let index = 0; index < bays; index++) {
        const bay = BAYS[index]!;
        const machine = machines[index];
        ctx.save();
        ctx.translate(bay.left - BAY_LEFT * BAY_SCALE, bay.floor - BAY_FLOOR * BAY_SCALE);
        ctx.scale(BAY_SCALE, BAY_SCALE);
        if (!machine) {
          drawEmptyBay(ctx);
          ctx.restore();
          continue;
        }

        const recipe = factory!.recipes.find(({ id }) => id === machine.recipe);
        const motion = (motions[index] ??= { gearAngle: 0, recipe: machine.recipe, progress: machine.progress, sliding: [] });
        if (machine.status === "running") motion.gearAngle += (sinceFrame / GEAR_TURN_MS) * Math.PI * 2;
        // Progress falling back on the same recipe means the machine has made a Part.
        if (recipe && machine.recipe === motion.recipe && machine.progress < motion.progress) {
          motion.sliding.push({ part: recipe.part, start: now });
        }
        motion.recipe = machine.recipe;
        motion.progress = machine.progress;

        const input = recipe?.inputs[0];
        drawHopper(ctx, input ? Math.min(inputHeld(game, input), HOPPER_CHUNKS) : 0, input);
        drawMachine(ctx, index + 1, machine, recipe, motion.gearAngle, now);
        if (machine.status === "running") drawSmoke(ctx, now);
        // A Part still sliding down the chute is not on the tray yet.
        drawTray(ctx, recipe?.part, recipe ? partHeld(game, recipe.part) - motion.sliding.length : 0);
        for (let i = motion.sliding.length - 1; i >= 0; i--) {
          if (!drawSlidingPart(ctx, motion.sliding[i]!, now)) motion.sliding.splice(i, 1);
        }
        ctx.restore();

        const centre = bay.left + ((BAY_RIGHT - BAY_LEFT) * BAY_SCALE) / 2;
        drawCaption(
          ctx,
          caption(game, machine.status, recipe),
          CAPTION_COLORS[machine.status],
          centre,
          bay.floor + 7,
          (BAY_RIGHT - BAY_LEFT) * BAY_SCALE,
        );
      }

      ctx.restore();
    },
  };
}
