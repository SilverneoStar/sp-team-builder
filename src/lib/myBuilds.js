// The reader's own builds and collection, saved in this browser.
//   builds:     { [charId]: { level, psyche, motive, attunement, impl, epi, addenda, methods: {standardAttack..}, stats: {...}, note } }
//   collection: { chars: { [id]: { psyche } }, motives: { [id]: { attunement } } }
import { useEffect, useState } from 'react';
import { load, save } from './storage.js';

export const emptyBuild = () => ({
  level: 80,
  psyche: 0,
  motive: '',
  attunement: 1,
  impl: '',
  epi: '',
  addenda: [],
  methods: { standardAttack: 1, skill: 1, ultimate: 1, tacticalAssault: 1 },
  stats: {},
  note: '',
});

// One store shared by every component on the page.
const subs = new Set();
const state = {
  builds: load('myBuilds', {}),
  collection: load('collection', { chars: {}, motives: {} }),
};
const emit = () => subs.forEach((f) => f());

export function useStore() {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    subs.add(f);
    return () => subs.delete(f);
  }, []);
  return state;
}

export function setBuild(id, patch) {
  const cur = { ...emptyBuild(), ...(state.builds[id] ?? {}) };
  state.builds = { ...state.builds, [id]: { ...cur, ...patch } };
  save('myBuilds', state.builds);
  emit();
}

export function clearBuild(id) {
  const { [id]: _, ...rest } = state.builds;
  state.builds = rest;
  save('myBuilds', state.builds);
  emit();
}

export function setOwned(kind, id, value) {
  const part = { ...state.collection[kind] };
  if (value == null) delete part[id];
  else part[id] = value;
  state.collection = { ...state.collection, [kind]: part };
  save('collection', state.collection);
  emit();
}

export const buildOf = (id) => (state.builds[id] ? { ...emptyBuild(), ...state.builds[id] } : null);
