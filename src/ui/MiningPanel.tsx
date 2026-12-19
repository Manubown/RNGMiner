import { selectHeld, selectOdds } from "../core";
import { TIER_COLORS } from "../scenes/palette";
import { useGame, useGameStore } from "./store";

const percent = new Intl.NumberFormat("en", { style: "percent", maximumSignificantDigits: 3 });

/** Beside the Mining Scene: the odds of each rarity tier, the Finds held, and Dig. */
export function MiningPanel() {
  const odds = useGame(selectOdds);
  const held = useGame(selectHeld);
  const send = useGameStore((store) => store.send);

  return (
    <section className="panel">
      <h2>Odds</h2>
      <ul className="chips">
        {odds.map(({ tier, name, odds }) => (
          <li key={tier}>
            <span className="swatch" style={{ background: TIER_COLORS[tier] }} />
            {name} <b>{percent.format(odds)}</b>
          </li>
        ))}
      </ul>
      <h2>Held</h2>
      <ul className="chips held">
        {held.length === 0 && <li className="empty">Nothing yet</li>}
        {held.map(({ find, name, tier, count }) => (
          <li key={find}>
            <span className="swatch" style={{ background: TIER_COLORS[tier] }} />
            {name} <b>{count}</b>
          </li>
        ))}
      </ul>
      <button type="button" className="dig" onClick={() => send({ type: "dig" })}>
        Dig
      </button>
    </section>
  );
}
