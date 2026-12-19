import type { Layer } from "../core";
import { layerLook } from "./layerLooks";

// In CSS pixels from the top left of the canvas, whatever its size.
const GAUGE_X = 10;
const GAUGE_Y = 10;
const SEGMENT_WIDTH = 12;
const SEGMENT_HEIGHT = 16;
const SEGMENT_GAP = 3;

/**
 * The depth layers as a strip down the Scene's top left corner, the miner's
 * layer marked and named beside it. A layer not yet reached is a dark segment.
 */
export function drawDepthGauge(ctx: CanvasRenderingContext2D, layers: readonly Layer[]) {
  ctx.save();
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  for (const layer of layers) {
    const y = GAUGE_Y + layer.depth * (SEGMENT_HEIGHT + SEGMENT_GAP);
    ctx.fillStyle = layer.reached ? layerLook(layer.depth).rock : "#0e0b08";
    ctx.fillRect(GAUGE_X, y, SEGMENT_WIDTH, SEGMENT_HEIGHT);
    ctx.lineWidth = layer.current ? 2 : 1;
    ctx.strokeStyle = layer.current ? "#e9c23f" : "#3a2c22";
    ctx.strokeRect(GAUGE_X + 0.5, y + 0.5, SEGMENT_WIDTH - 1, SEGMENT_HEIGHT - 1);
    if (!layer.reached) {
      ctx.fillStyle = "#6f604f";
      ctx.textAlign = "center";
      ctx.fillText("?", GAUGE_X + SEGMENT_WIDTH / 2, y + SEGMENT_HEIGHT / 2 + 1);
    }
    if (layer.current) {
      const x = GAUGE_X + SEGMENT_WIDTH + 7;
      ctx.textAlign = "left";
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#0e0b08";
      ctx.strokeText(layer.name, x, y + SEGMENT_HEIGHT / 2);
      ctx.fillStyle = "#f1e6d6";
      ctx.fillText(layer.name, x, y + SEGMENT_HEIGHT / 2);
    }
  }
  ctx.restore();
}
