import type { ReactNode } from "react";
import type { Unlock } from "../core";

/**
 * One tap unlocks something once its every requirement is met. Under its name
 * it lists each requirement, those met marked, or `readyText` once all are.
 */
export function UnlockButton({ unlock, readyText, onClick, children }: {
  unlock: Unlock;
  readyText?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className="unlock" disabled={!unlock.ready} onClick={onClick}>
      {children}
      <small>
        {unlock.ready && readyText
          ? readyText
          : unlock.requirements.map((requirement, index) => (
              <span key={index} className={requirement.met ? "met" : undefined}>
                {requirement.text}
              </span>
            ))}
      </small>
    </button>
  );
}
