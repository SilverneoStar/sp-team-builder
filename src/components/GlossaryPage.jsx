// Glossary: the game's words in plain terms, plus the three tags every
// character carries.
import FileTabs from './FileTabs.jsx';
import Shelf from './Shelf.jsx';
import { ATTRIBUTES, COMBAT_STYLES, GLOSSARY, IDENTITIES, art } from '../data/game.js';

const Terms = () => (
  <section className="box">
    <h2 className="rule">Terms</h2>
    <dl className="terms">
      {GLOSSARY.map((g) => (
        <div key={g.id}>
          <dt>{g.term}</dt>
          <dd>{g.plain}</dd>
        </div>
      ))}
    </dl>
  </section>
);

const Attributes = () => (
  <Shelf
    id="attributes"
    title="Reactor Attributes"
    note="and their Resonance Effects"
    items={ATTRIBUTES}
    render={(a) => (
        <article key={a.id} className="gcard" style={{ borderTopColor: a.uiColor }}>
          <div className="gcard__head">
            <img src={art.attribute(a.name)} alt="" />
            <div>
              <h3 style={{ color: a.uiTextColor }}>{a.name}</h3>
              <p className="muted small">{a.meaning}</p>
            </div>
          </div>
          {a.resonanceEffect && (
            <p>
              <strong>{a.resonanceEffect.name}:</strong> {a.resonanceEffect.text}
            </p>
          )}
        </article>
    )}
  />
);

const Tags = () => (
  <>
    <section className="box">
      <h2 className="rule">Combat styles</h2>
      <div className="styles">
        {COMBAT_STYLES.map((s) => (
          <div key={s.id} className="stylechip">
            <img src={art.combatStyle(s.label)} alt="" />
            {s.label}
          </div>
        ))}
      </div>
    </section>
    <section className="box">
      <h2 className="rule">Identities</h2>
      <p className="muted">A Motive's skill only works on a character with the same Identity.</p>
      <div className="styles">
        {IDENTITIES.map((i) => (
          <div key={i.id} className="stylechip">
            <img src={art.identity(i.name)} alt="" className="round" />
            {i.name}
          </div>
        ))}
      </div>
    </section>
  </>
);

export default function GlossaryPage({ id }) {
  return (
    <div className="glossary">
      <FileTabs
        view="glossary"
        label="Glossary sections"
        active={id}
        tabs={[
          { id: 'terms', label: 'Terms', count: GLOSSARY.length, body: <Terms /> },
          { id: 'attributes', label: 'Attributes', count: ATTRIBUTES.length, body: <Attributes /> },
          { id: 'styles', label: 'Styles & Identities', body: <Tags /> },
        ]}
      />
    </div>
  );
}
