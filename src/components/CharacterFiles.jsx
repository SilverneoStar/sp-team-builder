// Character Files: the roster, and one page per character with their tags,
// profile, Methods (skills) and Psyche nodes.
import { useState } from 'react';
import { CHARACTER_BY_ID, CHARACTERS, METHOD_ORDER, MOTIVES, art } from '../data/game.js';
import { navigate } from '../lib/route.js';
import { Portrait, Stars, TagText } from './Tags.jsx';
import { Filters, useFilters } from './Filters.jsx';

export default function CharacterFiles({ id }) {
  const c = id && CHARACTER_BY_ID[id];
  return c ? <CharacterPage c={c} /> : <Roster />;
}

function Roster() {
  const f = useFilters();
  const list = CHARACTERS.filter(f.match);
  return (
    <div>
      <Filters f={f} />
      <p className="muted">{list.length} characters</p>
      <div className="roster">
        {list.map((c) => (
          <a key={c.id} className="rcard" href={`#/character-files/${c.id}`}>
            <Portrait c={c} />
            <div className="rcard__body">
              <h3>{c.name}</h3>
              <Stars n={c.rarity} />
              <p className="muted small">{c.upcoming ? 'Upcoming, details may change' : c.title}</p>
              <TagText c={c} />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

function CharacterPage({ c }) {
  const [p, setP] = useState(0);
  const weapons = c.identity ? MOTIVES.filter((m) => m.identity === c.identity) : [];
  return (
    <div className="cpage">
      <button className="btn btn--ghost back" onClick={() => navigate('character-files')}>
        ← All characters
      </button>
      <div className="cpage__grid">
        <aside className="cpage__side">
          <Portrait c={c} className="portrait--big" />
          <p className="eyebrow">
            {c.rarity ? `${c.rarity}-star` : 'Upcoming'} {c.title ? `· ${c.title}` : ''}
          </p>
          <h1 className="cpage__name">{c.name}</h1>
          {c.group && <p className="muted small">{c.group}</p>}
          {c.profile?.epithet && <p className="epithet">“{c.profile.epithet}”</p>}
          <div className="cpage__tags" hidden={!c.attribute && !c.role.label && !c.identity}>
            <span className="tagrow">
              {c.attribute && <img src={art.attribute(c.attribute)} alt="" />} {c.attribute ?? 'Attribute not revealed'}
            </span>
            <span className="tagrow">
              {c.role.label && <img src={art.combatStyle(c.role.label)} alt="" className="sq" />} {c.role.label ?? 'Combat style not revealed'}
            </span>
            <span className="tagrow">
              {c.identity && <img src={art.identity(c.identity)} alt="" />} {c.identity ?? 'Identity not revealed'}
            </span>
          </div>
          {c.obtain && <p className="muted small">{c.obtain}</p>}
          {c.kitSummary && <p className="small">{c.kitSummary}</p>}
        </aside>

        <div className="cpage__main">
          <section>
            <h2 className="rule">
              Methods <small>the game's word for skills</small>
            </h2>
            {c.methods ? (
              METHOD_ORDER.filter(([k]) => c.methods[k]).map(([k, label]) => (
                <article key={k} className="method">
                  <p className="eyebrow">{label}</p>
                  <div>
                    <h3>{c.methods[k].name}</h3>
                    <p>{c.methods[k].summary}</p>
                  </div>
                </article>
              ))
            ) : (
              <p className="muted">Not revealed yet.</p>
            )}
          </section>

          {c.psyche?.length > 0 && (
            <section>
              <div className="rulebar">
                <h2 className="rule">Psyche</h2>
                <div className="pbar" role="radiogroup" aria-label="Psyche level">
                  {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                    <button key={i} role="radio" aria-checked={i === p} className={i === p ? 'on' : ''} onClick={() => setP(i)}>
                      P{i}
                    </button>
                  ))}
                </div>
              </div>
              <p className="muted small">Pick how many Psyche nodes you've unlocked; the rest stay dimmed.</p>
              <div className="nodes">
                {c.psyche.map((n, i) => (
                  <article key={n.node} className={`node ${i < p ? 'node--on' : ''}`}>
                    <p className="eyebrow">
                      Node {['I', 'II', 'III', 'IV', 'V', 'VI'][i]} <span>{i < p ? 'Unlocked' : 'Locked'}</span>
                    </p>
                    <h3>{n.name}</h3>
                    <p>{n.effect}</p>
                  </article>
                ))}
              </div>
            </section>
          )}

          <section hidden={!weapons.length}>
            <h2 className="rule">
              {c.identity} weapons <small>skills work on {c.name}</small>
            </h2>
            <ul className="simple">
              {weapons.map((m) => (
                <li key={m.id}>
                  <strong>{m.name}</strong> {m.rarity ? <span className="muted">★{m.rarity}</span> : null}
                  <span className="muted"> · {m.effectSummary}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

