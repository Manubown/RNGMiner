import { selectOdds, type TierLuck } from "../core";
import { TIER_COLORS } from "../scenes/palette";
import { useGame } from "./store";

const percent = new Intl.NumberFormat("en", { style: "percent", maximumSignificantDigits: 3 });

/** One rarity tier: its odds, and how close the next Dig is to its ceiling. */
function Tier({ tier, name, odds, ceiling, digsSince }: TierLuck) {
  const due = ceiling > 0 && digsSince >= ceiling;
  return (
    <li
      className={due ? "due" : undefined}
      style={{ borderTopColor: TIER_COLORS[tier] }}
      title={ceiling > 0 ? `${name} or better comes at the latest after ${ceiling} Digs without one` : undefined}
    >
      <span className="tier-name">{name}</span>
      <b>{percent.format(odds)}</b>
      {ceiling > 0 ? (
        <>
          <span className="ceiling-bar">
            <span style={{ width: `${(Math.min(digsSince, ceiling) / ceiling) * 100}%`, background: TIER_COLORS[tier] }} />
          </span>
          <small>{due ? "next Dig" : `${digsSince}/${ceiling}`}</small>
        </>
      ) : (
        <small>every Dig</small>
      )}
    </li>
  );
}

/** Every rarity tier the next Dig can yield, with its odds, its ceiling and the Digs since its last Find. */
export function TierList() {
  const tiers = useGame(selectOdds);
  return (
    <>
      <h2>Odds · Digs since / ceiling</h2>
      <ul className="tiers">
        {tiers.map((tier) => (
          <Tier key={tier.tier} {...tier} />
        ))}
      </ul>
    </>
  );
}
