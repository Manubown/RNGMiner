import { create } from "zustand";
import { selectFactory, selectHeld, selectParts, type Factory, type FindId, type RecipeInput } from "../core";
import { PART_COLORS, TIER_COLORS } from "../scenes/palette";
import { LevelBar } from "./LevelBar";
import { ResourceChip } from "./lookup";
import { useGame, useGameStore } from "./store";
import { UnlockButton } from "./UnlockButton";

/** Which machine the recipes under the Factory Scene are for: a choice of the interface, not of the game. */
const useChosenMachine = create<{ readonly machine: number; readonly choose: (machine: number) => void }>()((set) => ({
  machine: 0,
  choose: (machine) => set({ machine }),
}));

/** The machine the recipes are for, among those the Factory has. */
function chosenMachine(factory: Factory, chosen: number): number {
  return Math.min(chosen, factory.machines.length - 1);
}

/**
 * Under the Factory Scene at all times: the Factory level, and once there is
 * more than one machine, a tab for each with its lamp and the Part it makes.
 */
export function FactoryInfo() {
  const factory = useGame(selectFactory);
  const { machine: chosen, choose } = useChosenMachine();
  if (!factory) return null;
  const machine = chosenMachine(factory, chosen);

  return (
    <>
      <LevelBar track="Factory" level={factory.level} />
      {factory.machines.length > 1 && (
        <ul className="machine-tabs" aria-label="Machines">
          {factory.machines.map(({ recipe, status, tier }, index) => {
            const part = factory.recipes.find(({ id }) => id === recipe);
            return (
              <li key={index}>
                <button
                  type="button"
                  aria-pressed={index === machine}
                  aria-label={`Machine ${index + 1}, tier ${tier}: ${part?.name ?? "no recipe"}, ${status}`}
                  onClick={() => choose(index)}
                >
                  <span className={`lamp ${status}`} aria-hidden="true" />
                  <b>{index + 1}</b>
                  {part && <span className="swatch" style={{ background: PART_COLORS[part.part] }} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/** Under the Factory Scene at all times: each recipe, one tap from the chosen machine; a recipe above its tier waits for a higher tier. */
export function RecipeChoice() {
  const factory = useGame(selectFactory);
  const chosen = useChosenMachine((store) => store.machine);
  const send = useGameStore((store) => store.send);
  if (!factory) return null;
  const index = chosenMachine(factory, chosen);
  const machine = factory.machines[index]!;

  return (
    <ul className="recipes" aria-label={`Recipes for machine ${index + 1}`}>
      {factory.recipes.map((recipe) => (
        <li key={recipe.id}>
          <button
            type="button"
            aria-pressed={machine.recipe === recipe.id}
            disabled={recipe.tier > machine.tier}
            onClick={() => send({ type: "assignRecipe", machine: index, recipe: recipe.id })}
          >
            <span className="swatch" style={{ background: PART_COLORS[recipe.part] }} />
            <b>{recipe.name}</b>
            <small>
              {recipe.tier > machine.tier
                ? `Needs a tier ${recipe.tier} machine`
                : `${recipe.inputs.map(({ count, name }) => `${count} ${name}`).join(" + ")} · ${Math.round(recipe.seconds * 10) / 10}s`}
            </small>
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * The Ore the recipes use and the Parts held, each with its storage cap once
 * there is one; each taps to look it up. Then the storage upgrades, once Part
 * storage caps apply, one tap each to build.
 */
export function FactoryPanel() {
  const factory = useGame(selectFactory);
  const held = useGame(selectHeld);
  const parts = useGame(selectParts);
  const send = useGameStore((store) => store.send);
  if (!factory) return null;
  // Every Ore some recipe uses, once each.
  const ore = new Map<FindId, Extract<RecipeInput, { kind: "find" }>>();
  for (const { inputs } of factory.recipes) {
    for (const input of inputs) if (input.kind === "find") ore.set(input.find, input);
  }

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
        {parts.map(({ part, name, count, cap }) => (
          <ResourceChip
            key={part}
            resource={{ kind: "part", id: part }}
            className={cap !== null && count >= cap ? "full" : undefined}
          >
            <span className="swatch" style={{ background: PART_COLORS[part] }} />
            {name} <b>{count}</b>
            {cap !== null && <small>/{cap}</small>}
          </ResourceChip>
        ))}
      </ul>
      {factory.upgrades.length > 0 && (
        <>
          <h3>Storage</h3>
          <ul className="choices">
            {factory.upgrades.map((upgrade) => {
              const what = `+${upgrade.raise} Tier ${upgrade.partTier} Part cap`;
              return (
                <li key={upgrade.id}>
                  {upgrade.built ? (
                    <p className="done">
                      {upgrade.name}
                      <small>Built · {what}</small>
                    </p>
                  ) : (
                    <UnlockButton unlock={upgrade} onClick={() => send({ type: "buildUpgrade", upgrade: upgrade.id })}>
                      <span>
                        Build {upgrade.name} <i>{what}</i>
                      </span>
                    </UnlockButton>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}

/** Each machine's tier, one tap to raise it once the next tier's requirements are met, and the next machine slot to unlock. */
export function MachinesPanel() {
  const factory = useGame(selectFactory);
  const send = useGameStore((store) => store.send);
  if (!factory) return null;

  return (
    <ol className="choices">
      {factory.machines.map(({ tier, nextTier }, index) => (
        <li key={index}>
          {nextTier ? (
            <UnlockButton unlock={nextTier} onClick={() => send({ type: "raiseTier", machine: index })}>
              <span>
                Machine {index + 1} <i>Raise tier {tier} to {nextTier.tier}</i>
              </span>
            </UnlockButton>
          ) : (
            <p className="done">
              Machine {index + 1}
              <small>Tier {tier}, the highest</small>
            </p>
          )}
        </li>
      ))}
      {factory.nextSlot && (
        <li>
          <UnlockButton unlock={factory.nextSlot} onClick={() => send({ type: "unlockSlot" })}>
            Unlock machine slot {factory.machines.length + 1}
          </UnlockButton>
        </li>
      )}
    </ol>
  );
}
