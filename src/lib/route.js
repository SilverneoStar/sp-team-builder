// Which page is open, from the address after # (e.g. #/character-files/munin),
// so every page and character has its own link and the back button works.
import { useEffect, useState } from 'react';

export const VIEWS = [
  { id: 'team-files', label: 'Team Files', about: 'Your saved teams of four. Pick characters, gear each one, add team boosts, and keep several files side by side.' },
  { id: 'character-files', label: 'Character Files', about: 'Every playable character with their three tags, Methods (skills) and Psyche nodes.' },
  { id: 'weapons', label: 'Weapons', game: 'Motives', about: "Every weapon with its stats and skill. A weapon's skill only works on a character with the same Identity." },
  { id: 'gear-sets', label: 'Gear Sets', game: 'Implements', about: 'Equipment sets and their 4-piece bonuses.' },
  { id: 'bonus-gear', label: 'Bonus Gear', game: 'Epiphanies', about: 'The fifth gear slot: main stat, substat and effect.' },
  { id: 'team-boosts', label: 'Team Boosts', game: 'Catalysts', about: 'Boosts that sit in the shared team Reactor and trigger after Tactical Assaults.' },
  { id: 'glossary', label: 'Glossary', about: 'Game terms in plain words: Reactor Attributes, combat styles, Identities and more.' },
  { id: 'reset-clock', label: 'Reset Clock', about: 'Daily and weekly reset countdowns on your clock, the weekly checklist, and how to unlock each activity.' },
];

function parse() {
  const [view, sub] = window.location.hash.replace(/^#\/?/, '').split('/');
  return { view: VIEWS.some((v) => v.id === view) ? view : 'team-files', sub: sub || null };
}

export function useHashRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const navigate = (view, sub) => {
  window.location.hash = `/${view}${sub ? `/${sub}` : ''}`;
};
