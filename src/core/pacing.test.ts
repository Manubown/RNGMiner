import { describe, expect, it } from "vitest";
import { MINUTE_MS, playUntilAutoDig } from "./scriptedPlayer";

describe("pacing", () => {
  it("a scripted player starting a new game builds auto-dig within ten minutes of play", () => {
    for (const seed of [1, 2, 3, 42, 2024]) {
      const { ms } = playUntilAutoDig(seed);

      expect(ms, `seed ${seed}`).toBeLessThanOrEqual(10 * MINUTE_MS);
    }
  });
});
