import type { TierId } from "../core";
import { OUTLINE_COLOR, TIER_COLORS } from "./palette";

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

/**
 * The picture of a Find of a tier, centred on (x, y), about `r` from its
 * middle to its edge, outlined `lineWidth` wide. The Scenes and the panels
 * draw every Find with it.
 */
export function drawFindPicture(
  ctx: CanvasRenderingContext2D,
  tier: TierId,
  x: number,
  y: number,
  r: number,
  lineWidth: number,
) {
  traceFindShape(ctx, tier, x, y, r);
  ctx.fillStyle = TIER_COLORS[tier];
  ctx.fill();
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}
