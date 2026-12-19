import { useState, type ComponentType } from "react";
import { selectScenes, type TrackId } from "../core";
import { createFactoryScene } from "../scenes/factory";
import { createMiningScene } from "../scenes/mining";
import type { Scene } from "../scenes/scene";
import { CollectionLogButton } from "./CollectionLogButton";
import { CollectionLogPanel } from "./CollectionLogPanel";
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

/** The sheets that slide over the panel; one is open at a time. */
type Sheet = "save" | "collectionLog";

export function App() {
  // Each Scene is made once, so its animations carry on when it comes back into view.
  const [scenes] = useState((): Readonly<Record<TrackId, Scene>> => ({
    mining: createMiningScene(),
    factory: createFactoryScene(),
  }));
  const inView = useGame(selectScenes).find((scene) => scene.inView)!.track;
  const Panel = PANELS[inView];
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const close = () => setSheet(null);

  return (
    <main className="app">
      <SceneCanvas scene={scenes[inView]}>
        <MissionCard />
        <div className="scene-corner">
          {inView === "mining" && (
            <CollectionLogButton
              open={sheet === "collectionLog"}
              onClick={() => setSheet(sheet === "collectionLog" ? null : "collectionLog")}
            />
          )}
          <SceneSwitch />
        </div>
      </SceneCanvas>
      <Panel />
      {sheet !== "save" && (
        <button type="button" className="save-toggle" onClick={() => setSheet("save")}>
          Save
        </button>
      )}
      {/* After the Save button, so an open sheet covers it where they meet. */}
      {sheet === "save" && <SavePanel onClose={close} />}
      {sheet === "collectionLog" && <CollectionLogPanel onClose={close} />}
    </main>
  );
}
