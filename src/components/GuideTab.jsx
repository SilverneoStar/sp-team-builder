// Guide tab: how to play one character, from an in-depth community guide.
import { CATALYST_BY_ID, CHARACTER_BY_ID } from '../data/game.js';
import { gearArt } from '../data/gearArt.js';
import { GUIDES } from '../data/guides.js';
import { Portrait } from './Tags.jsx';

const Cats = ({ ids }) => (
  <ul className="guide__cats">
    {ids.map((id) => (
      <li key={id}>
        <img src={gearArt.catalyst(id)} alt="" width="144" height="144" /> {CATALYST_BY_ID[id].name}
      </li>
    ))}
  </ul>
);

export default function GuideTab({ c, onExport }) {
  const g = GUIDES[c.id];
  if (!g) return null;
  return (
    <section className="ctab__body box">
      <h2 className="rule">How to play {c.name}</h2>
      <p>{g.idea}</p>
      <ol className="guide__play">
        {g.play.map(([when, what]) => (
          <li key={when}>
            <strong>{when}</strong>
            <span>{what}</span>
          </li>
        ))}
      </ol>
      <ul className="guide__tips">
        {g.tips.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>

      <h2 className="rule">Catalysts</h2>
      <div className="guide__two">
        <article className="gearpick">
          <p className="eyebrow">On {c.name}</p>
          <Cats ids={g.catalysts.main} />
          <p className="small muted">{g.catalysts.mainNote}</p>
        </article>
        <article className="gearpick">
          <p className="eyebrow">On a support</p>
          <Cats ids={g.catalysts.support} />
          <p className="small muted">{g.catalysts.supportNote}</p>
        </article>
      </div>
      <p className="small">{g.catalysts.other}</p>

      <h2 className="rule">Teammates</h2>
      <div className="mates">
        {g.mates.map(([id, why]) => (
          <a key={id} className="mate" href={`#/character-files/${id}`}>
            <Portrait c={CHARACTER_BY_ID[id]} />
            <div>
              <strong>{CHARACTER_BY_ID[id].name}</strong>
              <p className="small muted">{why}</p>
            </div>
          </a>
        ))}
      </div>

      <h2 className="rule">Extra copies</h2>
      <p>{g.psyche}</p>

      <p className="muted small">
        A short summary of the{' '}
        <a href={g.url} target="_blank" rel="noreferrer">
          {g.title}
        </a>{' '}
        by {g.by}, read {g.checked}. The full guide has more detail. Its authors are still working on it: {g.unfinished}{' '}
        aren’t written yet.
      </p>
      <button className="btn btn--ghost" onClick={() => onExport('guide')}>
        Export guide card
      </button>
    </section>
  );
}
