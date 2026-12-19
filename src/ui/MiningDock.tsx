import { selectMiningLevel } from "../core";
import { useGame, useGameStore } from "./store";
import { TierList } from "./TierList";

/** Under the Mining Scene at all times: the Mining level and each rarity tier's odds and ceiling. */
export function MiningInfo() {
  const { level, experience, nextLevelAt } = useGame(selectMiningLevel);

  return (
    <>
      <div className="level">
        <span>
          Mining level <b>{level}</b>
        </span>
        <div
          className="bar"
          role="progressbar"
          aria-label="Progress to the next Mining level"
          aria-valuemin={0}
          aria-valuemax={nextLevelAt}
          aria-valuenow={experience}
        >
          <div style={{ width: `${(experience / nextLevelAt) * 100}%` }} />
        </div>
        <span className="experience">
          {experience}/{nextLevelAt}
        </span>
      </div>
      <TierList />
    </>
  );
}

export function DigButton() {
  const send = useGameStore((store) => store.send);
  return (
    <button type="button" className="dig" onClick={() => send({ type: "dig" })}>
      Dig
    </button>
  );
}
