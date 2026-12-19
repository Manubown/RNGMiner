import { selectHeld } from "../core";
import { TIER_COLORS } from "../scenes/palette";
import { useGame } from "./store";

/** What the player holds: Ore in stacks, each Relic by name. */
export function HeldFinds() {
  const held = useGame(selectHeld);
  const ore = held.filter(({ kind }) => kind === "ore");
  const relics = held.filter(({ kind }) => kind === "relic");

  return (
    <>
      <h2>Ore</h2>
      <ul className="chips held">
        {ore.length === 0 && <li className="empty">Nothing yet</li>}
        {ore.map(({ find, name, tier, count }) => (
          <li key={find}>
            <span className="swatch" style={{ background: TIER_COLORS[tier] }} />
            {name} <b>{count}</b>
          </li>
        ))}
      </ul>
      <h2>Relics</h2>
      <ul className="chips held">
        {relics.length === 0 && <li className="empty">None yet</li>}
        {relics.map(({ find, name, tier, count }) => (
          <li key={find} className="relic" style={{ borderColor: TIER_COLORS[tier] }}>
            {name}
            {count > 1 && <b>×{count}</b>}
          </li>
        ))}
      </ul>
    </>
  );
}
