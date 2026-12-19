import type { Layer } from "../core";
import { layerLook } from "./layerLooks";

// In CSS pixels from the bottom left of the canvas, whatever its size; the
// top of the Scene is left to what is laid over it.
const GAUGE_MARGIN = 10;
const SEGMENT_WIDTH = 12;
const SEGMENT_HEIGHT = 16;
const SEGMENT_GAP = 3;

/**
 * The depth layers as a strip, first layer on top, in the Scene's bottom left
 * corner, the miner's layer marked and named beside it. A layer not yet
 * reached is a dark segment.
 */
export function drawDepthGauge(ctx: CanvasRenderingContext2D, layers: readonly Layer[], height: number) {
  const top = height - GAUGE_MARGIN - layers.length * (SEGMENT_HEIGHT + SEGMENT_GAP) + SEGMENT_GAP;
  ctx.save();
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  for (const layer of layers) {
    const y = top + layer.depth * (SEGMENT_HEIGHT + SEGMENT_GAP);
    ctx.fillStyle = layer.reached ? layerLook(layer.depth).rock : "#0e0b08";
    ctx.fillRect(GAUGE_MARGIN, y, SEGMENT_WIDTH, SEGMENT_HEIGHT);
    ctx.lineWidth = layer.current ? 2 : 1;
    ctx.strokeStyle = layer.current ? "#e9c23f" : "#3a2c22";
    ctx.strokeRect(GAUGE_MARGIN + 0.5, y + 0.5, SEGMENT_WIDTH - 1, SEGMENT_HEIGHT - 1);
    if (!layer.reached) {
      ctx.fillStyle = "#6f604f";
      ctx.textAlign = "center";
      ctx.fillText("?", GAUGE_MARGIN + SEGMENT_WIDTH / 2, y + SEGMENT_HEIGHT / 2 + 1);
    }
    if (layer.current) {
      const x = GAUGE_MARGIN + SEGMENT_WIDTH + 7;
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
