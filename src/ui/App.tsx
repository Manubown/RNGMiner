import { useState, type ComponentType } from "react";
import { selectScenes, type TrackId } from "../core";
import { createFactoryScene } from "../scenes/factory";
import { createMiningScene } from "../scenes/mining";
import type { Scene } from "../scenes/scene";
import { AwayCard } from "./AwayCard";
import { FactoryPanel } from "./FactoryPanel";
import { MiningPanel } from "./MiningPanel";
import { MissionCard } from "./MissionCard";
import { SavePanel } from "./SavePanel";
import { SceneCanvas } from "./SceneCanvas";
import { SceneSwitch } from "./SceneSwitch";
import { useGame } from "./store";

/** The panel beside each Track's Scene. */
const PANELS: Readonly<Record<TrackId, ComponentType>> = {
  mining: MiningPanel,
  factory: FactoryPanel,
};

export function App() {
  // Each Scene is made once, so its animations carry on when it comes back into view.
  const [scenes] = useState((): Readonly<Record<TrackId, Scene>> => ({
    mining: createMiningScene(),
    factory: createFactoryScene(),
  }));
  const inView = useGame(selectScenes).find((scene) => scene.inView)!.track;
  const Panel = PANELS[inView];
  const [saveOpen, setSaveOpen] = useState(false);

  return (
    <main className="app">
      <SceneCanvas scene={scenes[inView]}>
        <MissionCard />
        <SceneSwitch />
        <AwayCard />
      </SceneCanvas>
      <Panel />
      {saveOpen ? (
        <SavePanel onClose={() => setSaveOpen(false)} />
      ) : (
        <button type="button" className="save-toggle" onClick={() => setSaveOpen(true)}>
          Save
        </button>
      )}
    </main>
  );
}
