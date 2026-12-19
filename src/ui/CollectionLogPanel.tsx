import { selectCollectionLog, type CollectionLogEntry } from "../core";
import { TIER_COLORS } from "../scenes/palette";
import { FindPicture } from "./FindPicture";
import { useGame } from "./store";

const PICTURE_SIZE = 24;

/** The log's entries split by rarity tier, keeping the log's order. */
function byTier(entries: readonly CollectionLogEntry[]): CollectionLogEntry[][] {
  const tiers: CollectionLogEntry[][] = [];
  for (const entry of entries) {
    const tier = tiers.at(-1);
    if (tier?.[0]!.tier === entry.tier) tier.push(entry);
    else tiers.push([entry]);
  }
  return tiers;
}

/**
 * The Collection Log: every distinct Find discovered, and what the layers
 * reached still hold, by rarity tier. An undiscovered Find shows only its tier
 * and the layer it comes from.
 */
export function CollectionLogPanel({ onClose }: { onClose: () => void }) {
  const log = useGame(selectCollectionLog);

  return (
    <section className="sheet log" aria-label="Collection Log">
      <header>
        <h2>Collection Log</h2>
        <span className="log-count">
          <b>{log.discovered}</b>/{log.total} discovered
        </span>
        <button type="button" className="close" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </header>
      <div className="log-tiers">
        {byTier(log.entries).map((entries) => {
          const { tier, tierName } = entries[0]!;
          return (
            <section key={tier}>
              <h3 style={{ color: TIER_COLORS[tier] }}>
                {tierName}
                <span>
                  {entries.filter((entry) => entry.discovered).length}/{entries.length}
                </span>
              </h3>
              <ul className="log-entries">
                {entries.map((entry, index) =>
                  entry.discovered ? (
                    <li key={entry.find}>
                      <FindPicture tier={entry.tier} size={PICTURE_SIZE} />
                      <span className="log-name">{entry.name}</span>
                      <small>{entry.layers.join(" · ")}</small>
                    </li>
                  ) : (
                    <li key={index} className="undiscovered">
                      <span className="unknown" style={{ borderColor: TIER_COLORS[tier] }}>
                        ?
                      </span>
                      <span className="log-name">???</span>
                      <small>{entry.layers.join(" · ")}</small>
                    </li>
                  ),
                )}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
