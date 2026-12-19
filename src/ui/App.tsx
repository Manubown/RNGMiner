import { useState } from "react";
import { createMiningScene } from "../scenes/mining";
import { CollectionLogButton } from "./CollectionLogButton";
import { CollectionLogPanel } from "./CollectionLogPanel";
import { MiningPanel } from "./MiningPanel";
import { MissionCard } from "./MissionCard";
import { SavePanel } from "./SavePanel";
import { SceneCanvas } from "./SceneCanvas";

/** The sheets that slide over the panel; one is open at a time. */
type Sheet = "save" | "collectionLog";

export function App() {
  const [scene] = useState(createMiningScene);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const close = () => setSheet(null);

  return (
    <main className="app">
      <SceneCanvas scene={scene}>
        <MissionCard />
        <CollectionLogButton
          open={sheet === "collectionLog"}
          onClick={() => setSheet(sheet === "collectionLog" ? null : "collectionLog")}
        />
      </SceneCanvas>
      <MiningPanel />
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
