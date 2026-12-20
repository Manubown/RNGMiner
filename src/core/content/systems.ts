export interface SystemDefinition {
  readonly name: string;
}

/**
 * Every system a Story Mission can unlock, by id. A system is absent from the
 * selectors until the Mission that unlocks it is complete.
 */
export const SYSTEMS: Readonly<Record<string, SystemDefinition>> = {
  factory: { name: "Factory" },
  contracts: { name: "Contracts" },
  autoDig: { name: "Auto-dig" },
  steamEngine: { name: "Steam Engine" },
};
