import { useSyncExternalStore } from "react";

/** A screen wide enough for the Scene and a panel side by side; `app.css` uses the same query. */
const WIDE = window.matchMedia("(min-width: 800px) and (min-aspect-ratio: 1/1)");

const subscribe = (onChange: () => void) => {
  WIDE.addEventListener("change", onChange);
  return () => WIDE.removeEventListener("change", onChange);
};

/** Whether the screen is wide enough for the Scene and a panel side by side. */
export function useWide(): boolean {
  return useSyncExternalStore(subscribe, () => WIDE.matches);
}
