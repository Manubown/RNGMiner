import type { TrackLevel } from "../core";

/** A Track's level and a bar of the progress towards the next one. */
export function LevelBar({ track, level: { level, experience, nextLevelAt } }: { track: string; level: TrackLevel }) {
  return (
    <div className="level">
      <span>
        {track} level <b>{level}</b>
      </span>
      <div
        className="bar"
        role="progressbar"
        aria-label={`Progress to the next ${track} level`}
        aria-valuemin={0}
        aria-valuemax={nextLevelAt}
        aria-valuenow={experience}
      >
        <div style={{ width: `${(experience / nextLevelAt) * 100}%` }} />
      </div>
      <span className="experience">
        {experience}/{nextLevelAt}
      </span>
    </div>
  );
}
