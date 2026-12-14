import { useEffect, useRef } from "react";
import { Note } from "tonal";
import { PIANO_NOTES, LABEL_FOR_NOTE } from "../music/notes";

const WHITE_COUNT = PIANO_NOTES.filter((k) => !k.isBlack).length;
const BLACK_RATIO = 0.62; // black key width relative to a white key

// Visual two-octave keyboard (C3 to B4). A key sounds from pointer-down until pointer-up.
// litMidi: Set of MIDI numbers to highlight (play-along). heldNotes: Set of note names held down.
function PianoKeys({ onNoteOn, onNoteOff, litMidi, heldNotes, showHints = false, label = "Piano keyboard" }) {
  const pointerNote = useRef(null);

  const release = () => {
    if (pointerNote.current) {
      onNoteOff(pointerNote.current);
      pointerNote.current = null;
    }
  };

  // A pointer can be released anywhere on the page, not only over the key.
  useEffect(() => {
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
    };
  });

  const keyProps = (note) => ({
    type: "button",
    "aria-label": note,
    onPointerDown: (e) => {
      if (e.button !== 0) return;
      e.preventDefault(); // no focus ring or text selection while playing
      release();
      pointerNote.current = note;
      onNoteOn(note);
    },
    // Enter or Space on a focused key (no pointer involved).
    onClick: (e) => {
      if (e.detail === 0) {
        onNoteOn(note);
        setTimeout(() => onNoteOff(note), 500);
      }
    },
    onContextMenu: (e) => e.preventDefault(),
  });

  let whitesSoFar = 0;
  return (
    <div className="piano" role="group" aria-label={label}>
      {PIANO_NOTES.map(({ note, isBlack }) => {
        const lit = litMidi?.has(Note.midi(note));
        const classes = `piano-key ${isBlack ? "black" : "white"}${lit ? " is-lit" : ""}${heldNotes?.has(note) ? " is-pressed" : ""}`;
        const hint = showHints && <span className="key-hint">{LABEL_FOR_NOTE[note]}</span>;

        if (!isBlack) {
          whitesSoFar += 1;
          return (
            <button key={note} className={classes} {...keyProps(note)}>
              <span className="key-note">{note.startsWith("C") ? note : ""}</span>
              {hint}
            </button>
          );
        }
        // Centre the black key on the line between the previous white key and the next one.
        const unit = `((100% - 20px) / ${WHITE_COUNT})`;
        const style = {
          width: `calc(${unit} * ${BLACK_RATIO})`,
          left: `calc(10px + ${unit} * ${whitesSoFar} - ${unit} * ${BLACK_RATIO / 2})`,
        };
        return (
          <button key={note} className={classes} style={style} {...keyProps(note)}>
            {hint}
          </button>
        );
      })}
    </div>
  );
}

export default PianoKeys;
