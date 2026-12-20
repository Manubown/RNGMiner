import { selectMiningLevel } from "../core";
import { LevelBar } from "./LevelBar";
import { useGame, useGameStore } from "./store";
import { TierList } from "./TierList";

/** Under the Mining Scene at all times: the Mining level and each rarity tier's odds and ceiling. */
export function MiningInfo() {
  return (
    <>
      <LevelBar track="Mining" level={useGame(selectMiningLevel)} />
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
