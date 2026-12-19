import { selectCollectionLog } from "../core";
import { useGame } from "./store";

/** On the button that opens the Collection Log: how much of it is discovered. */
export function CollectionLogOpener() {
  const { discovered, total } = useGame(selectCollectionLog);

  return (
    // Keyed by the count, so each new discovery plays its pulse again.
    <span key={discovered} className="log-face">
      <span className="visually-hidden">Collection Log, discovered:</span>
      <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
        <path d="M1 3.5h4.8A2.2 2.2 0 0 1 8 5.7V14a1.5 1.5 0 0 0-1.5-1.5H1zM15 3.5h-4.8A2.2 2.2 0 0 0 8 5.7V14a1.5 1.5 0 0 1 1.5-1.5H15z" />
      </svg>
      <span>
        <b>{discovered}</b>/{total}
      </span>
    </span>
  );
}
