import { PART_COLORS, TIER_COLORS } from "../scenes/palette";
import { useGameStore } from "./store";

const count = new Intl.NumberFormat("en");

/** A time away in its two largest units, as "3h 12m" or "45m" or "50s". */
function duration(ms: number): string {
  const minutes = Math.floor(ms / 60_000);
  if (minutes === 0) return `${Math.floor(ms / 1000)}s`;
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ${minutes % 60}m`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

/**
 * Over the Scene on return: how long the game was closed and what it gained
 * meanwhile, the rarest first so every Relic shows by name. One tap anywhere
 * on it dismisses it.
 */
export function AwayCard() {
  const away = useGameStore((store) => store.away);
  const dismiss = useGameStore((store) => store.dismissAway);
  if (!away) return null;
  const { digs, miningLevels, factoryLevels, finds, parts } = away.summary;

  return (
    <button type="button" className="away" onClick={dismiss} aria-label="While you were away. Tap to close.">
      <span className="away-line">
        Away {duration(away.ms)}
        {digs > 0 && <> · <b>{count.format(digs)}</b> Digs</>}
        {miningLevels > 0 && <> · Mining level +{miningLevels}</>}
        {factoryLevels > 0 && <> · Factory level +{factoryLevels}</>}
      </span>
      <span className="away-gains">
        {[...finds].reverse().map(({ find, name, tier, kind, gained, count: held, cap }) =>
          kind === "relic" ? (
            <span key={find} className="relic" style={{ borderColor: TIER_COLORS[tier] }}>
              {name}
              {gained > 1 && <b> ×{gained}</b>}
            </span>
          ) : (
            <span key={find}>
              <span className="swatch" style={{ background: TIER_COLORS[tier] }} />
              {name} <b>+{count.format(gained)}</b>
              {cap !== null && held >= cap && <small> full</small>}
            </span>
          ),
        )}
        {parts.map(({ part, name, gained, count: held, cap }) => (
          <span key={part}>
            <span className="swatch" style={{ background: PART_COLORS[part] }} />
            {name} <b>+{count.format(gained)}</b>
            {cap !== null && held >= cap && <small> full</small>}
          </span>
        ))}
      </span>
    </button>
  );
}
