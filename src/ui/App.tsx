import { useState } from "react";
import { createMiningScene } from "../scenes/mining";
import { MiningPanel } from "./MiningPanel";
import { MissionCard } from "./MissionCard";
import { SavePanel } from "./SavePanel";
import { SceneCanvas } from "./SceneCanvas";

export function App() {
  const [scene] = useState(createMiningScene);
  const [saveOpen, setSaveOpen] = useState(false);

  return (
    <main className="app">
      <SceneCanvas scene={scene}>
        <MissionCard />
      </SceneCanvas>
      <MiningPanel />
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
