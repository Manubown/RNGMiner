import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { selectLookups, selectScenes, type Resource, type ResourceLink, type TrackId } from "../core";
import { useGame } from "./store";

const LookUp = createContext<(resource: Resource) => void>(() => {});

/**
 * Lets any Find or Part shown inside it be tapped to look up where it comes
 * from and what it is used for. `showScene` puts a Track's Scene in view.
 */
export function LookupProvider({ showScene, children }: { showScene: (track: TrackId) => void; children: ReactNode }) {
  const [shown, setShown] = useState<Resource | null>(null);
  return (
    <LookUp.Provider value={setShown}>
      {children}
      {shown && (
        <LookupCard
          resource={shown}
          onClose={() => setShown(null)}
          onShowScene={(track) => {
            setShown(null);
            showScene(track);
          }}
        />
      )}
    </LookUp.Provider>
  );
}

/** A Find or a Part as a chip; one tap looks it up. */
export function ResourceChip({
  resource,
  className,
  style,
  children,
}: {
  resource: Resource;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const lookUp = useContext(LookUp);
  return (
    <li>
      <button type="button" className={className ? `chip ${className}` : "chip"} style={style} onClick={() => lookUp(resource)}>
        {children}
      </button>
    </li>
  );
}

function Links({ links, trackNames, onShowScene }: {
  links: readonly ResourceLink[];
  trackNames: ReadonlyMap<TrackId, string>;
  onShowScene: (track: TrackId) => void;
}) {
  if (links.length === 0) return <p className="empty">Nothing yet</p>;
  return (
    <ul className="links">
      {links.map(({ track, text }) => (
        <li key={`${track} ${text}`}>
          <button type="button" onClick={() => onShowScene(track)}>
            <small>{trackNames.get(track)}</small>
            {text}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Where a Find or a Part comes from and what it is used for, as far as the player has unlocked. */
function LookupCard({ resource, onClose, onShowScene }: {
  resource: Resource;
  onClose: () => void;
  onShowScene: (track: TrackId) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lookup = useGame(selectLookups).find(({ resource: { kind, id } }) => kind === resource.kind && id === resource.id);
  const trackNames = new Map(useGame(selectScenes).map(({ track, name }) => [track, name]));

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);
  if (!lookup) return null;

  return (
    <dialog
      ref={dialogRef}
      className="lookup"
      aria-label={lookup.name}
      onClose={onClose}
      // The content fills the dialog, so a tap that lands on the dialog itself is on the backdrop.
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="lookup-body">
        <header>
          <div>
            <h2>{lookup.name}</h2>
            <small>{lookup.what}</small>
          </div>
          <button type="button" className="close" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>
        <h3>Comes from</h3>
        <Links links={lookup.from} trackNames={trackNames} onShowScene={onShowScene} />
        <h3>Used for</h3>
        <Links links={lookup.usedFor} trackNames={trackNames} onShowScene={onShowScene} />
      </div>
    </dialog>
  );
}
