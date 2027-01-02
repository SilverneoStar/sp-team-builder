/** Longest team name and note the editor accepts: the most that fits on every export layout. */
export const NAME_MAX = 40;
export const NOTE_MAX = 100;

// Shared actions on the saved Team Files, usable from any page: open a
// ready-made team or a shared code as a new file, then go to Team Files.
import { CATALYST_BY_ID, CHARACTER_BY_ID } from '../data/game.js';
import { load, save } from './storage.js';
import { navigate } from './route.js';
import { autoBoosts, autoGear } from './autoPick.js';
import { asChosen } from './detective.js';

export const NUM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
export const emptySlot = () => ({ char: null, motive: '', impl: '', epi: '', psyche: 0, boosts: [], addenda: [] });
export const newFile = (n) => ({
  id: Date.now().toString(36) + n,
  name: `Team File No. ${NUM[n] ?? n + 1}`,
  note: '',
  onField: 0,
  slots: [0, 1, 2, 3].map(emptySlot),
});

export const FILES_EVENT = 'sp-files-changed';

/** The saved Team Files, without Catalysts that aren't in the game (three pre-launch ones were listed until 26 Dec 2026). */
export const loadFiles = (fallback) =>
  load('files', fallback).map((f) => ({
    ...f,
    slots: f.slots.map((s) => ({ ...s, boosts: (s.boosts ?? []).filter((b) => CATALYST_BY_ID[b]) })),
  }));

/** Append a file to the saved list, make it the open one, and show Team Files. */
export function addFile(file) {
  const files = loadFiles([]);
  // Reuse a blank first file instead of piling up empties.
  const blank = files.length === 1 && files[0].slots.every((s) => !s.char) ? 0 : -1;
  const at = blank === 0 ? 0 : files.length;
  const next = blank === 0 ? [file] : [...files, file];
  save('files', next);
  save('activeFile', at);
  window.dispatchEvent(new Event(FILES_EVENT));
  navigate('team-files');
}

/** A ready-made team as a new file, geared with the auto picks. */
export function openPreset(p) {
  const files = loadFiles([]);
  const f = newFile(files.length);
  f.name = p.name;
  f.note = p.note;
  const members = p.members.map((id) => CHARACTER_BY_ID[asChosen(id)] ?? null);
  const boosts = autoBoosts(members, 0);
  f.slots = members.map((c, i) =>
    c ? { ...emptySlot(), char: c.id, ...autoGear(c), boosts: boosts[i] } : emptySlot(),
  );
  addFile(f);
}
