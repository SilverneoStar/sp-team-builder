// Which shareable cards a character has. Kept apart from the drawing code so that only loads on export.
import { farmingFor } from '../data/farming.js';
import { presetsWith } from '../data/presets.js';
import { teammatesFor } from './synergy.js';

export const CARD_TYPES = {
  guide: { id: 'guide', label: 'Guide', note: 'all on one page', title: 'Guide' },
  build: { id: 'build', label: 'Build', note: 'recommended gear', title: 'Recommended build' },
  farming: { id: 'farming', label: 'Farming', note: 'every material', title: 'Farming list' },
  skills: { id: 'skills', label: 'Skills', note: 'Methods and Psyche', title: 'Methods & Psyche' },
  teams: { id: 'teams', label: 'Teams', note: 'who to play with', title: 'Teams' },
  mine: { id: 'mine', label: 'My build', note: 'the one you saved', title: 'My build' },
};

/** The cards that make sense for this character. */
export function cardTypesFor(c, mine) {
  return [
    c.identity && CARD_TYPES.guide,
    c.identity && CARD_TYPES.build,
    farmingFor(c.id) && CARD_TYPES.farming,
    c.methods && CARD_TYPES.skills,
    (presetsWith(c.id).length > 0 || teammatesFor(c).length > 0) && CARD_TYPES.teams,
    // Always listed: without a saved build it leads to the tab where you make one.
    mine ? CARD_TYPES.mine : { ...CARD_TYPES.mine, note: 'fill it in first', go: `#/character-files/${c.id}/mine` },
  ].filter(Boolean);
}

