// All game data for the site, loaded from the JSON files next to this one,
// with lookups by id and the paths of the art in public/.
import charactersJson from './characters.json';
import motivesJson from './motives.json';
import implementsJson from './implements.json';
import epiphaniesJson from './epiphanies.json';
import catalystsJson from './catalysts.json';
import attributesJson from './attributes.json';
import rolesJson from './roles.json';
import identitiesJson from './identities.json';
import glossaryJson from './glossary.json';
import activitiesJson from './activities.json';

const list = (j, key) => (Array.isArray(j) ? j : j[key]);
const base = import.meta.env.BASE_URL;
// eslint-disable-next-line no-undef
const v = `?v=${__ASSET_VERSION__}`;

// Upcoming characters may not have every tag yet; give them safe blanks.
export const CHARACTERS = list(charactersJson, 'characters').map((c) => ({
  ...c,
  role: c.role ?? { label: null, prefix: null, function: null },
}));
export const PLAYABLE = CHARACTERS.filter((c) => !c.upcoming);
export const MOTIVES = list(motivesJson, 'motives');
export const IMPLEMENTS = list(implementsJson, 'implements');
export const EPIPHANIES = list(epiphaniesJson, 'epiphanies');
export const CATALYSTS = list(catalystsJson, 'catalysts');
export const REACTOR = catalystsJson._meta.reactor;
export const ATTRIBUTES = list(attributesJson, 'attributes');
export const COMBAT_STYLES = rolesJson.roles.combatStyles;
export const IDENTITIES = list(identitiesJson, 'identities');
export const GLOSSARY = list(glossaryJson, 'glossary');
export const ACTIVITIES = activitiesJson.activities ?? activitiesJson;

const byId = (arr) => Object.fromEntries(arr.map((x) => [x.id, x]));
export const CHARACTER_BY_ID = byId(CHARACTERS);
export const MOTIVE_BY_ID = byId(MOTIVES);
export const IMPLEMENT_BY_ID = byId(IMPLEMENTS);
export const EPIPHANY_BY_ID = byId(EPIPHANIES);
export const CATALYST_BY_ID = byId(CATALYSTS);
export const ATTRIBUTE_BY_NAME = Object.fromEntries(ATTRIBUTES.map((a) => [a.name, a]));

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** Paths of the art in public/ (vector icons and full-resolution portraits). */
export const art = {
  portrait: (id) => `${base}characters/${id}.jpg${v}`,
  attribute: (name) => `${base}icons/attribute-${slug(name)}.svg`,
  identity: (name) => `${base}icons/identity-${slug(name)}.svg`,
  combatStyle: (label) => `${base}icons/combat-${slug(label)}.svg`,
};

export const attrColor = (name) => ATTRIBUTE_BY_NAME[name]?.uiColor ?? '#B8965A';

/** Methods in the order the game lists them. */
export const METHOD_ORDER = [
  ['standardAttack', 'Standard Attack'],
  ['skill', 'Skill'],
  ['ultimate', 'Ultimate'],
  ['tacticalAssault', 'Tactical Assault'],
  ['passive', 'Passive'],
];
