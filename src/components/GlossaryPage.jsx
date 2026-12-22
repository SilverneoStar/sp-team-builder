// Glossary: the game's words in plain terms, plus the three tags every
// character carries.
import { ATTRIBUTES, COMBAT_STYLES, GLOSSARY, IDENTITIES, art } from '../data/game.js';

export default function GlossaryPage() {
  return (
    <div className="glossary">
      <section>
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
      <section>
        <h2 className="rule">
          Reactor Attributes <small>and their Resonance Effects</small>
        </h2>
        <div className="cards">
          {ATTRIBUTES.map((a) => (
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
          ))}
        </div>
      </section>
      <section>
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
      <section>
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
    </div>
  );
}
