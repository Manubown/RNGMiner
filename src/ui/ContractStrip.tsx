import { selectContracts, selectScenes, type TrackId } from "../core";
import { CharacterFace } from "./CharacterFace";
import { useGame, useGameStore } from "./store";

/**
 * Under a Track's Scene at all times: its character and the Contracts they
 * offer, with progress and reward. A Contract asking for what another Track
 * supplies takes the player to that Track's Scene in one tap.
 */
export function ContractStrip({ track }: { track: TrackId }) {
  const offer = useGame(selectContracts).find((each) => each.track === track);
  const scenes = useGame(selectScenes);
  const send = useGameStore((store) => store.send);
  if (!offer) return null;
  const { character, contracts } = offer;

  return (
    <section className="contracts" aria-label={`${character.name}'s Contracts`}>
      <span className="giver" title={character.line}>
        <CharacterFace track={track} character={character} />
        {character.name}
      </span>
      <ul>
        {contracts.map(({ id, goal, progress, target, reward, from }) => {
          const elsewhere = from === track ? null : scenes.find((scene) => scene.track === from)!.name;
          const body = (
            <>
              <span className="contract-goal">{goal}</span>
              <span className="contract-bar">
                <span style={{ width: `${(100 * progress) / target}%` }} />
              </span>
              <span className="contract-pay">
                <small>
                  {elsewhere && <i>{elsewhere} ›</i>}
                  {reward}
                </small>
                <b>
                  {progress}/{target}
                </b>
              </span>
            </>
          );
          return (
            <li key={id}>
              {elsewhere ? (
                <button type="button" onClick={() => send({ type: "showScene", track: from })}>
                  {body}
                </button>
              ) : (
                <div>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
