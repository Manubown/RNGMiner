import { useRef, useState } from "react";
import { serialise } from "../core";
import { useGameStore } from "./store";

/** Export the save as text to take to another device, or import text brought from one. */
export function SavePanel({ onClose }: { onClose: () => void }) {
  const importSave = useGameStore((store) => store.importSave);
  const [text, setText] = useState("");
  const [note, setNote] = useState("Your game saves itself in this browser.");
  const textRef = useRef<HTMLTextAreaElement>(null);

  const exportSave = async () => {
    const save = serialise(useGameStore.getState().game, Date.now());
    setText(save);
    try {
      await navigator.clipboard.writeText(save);
      setNote("Copied. Import it on your other device.");
    } catch {
      textRef.current?.select();
      setNote("Copy this text and import it on your other device.");
    }
  };

  return (
    <section className="sheet" aria-label="Save">
      <header>
        <h2>Save</h2>
        <button type="button" className="close" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </header>
      <textarea
        ref={textRef}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Paste a save here to import it"
        rows={3}
        spellCheck={false}
      />
      <div className="actions">
        <button type="button" onClick={exportSave}>
          Export
        </button>
        <button type="button" disabled={text.trim() === ""} onClick={() => setNote(importSave(text) ?? "Imported.")}>
          Import
        </button>
      </div>
      <p className="note" role="status">
        {note}
      </p>
    </section>
  );
}
