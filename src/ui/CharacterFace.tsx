import type { Character, TrackId } from "../core";
import { CHARACTER_COLORS } from "../scenes/palette";

/** A Track's character as a placeholder face: their initial on their colour. */
export function CharacterFace({ track, character }: { track: TrackId; character: Character }) {
  return (
    <span className="face" style={{ background: CHARACTER_COLORS[track] }} aria-hidden="true">
      {character.name[0]}
    </span>
  );
}
