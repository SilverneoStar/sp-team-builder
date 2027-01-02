// Character Files: the roster, and one page per character split into tabs
// (#/character-files/<id>/<tab>): Overview, Methods, Psyche, Stats, Gear,
// Teammates, Teams and My build.

import SubstatPicker from './SubstatPicker.jsx';
import { MOTIVE4_OUNCE, MOTIVE_OUNCE, OUNCE, OUNCE_TOTAL, TIER_COLORS, farmingFor, itemArt } from '../data/farming.js';
import { cardTypesFor } from '../lib/cardTypes.js';
import { Suspense, lazy, useState } from 'react';
import {
  CHARACTER_BY_ID,
  CHARACTERS,
  EPIPHANIES,
  IMPLEMENTS,
  METHOD_ORDER,
  MOTIVES,
  MOTIVE_BY_ID,
  IMPLEMENT_BY_ID,
  EPIPHANY_BY_ID,
  art,
} from '../data/game.js';
import { navigate } from '../lib/route.js';
import { Portrait, TagIcons } from './Tags.jsx';
import { Filters, useFilters } from './Filters.jsx';
import { Dossier, stampFor, fileNo } from './Dossier.jsx';
import { autoGear, isGuidePick, isPartialGuidePick } from '../lib/autoPick.js';
import { MOTIVE_TIERS, RECOMMENDED, RECOMMENDED_SOURCES } from '../data/recommended.js';
import { teammatesFor } from '../lib/synergy.js';
import { setPlan, useInventory } from '../lib/inventory.js';
import { PRESETS, PRESET_SOURCES, presetsWith } from '../data/presets.js';
import { openPreset } from '../lib/teamActions.js';
import Plain, { NameList } from './Plain.jsx';
import { buildOf, clearBuild, emptyBuild, setBuild, useStore } from '../lib/myBuilds.js';
import Shelf from './Shelf.jsx';
import BuildReview from './BuildReview.jsx';
import { MOTIVE_ART } from '../data/motiveArt.js';
import { gearArt } from '../data/gearArt.js';
import { GUIDES } from '../data/guides.js';
import { TWINS } from '../data/twins.js';
import ImplementPieces from './ImplementPieces.jsx';
import GuideTab from './GuideTab.jsx';
import PressCard from './PressCard.jsx';
import MotivePicture from './MotivePicture.jsx';
import { statFocus } from '../lib/statFocus.js';
import { GRADE_LABEL } from '../data/psycheValue.js';
import { STORY_TRAITS, nodeAt, nodesOf, psycheOf, sameBuff, traitName } from '../lib/psyche.js';
import DetectivePicker from './DetectivePicker.jsx';
import { asChosen, oneDetective, useDetective } from '../lib/detective.js';

const ExportDialog = lazy(() => import('./ExportDialog.jsx'));

const CHAR_TABS = [
  ['overview', 'Overview'],
  ['methods', 'Methods'],
  ['guide', 'Guide'], // only for characters in data/guides.js
  ['psyche', 'Psyche'],
  ['stats', 'Stats'],
  ['gear', 'Gear'],
  ['farming', 'Farming'],
  ['teammates', 'Teammates'],
  ['teams', 'Teams'],
  ['mine', 'My build'],
];

const tabsFor = (c) => CHAR_TABS.filter(([k]) => k !== 'guide' || GUIDES[c.id]);

export default function CharacterFiles({ id, tab }) {
  const c = id && CHARACTER_BY_ID[id];
  return c ? <CharacterPage c={c} tab={tabsFor(c).some(([k]) => k === tab) ? tab : 'overview'} /> : <Roster />;
}

function Roster() {
  const f = useFilters();
  const det = useDetective();
  const list = oneDetective(CHARACTERS, det).filter(f.match);
  return (
    <div>
      <Filters f={f} />
      <p className="note">{list.length} characters</p>
      <div className="roster">
        {list.map((c) => (
          <a key={c.id} className={`rcard ${c.isDetective ? 'rcard--det' : ''}`} href={`#/character-files/${c.id}`}>
            <Dossier c={c} />
          </a>
        ))}
      </div>
    </div>
  );
}

function CharacterPage({ c, tab }) {
  const store = useStore();
  const mine = store.builds[c.id];
  const [card, setCard] = useState(null); // null: closed; otherwise the card type to open on
  const Body = {
    overview: Overview,
    methods: Methods,
    guide: GuideTab,
    psyche: Psyche,
    stats: Stats,
    gear: Gear,
    farming: Farming,
    teammates: Teammates,
    teams: Teams,
    mine: MyBuild,
  }[tab];
  return (
    <div className="cpage">
      <button className="btn btn--ghost back" onClick={() => navigate('character-files')}>
        ← All characters
      </button>
      <button className="btn cpage__export" onClick={() => setCard('')}>
        Export card
      </button>
      <CaseFile c={c} mine={mine} />
      {GUIDES[c.id] && (
        <p className="credit">
          <b>Credit</b> {c.name}’s guide advice comes from the{' '}
          <a href={GUIDES[c.id].url} target="_blank" rel="noreferrer">
            {GUIDES[c.id].title}
          </a>{' '}
          by {GUIDES[c.id].by} on Discord.
        </p>
      )}
      <div className="cpage__body">
        <div className="cpage__main">
          <nav className="ctabs" aria-label={`${c.name} sections`}>
            {tabsFor(c).map(([k, label]) => (
              <a
                key={k}
                href={`#/character-files/${c.id}/${k}`}
                className={`ctab ${k === tab ? 'ctab--on' : ''}`}
                aria-current={k === tab ? 'page' : undefined}
              >
                {label}
              </a>
            ))}
          </nav>
          <Body c={c} onExport={setCard} />
        </div>
      </div>
      {card !== null && <CardExport c={c} mine={mine} initial={card || TAB_CARD[tab]} onClose={() => setCard(null)} />}
    </div>
  );
}

// the card that matches the tab the reader is on
const TAB_CARD = {
  guide: 'guide',
  methods: 'skills',
  psyche: 'skills',
  stats: 'build',
  gear: 'build',
  farming: 'farming',
  teammates: 'teams',
  teams: 'teams',
  mine: 'mine',
};

function CardExport({ c, mine, initial, onClose }) {
  const [card] = useState(() => ({
    title: `Export ${c.name}'s card`,
    name: c.name,
    types: cardTypesFor(c, mine),
    render: async (type, scale) =>
      (await import('../lib/characterCard.js')).renderCharacterCard(c, {
        type,
        scale,
        mine: { ...emptyBuild(), ...mine },
      }),
  }));
  return (
    <Suspense fallback={null}>
      <ExportDialog card={card} initial={initial} onClose={onClose} />
    </Suspense>
  );
}

function Farming({ c, onExport }) {
  const { plans } = useInventory();
  const f = farmingFor(c.id);
  if (!f)
    return (
      <section className="ctab__body box">
        <p className="muted">Materials not known yet.</p>
      </section>
    );
  const group = (title, note, list) => (
    <>
      <h2 className="rule">
        {title} <small>{note}</small>
      </h2>
      <div className="mats">
        {list.map((it) => (
          <article key={it.name} className={`mat${it.icon ? ' mat--icon' : ''}`}>
            {it.icon && (
              <img
                className={`mat__icon mat__icon--${it.stars}`}
                src={itemArt(it.icon)}
                alt=""
                loading="lazy"
                width="208"
                height="208"
              />
            )}
            <h3>
              {it.name} {it.qty && <b>×{it.qty}</b>}
            </h3>
            {it.tiers && (
              <ul>
                {it.tiers.map(([t, n, pic], i) => (
                  <li key={t} style={{ '--tier': TIER_COLORS[i] }}>
                    {pic ? (
                      <img src={itemArt(pic)} alt="" loading="lazy" width="208" height="208" />
                    ) : (
                      <span className="mat__stars">{i + 2}★</span>
                    )}
                    <b>×{n}</b> {t}
                  </li>
                ))}
              </ul>
            )}
            <p className="small muted">{it.from}</p>
          </article>
        ))}
      </div>
    </>
  );
  return (
    <section className="ctab__body box">
      <a className="btn btn--ghost" href="#/my-characters/inventory" onClick={() => !plans[c.id] && setPlan(c.id, {})}>
        Track what I’m missing
      </a>
      {group('Level up', 'Lv. 1 to 80, all six Potential Breaks', f.level)}
      {group('Methods', 'all four to Lv. 10, the passive and the 12 bonus nodes', f.methods)}
      {group(
        '5★\u00a0Motive',
        `Lv. 1 to 80, for a Motive of the same Identity · ${MOTIVE_OUNCE.toLocaleString()} Ounce`,
        f.motive5,
      )}
      {group(
        '4★\u00a0Motive',
        `Lv. 1 to 80, for a Motive of the same Identity · ${MOTIVE4_OUNCE.toLocaleString()} Ounce`,
        f.motive4,
      )}
      {group('Stand-ins', 'when you run short', f.standIns)}
      {group('2★ and 3★\u00a0versions', 'use these up first', f.small)}
      {group('Epiphany\u00a0lines', 'save these for your 5★ Epiphanies', f.gear)}
      {f.riding && group('Riding skills', 'the Detective only · 39 in all, these are the key ones', f.riding)}
      <h2 className="rule">
        Ounce <small>{OUNCE_TOTAL.toLocaleString()} in all for the character</small>
      </h2>
      <dl className="facts">
        {OUNCE.map(([k, n]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{n.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      <p className="muted small">
        Spare materials craft up 3 to 1. Amounts from silverpalacemeta.com, pictures from silverpalace.gg; gear is
        extra.
      </p>
      <button className="btn btn--ghost" onClick={() => onExport('farming')}>
        Export farming card
      </button>
    </section>
  );
}

function Overview({ c }) {
  const p = c.profile ?? {};
  return (
    <section className="ctab__body box">
      <PressCard c={c} />
      {c.kitSummary && (
        <>
          <h2 className="rule">In one line</h2>
          <p>{c.kitSummary}</p>
        </>
      )}
      {c.isDetective && <TwinTable />}
      <h2 className="rule">File</h2>
      <dl className="facts">
        {[
          ['Rarity', c.rarity ? `${c.rarity}-star` : 'Not revealed'],
          ['Attribute', c.attribute],
          ['Combat style', c.role.label],
          ['Identity', c.identity],
          ['Group', c.group],
          ['Social identity', p.socialIdentity],
          ['How to get', c.obtain],
          ['Interests and skills', p.interestsAndSkills],
          ['Likes', p.likes],
          ['Dislikes', p.dislikes],
        ]
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
      </dl>
      {p.quotes?.length > 0 && (
        <blockquote className="quote">
          “{p.quotes[0]}”<cite>— {c.name}</cite>
        </blockquote>
      )}
    </section>
  );
}

// Which twin hits harder with what: the numbers are close, but not the same.
function TwinTable() {
  return (
    <>
      <h2 className="rule">Munin or Hugin?</h2>
      <p>
        Same stats, skills and Psyches, but most of their damage values differ. Neither is far ahead, so play the one
        you like.
      </p>
      <ul className="simple">
        {TWINS.tips.map(([n, t]) => (
          <li key={n}>
            <strong>{n}:</strong> {t}
          </li>
        ))}
      </ul>
      <details className="twins">
        <summary>See the damage values at skill Lv. {TWINS.level}</summary>
        <table className="stats twins__table">
          <thead>
            <tr>
              <th>Attack</th>
              <th>Munin</th>
              <th>Hugin</th>
              <th>Ahead</th>
            </tr>
          </thead>
          <tbody>
            {TWINS.rows.map(([name, h, m]) => (
              <tr key={name}>
                <th>{name}</th>
                <td className={m > h ? 'gold' : ''}>{m}%</td>
                <td className={h > m ? 'gold' : ''}>{h}%</td>
                <td>
                  {h > m ? 'Hugin' : 'Munin'} +{Math.round((Math.max(h, m) / Math.min(h, m) - 1) * 100)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}

function Methods({ c }) {
  return (
    <section className="ctab__body box">
      <h2 className="rule">
        Methods <small>the game's word for skills · levels 1 to {c.skillLevelCap ?? 10}</small>
      </h2>
      {c.methods ? (
        METHOD_ORDER.filter(([k]) => c.methods[k]).map(([k, label]) => (
          <article key={k} className="method">
            <p className="eyebrow">{label}</p>
            <div>
              <h3>{c.methods[k].name}</h3>
              <p>
                <Plain id={c.id}>{c.methods[k].summary}</Plain>
              </p>
            </div>
          </article>
        ))
      ) : (
        <p className="muted">Not revealed yet.</p>
      )}
      <NameList c={c} />
    </section>
  );
}

function Psyche({ c }) {
  const { collection } = useStore();
  const [p, setP] = useState(() => psycheOf(c.id, collection));
  if (!c.psyche?.length) return <p className="muted">Psyche nodes not revealed yet.</p>;
  const stops = nodesOf(c.id)
    .map((n, i) => (n.grade === 'key' ? `P${i + 1}` : null))
    .filter(Boolean);
  return (
    <section className="ctab__body box">
      <div className="rulebar">
        <h2 className="rule">Psyche</h2>
        <div className="pbar" role="group" aria-label="Psyche level">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <button key={i} aria-pressed={i === p} className={i === p ? 'on' : ''} onClick={() => setP(i)}>
              P{i}
            </button>
          ))}
        </div>
      </div>
      <p className="muted small">
        {c.isDetective
          ? `The Detective isn’t on any banner, so there are no copies to pull. Each node takes one ${traitName(c)}, a main story reward.`
          : 'Each node needs one extra copy, so 7 copies unlock all six.'}
      </p>
      {c.isDetective && (
        <p className="note">
          <strong>Free up to P{STORY_TRAITS.length} so far.</strong> You get one Trait from the main quest All Aboard
          and one from Epilogue, at the end of the version 1.0 story (Reputation Level 34). We haven’t found a source
          for the rest yet; later story chapters may add more.
        </p>
      )}
      {!c.isDetective && nodesOf(c.id).length > 0 && (
        <p className="note">
          {stops.length && +stops[0][1] >= 5 ? (
            <>
              <strong>P0 is a fine place to stop.</strong> {stops.join(' and ')} {stops.length > 1 ? 'are' : 'is'} the
              big step, but {stops[0][1]} extra copies away.
            </>
          ) : stops.length ? (
            <>
              <strong>Good places to stop: {stops.join(', ')}.</strong> The other nodes add less.
            </>
          ) : (
            <strong>No single node stands out, so P0 is a fine place to stop.</strong>
          )}
        </p>
      )}
      <div className="nodes">
        {c.psyche.map((n, i) => (
          <article key={n.node} className={`node ${i < p ? 'node--on' : ''}`}>
            <p className="eyebrow">
              Node {['I', 'II', 'III', 'IV', 'V', 'VI'][i]} <span>{i < p ? 'Unlocked' : 'Locked'}</span>
            </p>
            <h3>{n.name}</h3>
            <p>
              <Plain id={c.id}>{n.effect}</Plain>
            </p>
            <NodeValue c={c} p={n.node} />
          </article>
        ))}
      </div>
      <p className="muted small">
        Ratings are this site’s own: what each node does, checked against community build guides.
      </p>
    </section>
  );
}

function NodeValue({ c, p }) {
  const v = nodeAt(c.id, p);
  if (!v) return null;
  const fits = v.fits?.style ?? v.fits?.attr;
  const same = sameBuff(c.id, p)[0];
  return (
    <p className="nodeval">
      <span className={`nodeval__tag nodeval__tag--${v.grade}`}>
        {c.isDetective && v.grade === 'key' ? 'Big step' : GRADE_LABEL[v.grade]}
      </span>{' '}
      <span className="muted small">
        {[
          v.team
            ? `whole team${fits ? `, for ${fits} damage` : ''}`
            : v.grade === 'comfort'
              ? 'safer or smoother play'
              : `${c.name}’s own damage`,
          same ? `same buff as ${same.c.name} P${same.p} (+${same.amt}%)` : null,
        ]
          .filter(Boolean)
          .join(' · ')}
      </span>
    </p>
  );
}

const fmt = (n) => (n == null ? '–' : n.toLocaleString());

function Stats({ c }) {
  const weapons = MOTIVES.filter((m) => m.identity === c.identity && m.baseStatsLv80);
  const [w, setW] = useState(() => buildOf(c.id)?.motive || autoGear(c).motive || '');
  const m = MOTIVE_BY_ID[w];
  const b = c.baseStats;
  if (!b) return <p className="muted">Stats not revealed yet.</p>;
  return (
    <section className="ctab__body box">
      <h2 className="rule">
        Base stats <small>before gear</small>
      </h2>
      <table className="stats">
        <thead>
          <tr>
            <th />
            <th>Lv. 1</th>
            <th>Lv. 80</th>
            <th>Lv. 80 + Motive</th>
          </tr>
        </thead>
        <tbody>
          {[
            ['HP', 'hp'],
            ['ATK', 'atk'],
            ['DEF', 'def'],
          ].map(([label, k]) => (
            <tr key={k}>
              <th>{label}</th>
              <td>{fmt(b.lv1?.[k])}</td>
              <td>{fmt(b.lv80?.[k])}</td>
              <td className="gold">{fmt((b.lv80?.[k] ?? 0) + (m?.baseStatsLv80?.[k] ?? 0))}</td>
            </tr>
          ))}
          <tr>
            <th>CRIT Rate</th>
            <td colSpan="3">{b.critRate ?? 5}%</td>
          </tr>
          <tr>
            <th>CRIT DMG</th>
            <td colSpan="3">{b.critDmg ?? 50}%</td>
          </tr>
        </tbody>
      </table>
      <label className="field">
        <span>Motive for the last column</span>
        <select value={w} onChange={(e) => setW(e.target.value)}>
          <option value="">None</option>
          {weapons.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name} ★{x.rarity} · {x.baseStatsLv80.atk} ATK
            </option>
          ))}
        </select>
      </label>
      <p className="muted small">
        Motive stats are at Lv. 80 with Enigma Resolved. Implements, the Epiphany and buffs come on top. Stats a{' '}
        {c.role.label ?? 'character'} wants: {statFocus(c).join(', ')}.
      </p>
    </section>
  );
}

// The Motive to use at each rarity, for players who don't own the 5★ yet.
function MotiveTiers({ c }) {
  const tiers = MOTIVE_TIERS[c.id];
  if (!tiers) return null;
  const version = ['munin', 'hugin'].includes(c.id) ? c.id : undefined;
  return (
    <>
      <h3 className="tiers__title">Best Motive at each rarity</h3>
      <div className="gearpicks">
        {[5, 4, 3].map((r) => {
          const [first, ...rest] = tiers[r].map((id) => MOTIVE_BY_ID[id]);
          return (
            <article key={r} className="gearpick">
              <MotivePicture m={first} who={version} className="gearpick__art" />
              <p className={`gstars gstars--${r}`} role="img" aria-label={`${r} star`}>
                {'★'.repeat(r)}
              </p>
              <h3>{first.name}</h3>
              <p className="small">{first.effectSummary}</p>
              {rest.length > 0 && <p className="tiny muted">Next: {rest.map((m) => m.name).join(', ')}</p>}
              {tiers.own?.includes(r) && (
                <p className="tiny muted">Our pick from its effect: no guide covers this rarity for {c.name} yet.</p>
              )}
            </article>
          );
        })}
      </div>
    </>
  );
}

function Gear({ c, onExport }) {
  useDetective();
  const g = autoGear(c);
  const alt = RECOMMENDED[c.id]?.alt ?? {};
  const guide = isGuidePick(c);
  const weapons = MOTIVES.filter((m) => m.identity === c.identity).sort((a, b) => (b.rarity ?? 0) - (a.rarity ?? 0));
  const rows = [
    [
      'Motive',
      'Weapon',
      MOTIVE_BY_ID[g.motive],
      (x) => x.effectSummary,
      (alt.motive ?? []).map((id) => MOTIVE_BY_ID[id]?.name),
    ],
    [
      'Implements',
      'Gear set',
      IMPLEMENT_BY_ID[g.impl],
      (x) => x.bonus4pc,
      (alt.impl ?? []).map((id) => IMPLEMENT_BY_ID[id]?.name),
    ],
    [
      'Epiphany',
      'Bonus gear',
      EPIPHANY_BY_ID[g.epi],
      (x) => x.effectSummary,
      (alt.epi ?? []).map((id) => EPIPHANY_BY_ID[id]?.name),
    ],
  ];
  return (
    <section className="ctab__body box">
      <h2 className="rule">
        {guide ? 'Recommended gear' : 'Suggested gear'}{' '}
        <small>{guide ? 'from community build guides' : 'guessed from tags until guides cover this character'}</small>
      </h2>
      <div className="gearpicks">
        {rows.map(([label, game, x, text, alts]) => (
          <article key={label} className="gearpick">
            {label === 'Motive' && x && (
              <MotivePicture
                key={x.id}
                m={x}
                who={['munin', 'hugin'].includes(c.id) ? c.id : undefined}
                className="gearpick__art"
              />
            )}
            {label === 'Epiphany' && x && gearArt.epiphany(x.id) && (
              <img
                className="gcard__book gcard__book--pick"
                src={gearArt.epiphany(x.id)}
                alt=""
                loading="lazy"
                width="328"
                height="318"
              />
            )}
            <p className="eyebrow">
              {label} <span>{game}</span>
            </p>
            <h3>{x?.name ?? 'No pick'}</h3>
            {x && <p className="small">{text(x)}</p>}
            {label === 'Implements' && x && <ImplementPieces set={x} />}
            {alts.length > 0 && <p className="tiny muted">Also suggested: {alts.join(', ')}</p>}
          </article>
        ))}
      </div>
      <MotiveTiers c={c} />
      <p className="muted small">
        {isPartialGuidePick(c)
          ? 'Not released yet: the Implements come from a guide; the Motive and Epiphany are guessed from tags until guides cover them.'
          : guide
            ? `Picks shared by community guides (${RECOMMENDED_SOURCES.join(', ')}); they change as players test more.`
            : "A starting point from the character's Attribute, style and Identity, not a best-in-slot guide."}
      </p>
      <div className="cardbtns">
        <button className="btn btn--ghost" onClick={() => onExport('build')}>
          Export build card
        </button>
        <button className="btn btn--ghost" onClick={() => onExport('guide')}>
          Export guide card
        </button>
      </div>
      <Shelf
        id="char-motives"
        title={`${c.identity} Motives`}
        note={`their skill works on ${c.name}`}
        items={weapons}
        width={230}
        className="shelf--in"
        render={(m) => (
          <article key={m.id} className={`gcard gcard--r${m.rarity ?? 0}${MOTIVE_ART.has(m.id) ? ' gcard--art' : ''}`}>
            <MotivePicture m={m} who={['munin', 'hugin'].includes(c.id) ? c.id : undefined} />
            <h3>{m.name}</h3>
            <p className="muted small">
              {m.rarity ? <span className={`gstars gstars--${m.rarity}`}>{'★'.repeat(m.rarity)}</span> : null}
              {m.baseStatsLv80 && ` · ${m.baseStatsLv80.atk} ATK`}
            </p>
            <p className="small">{m.effectSummary}</p>
          </article>
        )}
      />
    </section>
  );
}

function Teammates({ c }) {
  const { collection } = useStore();
  const list = teammatesFor(c, 8, (id) => psycheOf(id, collection));
  return (
    <section className="ctab__body box">
      <h2 className="rule">
        Good teammates <small>from tags and suggested teams</small>
      </h2>
      {list.length ? (
        <div className="mates">
          {list.map(({ c: o, why }) => (
            <a key={o.id} className="mate" href={`#/character-files/${o.id}`}>
              <Portrait c={o} />
              <div>
                <strong>{o.name}</strong>
                <TagIcons c={o} size={16} />
                <p className="small muted">{why.join(' · ')}</p>
              </div>
            </a>
          ))}
        </div>
      ) : (
        <p className="muted">No suggestions yet.</p>
      )}
    </section>
  );
}

export function PresetCard({ p }) {
  useDetective();
  return (
    <article className="preset">
      <div className="preset__faces">
        {p.members.map(asChosen).map((id) => (
          <a key={id} href={`#/character-files/${id}`} title={CHARACTER_BY_ID[id]?.name}>
            <Portrait c={CHARACTER_BY_ID[id]} />
          </a>
        ))}
      </div>
      <div className="preset__text">
        <h3>{p.name}</h3>
        <p className="small muted">{p.members.map((id) => CHARACTER_BY_ID[asChosen(id)]?.name).join(' · ')}</p>
        <p className="small">{p.note}</p>
        <p className="tiny muted">{PRESET_SOURCES[p.source]}</p>
      </div>
      <button className="btn btn--small" onClick={() => openPreset(p)}>
        Open as Team File
      </button>
    </article>
  );
}

function Teams({ c }) {
  const list = presetsWith(c.id);
  return (
    <section className="ctab__body box">
      <h2 className="rule">
        Teams with {c.name} <small>{list.length} found</small>
      </h2>
      {list.length ? (
        list.map((p) => <PresetCard key={p.id} p={p} />)
      ) : (
        <p className="muted">Not in any suggested team yet. Try the Teammates tab.</p>
      )}
      {c.isDetective && (
        <p className="muted small">Munin and Hugin are the same Detective, so these teams fit whichever you play as.</p>
      )}
      <p className="muted small">{PRESETS.length} ready-made teams in all, on the Team Files page.</p>
    </section>
  );
}

const METHOD_KEYS = METHOD_ORDER.filter(([k]) => k !== 'passive');
const STAT_FIELDS = [
  'HP',
  'ATK',
  'DEF',
  'CRIT Rate',
  'CRIT DMG',
  'Resonance CRIT',
  'Resonance CRIT Multiplier',
  'Ultimate Charge Efficiency',
  'Break DMG',
  'Break Exploit',
  'Healing Efficiency',
  'Attribute DMG',
];

function MyBuild({ c, onExport }) {
  const store = useStore();
  const b = { ...emptyBuild(), ...(store.builds[c.id] ?? {}) };
  const saved = !!store.builds[c.id];
  const set = (patch) => setBuild(c.id, patch);
  const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || lo));
  return (
    <section className="ctab__body box mybuild">
      <h2 className="rule">
        My build <small>saved in this browser</small>
      </h2>
      <div className="mybuild__grid">
        <label className="field">
          <span>Level</span>
          <input
            type="number"
            min="1"
            max="80"
            value={b.level}
            onChange={(e) => set({ level: num(e.target.value, 1, 80) })}
          />
        </label>
        <label className="field">
          <span>Psyche</span>
          <select value={b.psyche} onChange={(e) => set({ psyche: +e.target.value })}>
            {[0, 1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                P{n}
              </option>
            ))}
          </select>
        </label>
        <label className="field field--wide">
          <span>Motive</span>
          <select value={b.motive} onChange={(e) => set({ motive: e.target.value })}>
            <option value="">None</option>
            {MOTIVES.filter((m) => m.identity === c.identity).map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ★{m.rarity}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Attunement</span>
          <select value={b.attunement} onChange={(e) => set({ attunement: +e.target.value })}>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                T{n}
              </option>
            ))}
          </select>
        </label>
        <label className="field field--wide">
          <span>Implements</span>
          <select value={b.impl} onChange={(e) => set({ impl: e.target.value })}>
            <option value="">None</option>
            {IMPLEMENTS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field field--wide">
          <span>Epiphany</span>
          <select value={b.epi} onChange={(e) => set({ epi: e.target.value })}>
            <option value="">None</option>
            {EPIPHANIES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <SubstatPicker value={b.addenda} onChange={(addenda) => set({ addenda })} />

      <h3 className="subhead">Method levels</h3>
      <div className="mybuild__grid">
        {METHOD_KEYS.map(([k, label]) => (
          <label key={k} className="field">
            <span>{label}</span>
            <input
              type="number"
              min="1"
              max={c.skillLevelCap ?? 10}
              value={b.methods[k] ?? 1}
              onChange={(e) => set({ methods: { ...b.methods, [k]: num(e.target.value, 1, c.skillLevelCap ?? 10) } })}
            />
          </label>
        ))}
      </div>

      <h3 className="subhead">
        Stats from the character screen <small>optional, for the review</small>
      </h3>
      <div className="mybuild__grid">
        {STAT_FIELDS.map((k) => (
          <label key={k} className="field">
            <span>{k === 'Attribute DMG' ? `${c.attribute ?? 'Attribute'} DMG %` : k}</span>
            <input
              inputMode="decimal"
              value={b.stats[k] ?? ''}
              placeholder="–"
              onChange={(e) => set({ stats: { ...b.stats, [k]: e.target.value.replace(/[^0-9.]/g, '') } })}
            />
          </label>
        ))}
      </div>

      <label className="field">
        <span>Notes</span>
        <textarea
          rows="2"
          value={b.note}
          onChange={(e) => set({ note: e.target.value })}
          placeholder="Substats you're chasing, what to farm next…"
        />
      </label>

      <div className="mybuild__actions">
        <button className="btn" onClick={() => set(autoGear(c))}>
          Fill gear with the recommended picks
        </button>
        {saved && (
          <button className="btn btn--ghost" onClick={() => onExport('mine')}>
            Export my build
          </button>
        )}
        {saved && (
          <button
            className="btn btn--ghost"
            onClick={() => window.confirm(`Clear your ${c.name} build?`) && clearBuild(c.id)}
          >
            Clear build
          </button>
        )}
      </div>

      {saved && <BuildReview c={c} b={b} />}
    </section>
  );
}

/** The character's opened case file: a manila folder with the photo pinned on the left and the typed record beside it. */
function CaseFile({ c, mine }) {
  const st = stampFor(c);
  const rows = [
    ['Attribute', c.attribute, c.attribute && art.attribute(c.attribute), 'round'],
    ['Style', c.role.label, c.role.label && art.combatStyle(c.role.label), 'tile'],
    ['Identity', c.identity, c.identity && art.identity(c.identity), 'round'],
    ['Rating', c.rarity ? '★'.repeat(c.rarity) : 'Pending'],
    ['Group', c.group],
  ];
  return (
    <section
      className={`casefile casefile--r${c.rarity ?? 0}${c.isDetective ? ' casefile--det' : ''}`}
      aria-label={`${c.name}'s file`}
    >
      <div className="casefile__tab">
        Case File No. {fileNo(c)}
        <span>{st.text}</span>
      </div>
      <div className="casefile__paper">
        <div className="casefile__photo">
          <Portrait c={c} />
          <span className="casefile__clip" aria-hidden="true" />
        </div>
        <div className="casefile__record">
          <span className={`stamp stamp--ghost ${st.cls}`} aria-hidden="true">
            {st.text}
          </span>
          <div className="casefile__head">
            <p className="casefile__kicker">Subject</p>
            <h1 className="casefile__name">{c.name}</h1>
            {c.title && <p className="casefile__title">{c.title}</p>}
            {c.profile?.epithet && <p className="casefile__epithet">“{c.profile.epithet}”</p>}
          </div>
          <dl className="casefile__fields">
            {rows
              .filter(([, v]) => v)
              .map(([k, v, icon, shape]) => (
                <div key={k} className={k === 'Group' ? 'casefile__wide' : undefined}>
                  <dt>{k}</dt>
                  <dd className={k === 'Rating' ? `casefile__stars casefile__stars--${c.rarity}` : ''}>
                    {icon && <img src={icon} alt="" className={`casefile__icon casefile__icon--${shape}`} />}
                    {v}
                  </dd>
                </div>
              ))}
          </dl>
          {c.isDetective && (
            <DetectivePicker onPick={(id) => id !== c.id && navigate('character-files', id, tabOf())} />
          )}
          {mine && <p className="casefile__note">Your build on file: P{mine.psyche ?? 0}</p>}
        </div>
      </div>
    </section>
  );
}

const tabOf = () => window.location.hash.split('/')[3] || undefined;
