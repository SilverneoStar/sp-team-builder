// The Detective (the main character) is played as Munin or Hugin. The reader
// picks one, like the member picker on the ZZZ site, and the site shows that
// one wherever a single Detective is listed: My Characters, the character
// picker, the roster and ready-made teams. Saved in this browser.
import { useSyncExternalStore } from 'react';
import { load, save } from './storage.js';

export const DETECTIVES = ['munin', 'hugin'];
const subs = new Set();
let chosen = DETECTIVES.includes(load('detective', 'munin')) ? load('detective', 'munin') : 'munin';

export const detective = () => chosen;
export function setDetective(id) {
  if (!DETECTIVES.includes(id) || id === chosen) return;
  chosen = id;
  save('detective', id);
  subs.forEach((f) => f());
}
export const useDetective = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => chosen,
  );
/** Show a list with only the chosen Detective. */
export const oneDetective = (list, pick = chosen) => list.filter((c) => !DETECTIVES.includes(c.id) || c.id === pick);
/** A team list's Detective id swapped for the chosen one. */
export const asChosen = (id) => (DETECTIVES.includes(id) ? chosen : id);
