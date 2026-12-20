import { useState } from "react";
import { selectScenes, type TrackId } from "../core";
import type { Scene } from "../scenes/scene";
import { Automations } from "./Automations";
import { AwayCard } from "./AwayCard";
import { BonusLine } from "./BonusLine";
import { ContractStrip } from "./ContractStrip";
import { LookupProvider } from "./lookup";
import { MissionCard } from "./MissionCard";
import { PanelArea } from "./PanelArea";
import { HUB_PANEL, PANELS } from "./panels";
import { SceneCanvas } from "./SceneCanvas";
import { SceneNav } from "./SceneNav";
import { useGame, useGameStore } from "./store";
import { TRACK_DISPLAYS } from "./trackDisplays";
import { useWide } from "./useWide";

/**
 * The Scene in view, with the Scene navigation, the corner buttons and the
 * active Mission over its top, and on return what was gained while away; the
 * dock under it, with the Track's passive bonuses, Contracts, Automations and core actions; and the panel
 * area, over the bottom of the Scene on a phone held upright and beside it on
 * a wide screen.
 */
export function App() {
  // Each Scene is made once, so its animations carry on when it comes back into view.
  const [scenes] = useState(
    () =>
      Object.fromEntries(
        Object.entries(TRACK_DISPLAYS).map(([track, display]) => [track, display.createScene()]),
      ) as Record<TrackId, Scene>,
  );
  const inView = useGame(selectScenes).find((scene) => scene.inView)!.track;
  const send = useGameStore((store) => store.send);
  const wide = useWide();
  const [openId, setOpenId] = useState<string | null>(null);

  const scenePanels = PANELS.filter(({ track }) => track === inView);
  const cornerPanels = PANELS.filter(({ track }) => track === null);
  // A panel of another Track's Scene is not shown here.
  const open = [HUB_PANEL, ...PANELS].find(({ id, track }) => id === openId && (track === null || track === inView));
  const toggle = (id: string) => setOpenId(open?.id === id ? null : id);
  const close = () => setOpenId(null);
  const showScene = (track: TrackId) => {
    send({ type: "showScene", track });
    close();
  };
  const { Info, Actions } = TRACK_DISPLAYS[inView];

  return (
    <LookupProvider showScene={showScene}>
      <main className="app">
        <SceneCanvas scene={scenes[inView]}>
          <div className="hud">
            <SceneNav hubOpen={open === HUB_PANEL} onHub={() => toggle(HUB_PANEL.id)} onScene={showScene} />
            <div className="corner">
              {cornerPanels.map(({ id, title, Opener }) => (
                <button key={id} type="button" aria-pressed={open?.id === id} onClick={() => toggle(id)}>
                  {Opener ? <Opener /> : title}
                </button>
              ))}
            </div>
            <MissionCard />
          </div>
          <AwayCard />
        </SceneCanvas>
        {open ? (
          <PanelArea panels={[open]} onClose={close} />
        ) : (
          // On a wide screen, the Scene's own panels sit beside it while no other panel is open.
          wide && <PanelArea panels={scenePanels} />
        )}
        <footer className="dock">
          {Info && <Info />}
          <BonusLine track={inView} />
          <ContractStrip track={inView} />
          <Automations track={inView} />
          <div className="dock-actions">
            {scenePanels.map(({ id, title, Opener }) => (
              <button key={id} type="button" className="opener" aria-pressed={open?.id === id} onClick={() => toggle(id)}>
                {Opener ? <Opener /> : title}
              </button>
            ))}
            <Actions />
          </div>
        </footer>
      </main>
    </LookupProvider>
  );
}
