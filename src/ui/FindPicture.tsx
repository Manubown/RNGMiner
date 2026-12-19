import { useEffect, useRef } from "react";
import type { TierId } from "../core";
import { drawFindPicture } from "../scenes/findPicture";

/** A Find's picture in a panel, `size` CSS pixels square, drawn as the Scenes draw it. */
export function FindPicture({ tier, size }: { tier: TierId; size: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(size * ratio);
    canvas.height = Math.round(size * ratio);
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    drawFindPicture(ctx, tier, size / 2, size / 2, size * 0.3, 1);
  }, [tier, size]);

  return <canvas ref={canvasRef} className="find-picture" style={{ width: size, height: size }} aria-hidden="true" />;
}
