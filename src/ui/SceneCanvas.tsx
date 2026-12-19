import { useEffect, useRef, type ReactNode } from "react";
import type { Scene } from "../scenes/scene";
import { useGameStore } from "./store";

/**
 * Hosts a Scene on a canvas that fills its box, redrawn every animation frame.
 * `children` are laid over the Scene.
 */
export function SceneCanvas({ scene, children }: { scene: Scene; children?: ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let frame = 0;
    const render = (now: number) => {
      const ratio = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      scene.draw(ctx, useGameStore.getState().game, width, height, now);
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    return () => cancelAnimationFrame(frame);
  }, [scene]);

  return (
    <div className="scene">
      <canvas ref={canvasRef} />
      {children}
    </div>
  );
}
