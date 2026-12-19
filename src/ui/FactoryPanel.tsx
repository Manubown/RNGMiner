import { selectFactory, selectHeld, selectParts } from "../core";
import { PART_COLORS, TIER_COLORS } from "../scenes/palette";
import { useGame, useGameStore } from "./store";

/** Beside the Factory Scene: the recipe for the machine's slot in one tap, the Ore it uses and the Parts held. */
export function FactoryPanel() {
  const factory = useGame(selectFactory);
  const held = useGame(selectHeld);
  const parts = useGame(selectParts);
  const send = useGameStore((store) => store.send);
  if (!factory) return null;
  const [machine] = factory.machines;
  // Every Ore some recipe uses, once each.
  const ore = new Map(factory.recipes.flatMap(({ inputs }) => inputs).map((input) => [input.find, input]));

  return (
    <section className="panel">
      <h2>Recipe</h2>
      <ul className="recipes">
        {factory.recipes.map((recipe) => (
          <li key={recipe.id}>
            <button
              type="button"
              aria-pressed={machine?.recipe === recipe.id}
              onClick={() => send({ type: "assignRecipe", machine: 0, recipe: recipe.id })}
            >
              <span className="swatch" style={{ background: PART_COLORS[recipe.part] }} />
              <b>{recipe.name}</b>
              <small>
                {recipe.inputs.map(({ count, name }) => `${count} ${name}`).join(" + ")} · {recipe.seconds}s
              </small>
            </button>
          </li>
        ))}
      </ul>
      <h2>Ore</h2>
      <ul className="chips">
        {[...ore.values()].map(({ find, name, tier }) => {
          const stack = held.find((each) => each.find === find);
          const count = stack?.count ?? 0;
          const cap = stack?.cap ?? null;
          return (
            <li key={find} className={cap !== null && count >= cap ? "full" : undefined}>
              <span className="swatch" style={{ background: TIER_COLORS[tier] }} />
              {name} <b>{count}</b>
              {cap !== null && <small>/{cap}</small>}
            </li>
          );
        })}
      </ul>
      <h2>Parts</h2>
      <ul className="chips held">
        {parts.length === 0 && <li className="empty">None yet</li>}
        {parts.map(({ part, name, count }) => (
          <li key={part}>
            <span className="swatch" style={{ background: PART_COLORS[part] }} />
            {name} <b>{count}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}
