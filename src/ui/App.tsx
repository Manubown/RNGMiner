import { useState } from "react";
import { createMiningScene } from "../scenes/mining";
import { MiningPanel } from "./MiningPanel";
import { MissionCard } from "./MissionCard";
import { SceneCanvas } from "./SceneCanvas";

export function App() {
  const [scene] = useState(createMiningScene);

  return (
    <main className="app">
      <SceneCanvas scene={scene}>
        <MissionCard />
      </SceneCanvas>
      <MiningPanel />
    </main>
  );
}
