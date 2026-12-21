// The four gear lists: Weapons (Motives), Gear Sets (Implements),
// Bonus Gear (Epiphanies) and Team Boosts (Catalysts).
import { useState } from 'react';
import { CATALYSTS, EPIPHANIES, IDENTITIES, IMPLEMENTS, MOTIVES, PLAYABLE, REACTOR, art } from '../data/game.js';

const Search = ({ q, setQ, label }) => (
  <input className="search" type="search" placeholder={`Search ${label}`} value={q} onChange={(e) => setQ(e.target.value)} aria-label={`Search ${label}`} />
);
const has = (q, ...s) => !q || s.join(' ').toLowerCase().includes(q.toLowerCase());

export function WeaponsPage() {
  const [q, setQ] = useState('');
  const [ident, setIdent] = useState(null);
  const list = MOTIVES.filter((m) => has(q, m.name, m.effectSummary) && (!ident || m.identity === ident)).sort(
    (a, b) => (b.rarity ?? 0) - (a.rarity ?? 0) || a.name.localeCompare(b.name),
  );
  return (
    <div>
      <div className="filters">
        <Search q={q} setQ={setQ} label="weapons" />
        <div className="filters__row">
          {IDENTITIES.map((i) => (
            <button key={i.id} className={`fchip ${ident === i.name ? 'fchip--on' : ''}`} aria-pressed={ident === i.name} onClick={() => setIdent(ident === i.name ? null : i.name)}>
              <img src={art.identity(i.name)} alt="" />
              {i.name}
            </button>
          ))}
        </div>
      </div>
      <p className="muted">{list.length} weapons. A weapon's skill only works on a character with the same Identity; its stats work on anyone.</p>
      <div className="cards">
        {list.map((m) => (
          <article key={m.id} className={`gcard gcard--r${m.rarity ?? 0}`}>
            <div className="gcard__head">
              <img src={art.identity(m.identity)} alt={m.identity} title={m.identity} />
              <div>
                <h3>{m.name}</h3>
                <p className="muted small">
                  {m.rarity ? `★${m.rarity}` : 'Rarity unknown'} · {m.identity}
                  {m.baseStatsLv80 ? ` · Lv. 80 HP ${m.baseStatsLv80.hp}, ATK ${m.baseStatsLv80.atk}` : ''}
                </p>
              </div>
            </div>
            <p>{m.effectSummary}</p>
            <p className="muted small">Works on: {PLAYABLE.filter((c) => c.identity === m.identity).map((c) => c.name).join(', ') || 'no one yet'}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function GearSetsPage() {
  const [q, setQ] = useState('');
  const list = IMPLEMENTS.filter((m) => has(q, m.name, m.bonus4pc));
  return (
    <div>
      <div className="filters">
        <Search q={q} setQ={setQ} label="gear sets" />
      </div>
      <p className="muted">Gear Sets only have a 4-piece bonus; there is no 2-piece bonus.</p>
      <div className="cards">
        {list.map((m) => (
          <article key={m.id} className="gcard">
            <h3>{m.name}</h3>
            <p className="eyebrow">4-piece</p>
            <p>{m.bonus4pc}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function BonusGearPage() {
  const [q, setQ] = useState('');
  const list = EPIPHANIES.filter((m) => has(q, m.name, m.effectSummary));
  return (
    <div>
      <div className="filters">
        <Search q={q} setQ={setQ} label="bonus gear" />
      </div>
      <div className="cards">
        {list.map((m) => (
          <article key={m.id} className="gcard">
            <h3>{m.name}</h3>
            <p className="muted small">
              {m.mainStatMasterwork && `Main: ${m.mainStatMasterwork.stat} ${m.mainStatMasterwork.value}`}
              {m.substatAtPlus5 && ` · Sub at +5: ${m.substatAtPlus5.stat} ${m.substatAtPlus5.value}`}
            </p>
            <p>{m.effectSummary}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function TeamBoostsPage() {
  const [q, setQ] = useState('');
  const list = CATALYSTS.filter((m) => has(q, m.name, m.type, m.category, m.tacticalAssaultEffect));
  return (
    <div>
      <div className="filters">
        <Search q={q} setQ={setQ} label="team boosts" />
      </div>
      <p className="muted">
        Up to {REACTOR.maxCatalystsPerCharacter} per character, each once per team. Slots cost 1, 2 and 4 Reactor Power; the team has up to{' '}
        {REACTOR.teamPowerMax}, raised with Crisis Level. Effects trigger after the holder's Tactical Assault.
      </p>
      <div className="cards">
        {list.map((m) => (
          <article key={m.id} className="gcard">
            <h3>{m.name}</h3>
            <p className="muted small">
              {m.type}
              {m.category ? ` · ${m.category}` : ''}
            </p>
            <p>{m.tacticalAssaultEffect}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
