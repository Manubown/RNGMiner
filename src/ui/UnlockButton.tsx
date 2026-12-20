import type { ReactNode } from "react";
import type { Unlock } from "../core";
import { MissingRequirements } from "./RequirementLink";

/**
 * One tap unlocks something once its every requirement is met. Under its name
 * it lists each requirement met, marked, or `readyText` once all are; under
 * it, each requirement not yet met, one tap from the Scene of the Track that
 * supplies it.
 */
export function UnlockButton({ unlock, readyText, onClick, children }: {
  unlock: Unlock;
  readyText?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const met = unlock.requirements.filter((requirement) => requirement.met);
  const missing = unlock.requirements.filter((requirement) => !requirement.met);
  const shown = unlock.ready && readyText ? readyText : met.map(({ text }) => <span key={text} className="met">{text}</span>);

  return (
    <div className="unlock">
      <button type="button" disabled={!unlock.ready} onClick={onClick}>
        {children}
        {(typeof shown === "string" || shown.length > 0) && <small>{shown}</small>}
      </button>
      {missing.length > 0 && <MissingRequirements missing={missing} />}
    </div>
  );
}
