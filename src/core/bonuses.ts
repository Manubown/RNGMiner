import type { Content } from "./content";
import type { BonusKind } from "./content/bonuses";
import { TRACK_IDS, type TrackId } from "./content/tracks";
import type { GameState } from "./game";
import { trackLevel } from "./levels";
import { trackUnlocked } from "./tracks";

/** How a bonus of one kind changes a number, and how it reads. A new kind of bonus needs one rule here. */
interface BonusRule {
  /** `base` with a bonus of `percent` applied, as a whole number: exact, so a span of time cut into pieces adds up the same. */
  readonly apply: (base: number, percent: number) => number;
  /** The bonus in a few words. */
  readonly text: (percent: number) => string;
}

const BONUS_RULES: { readonly [K in BonusKind]: BonusRule } = {
  storageCaps: {
    apply: (cap, percent) => Math.floor((cap * (100 + percent)) / 100),
    text: (percent) => `+${percent}% storage caps`,
  },
  // `percent` more work in the same time: each piece of work takes that much less, never no time at all.
  speed: {
    apply: (ms, percent) => Math.max(1, Math.round((ms * 100) / (100 + percent))),
    text: (percent) => `+${percent}% work speed`,
  },
};

/** How big a Track's passive bonus is now, in percent: it grows with each level of the Track past the first. */
export function bonusPercent(game: GameState, track: TrackId, content: Content): number {
  return content.bonuses[track].perLevel * (trackLevel(game, track).level - 1);
}

/** A bonus in a few words, such as "+10% storage caps". */
export function bonusText(kind: BonusKind, percent: number): string {
  return BONUS_RULES[kind].text(percent);
}

/**
 * The one rule every number a passive bonus changes goes through, wherever
 * the game uses it or shows it: `base`, one of `track`'s numbers of the kind
 * bonuses of `kind` change, with the bonus of every other Track that exists
 * and gives that kind. A Track's own bonus never changes its own numbers.
 */
export function withBonuses(game: GameState, kind: BonusKind, track: TrackId, base: number, content: Content): number {
  let percent = 0;
  for (const other of TRACK_IDS) {
    if (other !== track && content.bonuses[other].kind === kind && trackUnlocked(game, other)) {
      percent += bonusPercent(game, other, content);
    }
  }
  return percent === 0 ? base : BONUS_RULES[kind].apply(base, percent);
}
