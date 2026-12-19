import { selectFactory, selectHeld, selectParts } from "../core";
import { PART_COLORS, TIER_COLORS } from "../scenes/palette";
import { ResourceChip } from "./lookup";
import { useGame, useGameStore } from "./store";

/** Under the Factory Scene at all times: each recipe, one tap from the machine's slot. */
export function RecipeChoice() {
  const factory = useGame(selectFactory);
  const send = useGameStore((store) => store.send);
  if (!factory) return null;
  const [machine] = factory.machines;

  return (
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
  );
}

/** The Ore the recipes use and the Parts held. Each one taps to look it up. */
export function FactoryPanel() {
  const factory = useGame(selectFactory);
  const held = useGame(selectHeld);
  const parts = useGame(selectParts);
  if (!factory) return null;
  // Every Ore some recipe uses, once each.
  const ore = new Map(factory.recipes.flatMap(({ inputs }) => inputs).map((input) => [input.find, input]));

  return (
    <>
      <h3>Ore</h3>
      <ul className="chips">
        {[...ore.values()].map(({ find, name, tier }) => {
          const stack = held.find((each) => each.find === find);
          const count = stack?.count ?? 0;
          const cap = stack?.cap ?? null;
          return (
            <ResourceChip
              key={find}
              resource={{ kind: "find", id: find }}
              className={cap !== null && count >= cap ? "full" : undefined}
            >
              <span className="swatch" style={{ background: TIER_COLORS[tier] }} />
              {name} <b>{count}</b>
              {cap !== null && <small>/{cap}</small>}
            </ResourceChip>
          );
        })}
      </ul>
      <h3>Parts</h3>
      <ul className="chips">
        {parts.length === 0 && <li className="empty">None yet</li>}
        {parts.map(({ part, name, count }) => (
          <ResourceChip key={part} resource={{ kind: "part", id: part }}>
            <span className="swatch" style={{ background: PART_COLORS[part] }} />
            {name} <b>{count}</b>
          </ResourceChip>
        ))}
      </ul>
    </>
  );
}
