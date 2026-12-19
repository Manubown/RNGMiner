import type { PanelDefinition } from "./panels";

/**
 * Where panels are shown: over the bottom of the Scene on a phone held
 * upright, beside the Scene on a wide screen. Each panel can be closed when
 * `onClose` is given.
 */
export function PanelArea({ panels, onClose }: { panels: readonly PanelDefinition[]; onClose?: () => void }) {
  if (panels.length === 0) return null;
  const close = onClose ?? (() => {});

  return (
    // Keyed by what it shows, so a panel that opens slides in again.
    <div key={panels.map(({ id }) => id).join(" ")} className="panel-area">
      {panels.map(({ id, title, Body }) => (
        <section key={id} className="panel" aria-label={title}>
          <header>
            <h2>{title}</h2>
            {onClose && (
              <button type="button" className="close" aria-label={`Close ${title}`} onClick={onClose}>
                ×
              </button>
            )}
          </header>
          <Body close={close} />
        </section>
      ))}
    </div>
  );
}
