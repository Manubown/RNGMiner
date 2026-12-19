import { HeldFinds } from "./HeldFinds";
import { useGameStore } from "./store";
import { TierList } from "./TierList";

/** Beside the Mining Scene: each rarity tier, the Ore and Relics held, and Dig. */
export function MiningPanel() {
  const send = useGameStore((store) => store.send);

  return (
    <section className="panel">
      <TierList />
      <HeldFinds />
      <button type="button" className="dig" onClick={() => send({ type: "dig" })}>
        Dig
      </button>
    </section>
  );
}
