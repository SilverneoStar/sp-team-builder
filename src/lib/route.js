// Which page is open, from the address after # (e.g. #/character-files/munin),
// so every page and character has its own link and the back button works.
import { useEffect, useState } from 'react';

export const VIEWS = [
  {
    id: 'team-files',
    label: 'Team Files',
    about:
      'Your saved teams of four. Pick characters, gear each one, add Catalysts, and keep several files side by side.',
  },
  {
    id: 'news',
    label: 'What’s New',
    about: 'The next banner, what’s on now, redeem codes, coming dates, and what changed on this site.',
  },
  {
    id: 'character-files',
    label: 'Character Files',
    about: 'Every playable character with their three tags, Methods (skills) and Psyche nodes.',
  },
  {
    id: 'my-characters',
    label: 'My Characters',
    about: 'Mark which characters and Motives you own, track your materials, and see which banner is worth your pulls.',
  },
  {
    id: 'weapons',
    label: 'Motives',
    game: 'Weapons',
    about:
      "Every Motive (weapon) with its stats and skill. A Motive's skill only works on a character with the same Identity.",
  },
  { id: 'gear-sets', label: 'Implements', game: 'Gear sets', about: 'Equipment sets and their 4-piece bonuses.' },
  {
    id: 'bonus-gear',
    label: 'Epiphanies',
    game: 'Bonus gear',
    about: 'The fifth gear slot: main stat, substat and effect.',
  },
  {
    id: 'team-boosts',
    label: 'Catalysts',
    game: 'Team boosts',
    about: 'Boosts that sit in the shared team Reactor and trigger after Tactical Assaults.',
  },
  {
    id: 'endgame',
    label: 'Endgame',
    about: 'Weekly and permanent modes: resets, how to unlock them, rewards, and the team you take into each.',
  },
  {
    id: 'achievements',
    label: 'Achievements',
    about:
      'All 265 achievements, how to get each one, and the Reactor Crystals you still have to earn. Tick them off as you go.',
  },
  {
    id: 'tools',
    label: 'Tools',
    about: 'Pull calculator and simulator, side-by-side compare, and a checker for Epiphany substats.',
  },
  {
    id: 'glossary',
    label: 'Glossary',
    about: 'Game terms in plain words: Reactor Attributes, combat styles, Identities and more.',
  },
  {
    id: 'share',
    hidden: true,
    label: 'Shared team',
    about: 'A team someone shared with you. Save it to your Team Files to edit it.',
  },
  {
    id: 'reset-clock',
    label: 'Reset Clock',
    about: 'Daily and weekly reset countdowns on your clock, the weekly checklist, and how to unlock each activity.',
  },
];

// Pages whose second part is a file tab (components/FileTabs.jsx).
const FOLDERS = new Set(['news', 'achievements', 'glossary', 'reset-clock']);

function parse() {
  const [view, sub, tab] = window.location.hash.replace(/^#\/?/, '').split('/');
  return { view: VIEWS.some((v) => v.id === view) ? view : 'team-files', sub: sub || null, tab: tab || null };
}

export function useHashRoute() {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    let last = parse();
    const on = () => {
      const next = parse();
      // Switching tabs inside one character or one folder keeps the scroll position.
      if (next.view !== last.view || (next.sub !== last.sub && !FOLDERS.has(next.view))) window.scrollTo(0, 0);
      last = next;
      setRoute(next);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export const navigate = (view, sub, tab) => {
  window.location.hash = `/${view}${sub ? `/${sub}` : ''}${sub && tab ? `/${tab}` : ''}`;
};
