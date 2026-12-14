import * as Tone from "tone";
import { noteTimes, noteDurations, trackDuration } from "./notes";

let sampler = null;
let samplesLoaded = null;
let onPlaybackEnd = null;
const held = new Map(); // note -> "pending" (waiting for samples) | "sounding"

// One shared piano for the whole app, so the samples are downloaded once.
export function getPiano() {
  if (!sampler) {
    sampler = new Tone.Sampler({
      urls: {
        C3: "C3.mp3", "D#3": "Ds3.mp3", "F#3": "Fs3.mp3", A3: "A3.mp3",
        C4: "C4.mp3", "D#4": "Ds4.mp3", "F#4": "Fs4.mp3", A4: "A4.mp3", C5: "C5.mp3",
      },
      release: 1,
      baseUrl: "https://tonejs.github.io/audio/salamander/",
    }).toDestination();
    samplesLoaded = Tone.loaded();
  }
  return sampler;
}

async function ready() {
  await Tone.start(); // browsers only allow audio after a click or key press
  getPiano();
  await samplesLoaded;
}

// Key pressed: the note sounds until noteOff, like a real piano key.
export async function noteOn(note) {
  held.set(note, "pending");
  await ready();
  if (held.get(note) === "pending") {
    getPiano().triggerAttack(note);
    held.set(note, "sounding");
  }
}

// Key released.
export function noteOff(note) {
  const state = held.get(note);
  held.delete(note);
  if (state === "sounding") {
    getPiano().triggerRelease(note);
  } else if (state === "pending") {
    // Released before the samples finished loading: still play a short note.
    ready().then(() => getPiano().triggerAttackRelease(note, 0.3));
  }
}

// A single note of fixed length (used for keyboard activation of a focused key).
export async function playNote(note, length = 0.6) {
  await ready();
  getPiano().triggerAttackRelease(note, length);
}

export function stopPlayback() {
  const transport = Tone.getTransport();
  transport.stop();
  transport.cancel(0);
  if (sampler) {
    for (const note of held.keys()) sampler.triggerRelease(note);
    held.clear();
    sampler.releaseAll();
  }
  const callback = onPlaybackEnd;
  onPlaybackEnd = null;
  callback?.();
}

// Plays a recorded track with its real timing and note lengths.
// onNote(index) fires in sync with each note; onNoteEnd(index) when it is released.
export async function playTrack(track, { onNote, onNoteEnd, onEnd } = {}) {
  const notes = track?.notes ?? [];
  if (!notes.length) return;
  await ready();
  stopPlayback();

  const times = noteTimes(track);
  const durations = noteDurations(track);
  const transport = Tone.getTransport();
  const draw = Tone.getDraw();

  notes.forEach((note, i) => {
    transport.schedule((time) => {
      getPiano().triggerAttackRelease(note, durations[i], time);
      draw.schedule(() => onNote?.(i), time);
      draw.schedule(() => onNoteEnd?.(i), time + durations[i]);
    }, times[i]);
  });
  // Let the last note's natural release ring out before finishing.
  transport.schedule((time) => draw.schedule(stopPlayback, time), trackDuration(track) + 0.8);

  onPlaybackEnd = onEnd;
  transport.position = 0;
  transport.start();
}
