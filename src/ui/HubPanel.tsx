import { selectActiveMission, selectContracts, selectHub, type HubStatus } from "../core";
import { CharacterFace } from "./CharacterFace";
import { MissionProgress } from "./MissionCard";
import type { PanelProps } from "./panels";
import { MissingRequirements } from "./RequirementLink";
import { useGame, useGameStore } from "./store";

const STATUS_NAMES: Readonly<Record<HubStatus, string>> = { ready: "Ready", running: "Running", blocked: "Blocked" };

/**
 * Every unlocked Track with its level and what in it is ready, running or
 * blocked, then the active Missions: the Story Mission and each Track's
 * Contracts, with the character who hands them out. One tap on a Track opens
 * its Scene; one tap on a requirement a blocked unlock still needs opens the
 * Scene of the Track that supplies it.
 */
export function HubPanel({ close }: PanelProps) {
  const tracks = useGame(selectHub);
  const mission = useGame(selectActiveMission);
  const offers = useGame(selectContracts);
  const send = useGameStore((store) => store.send);

  return (
    <>
      <ul className="hub-tracks">
        {tracks.map(({ track, name, level, inView, items }) => (
          <li key={track} aria-current={inView ? "true" : undefined}>
            <button
              type="button"
              aria-current={inView ? "true" : undefined}
              onClick={() => {
                send({ type: "showScene", track });
                close();
              }}
            >
              <b>{name}</b>
              <span className="hub-level">Level {level}</span>
            </button>
            {items.length === 0 && <p className="hub-item empty">Nothing waiting</p>}
            {items.map(({ status, text, missing }, index) => (
              <p key={index} className={`hub-item ${status}`}>
                <span className="status">{STATUS_NAMES[status]}</span>
                {missing ? (
                  <span>
                    {text} needs <MissingRequirements missing={missing} onShow={close} />
                  </span>
                ) : (
                  text
                )}
              </p>
            ))}
          </li>
        ))}
      </ul>
      <h3>Missions</h3>
      {mission ? (
        <div className="hub-mission">
          <MissionProgress mission={mission} giver={mission} onShow={close} />
        </div>
      ) : (
        <p className="empty">Every Mission is done</p>
      )}
      {offers.map(({ track, character, contracts }) => (
        <div key={track} className="hub-contracts">
          <p className="character-says">
            <CharacterFace track={track} character={character} />
            <b>{character.name}</b>
            <q>{character.line}</q>
          </p>
          {contracts.map((contract) => (
            <div key={contract.id} className="hub-mission">
              <MissionProgress mission={contract} />
            </div>
          ))}
        </div>
      ))}
    </>
  );
}
