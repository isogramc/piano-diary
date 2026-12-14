import { useEffect, useRef, useState } from "react";
import { NOTE_FOR_CODE } from "../music/notes";
import { noteOn as defaultNoteOn, noteOff as defaultNoteOff } from "../music/piano";
import PianoKeys from "./PianoKeys";

const isTyping = (target) =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

// Playable piano: hold keys with the mouse, touch or computer keyboard.
// onNoteOn / onNoteOff are called on press and release (defaults just make sound).
function Piano({ onNoteOn = defaultNoteOn, onNoteOff = defaultNoteOff, litMidi, showHints = true, label }) {
  const [held, setHeld] = useState(() => new Set());
  const heldRef = useRef(held);
  heldRef.current = held;

  const down = (note) => {
    if (heldRef.current.has(note)) return;
    setHeld((h) => new Set(h).add(note));
    onNoteOn(note);
  };
  const up = (note) => {
    if (!heldRef.current.has(note)) return;
    setHeld((h) => {
      const next = new Set(h);
      next.delete(note);
      return next;
    });
    onNoteOff(note);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
      const note = NOTE_FOR_CODE[e.code];
      if (note) {
        e.preventDefault();
        down(note);
      }
    };
    const onKeyUp = (e) => {
      const note = NOTE_FOR_CODE[e.code];
      if (note) up(note);
    };
    const releaseAll = () => heldRef.current.forEach(up);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", releaseAll);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", releaseAll);
    };
  });

  return (
    <div className="piano-scroll">
      <PianoKeys onNoteOn={down} onNoteOff={up} heldNotes={held} litMidi={litMidi} showHints={showHints} label={label} />
    </div>
  );
}

export default Piano;
