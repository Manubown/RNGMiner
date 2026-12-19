import { selectActiveMission, selectHub, type HubStatus } from "../core";
import { MissionProgress } from "./MissionCard";
import type { PanelProps } from "./panels";
import { useGame, useGameStore } from "./store";

const STATUS_NAMES: Readonly<Record<HubStatus, string>> = { ready: "Ready", running: "Running", blocked: "Blocked" };

/**
 * Every unlocked Track with its level and what in it is ready, running or
 * blocked, then the active Missions. One tap on a Track opens its Scene.
 */
export function HubPanel({ close }: PanelProps) {
  const tracks = useGame(selectHub);
  const mission = useGame(selectActiveMission);
  const send = useGameStore((store) => store.send);

  return (
    <>
      <ul className="hub-tracks">
        {tracks.map(({ track, name, level, inView, items }) => (
          <li key={track}>
            <button
              type="button"
              aria-current={inView ? "true" : undefined}
              onClick={() => {
                send({ type: "showScene", track });
                close();
              }}
            >
              <span className="hub-track">
                <b>{name}</b>
                {level !== null && <span className="hub-level">Level {level}</span>}
              </span>
              {items.length === 0 && <span className="hub-item empty">Nothing waiting</span>}
              {items.map(({ status, text }, index) => (
                <span key={index} className={`hub-item ${status}`}>
                  <span className="status">{STATUS_NAMES[status]}</span>
                  {text}
                </span>
              ))}
            </button>
          </li>
        ))}
      </ul>
      <h3>Missions</h3>
      {mission ? (
        <div className="hub-mission">
          <MissionProgress mission={mission} />
        </div>
      ) : (
        <p className="empty">Every Mission is done</p>
      )}
    </>
  );
}
