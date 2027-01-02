// "What to press": the short version of how to play one character, or a whole
// team in the order they should come in.
import { PRESS, PRESS_KEY } from '../data/press.js';
import Plain, { ButtonChanges } from './Plain.jsx';
import { Portrait } from './Tags.jsx';
import '../press.css';

const kind = (b) => (/swap/i.test(b) ? 'swap' : /Ultimate/.test(b) ? 'ult' : /Skill/.test(b) ? 'skill' : 'atk');

function Steps({ steps, tag, id }) {
  return (
    <ol className="press__steps">
      {steps.map(([b, why, only], i) => (
        <li key={i} className={`press__step press__step--${kind(b)}`}>
          <b>{b}</b>
          {why && (
            <span>
              <Plain id={id}>{why}</Plain>
            </span>
          )}
          {tag && only && <em>{only} teams</em>}
        </li>
      ))}
    </ol>
  );
}

const Key = () => (
  <p className="press__key muted small">
    {PRESS_KEY.map(([k, v]) => (
      <span key={k}>
        <b>{k}:</b> {v}
      </span>
    ))}
  </p>
);

export default function PressCard({ c }) {
  const p = PRESS[c.id];
  if (!p) return null;
  return (
    <div className="press">
      <h2 className="rule">What to press</h2>
      <p className="press__job">{p.job}</p>
      <Steps steps={p.steps} tag id={c.id} />
      {p.after && (
        <p>
          <Plain id={c.id}>{p.after}</Plain>
        </p>
      )}
      <p className="press__remember">
        <b>If you remember one thing:</b> <Plain id={c.id}>{p.remember}</Plain>
      </p>
      <ButtonChanges c={c} />
      <Key />
    </div>
  );
}

// Healer first, then supports, then the breaker, and the main damage dealer last.
const TURN = { Healer: 0, Support: 1, Breaker: 2, Striker: 3 };
export function TeamPress({ members, onField }) {
  const main = members[onField] ?? members.find((c) => c?.role.function === 'Striker');
  const team = members
    .filter((c) => c && PRESS[c.id])
    .map((c) => ({ c, turn: c === main ? 9 : (TURN[c.role.function] ?? 1) }))
    .sort((a, b) => a.turn - b.turn);
  if (team.length < 2) return null;
  return (
    <section className="box teampress">
      <h2 className="rule">
        What to press <small>your team, in order</small>
      </h2>
      <ol className="teampress__list">
        {team.map(({ c }, i) => (
          <li key={c.id} className="teampress__row">
            <a className="teampress__who" href={`#/character-files/${c.id}`}>
              <Portrait c={c} />
              <span>
                <b>
                  {i + 1}. {c.name}
                </b>
                <span className="muted small">{PRESS[c.id].job}</span>
              </span>
            </a>
            {/* leave out steps that only help another attribute */}
            <Steps id={c.id} steps={PRESS[c.id].steps.filter(([, , only]) => !only || only === main?.attribute)} />
          </li>
        ))}
      </ol>
      <p className="small">
        Most buffs last 50 seconds, so once everyone has had a turn, stay on {main ? main.name : 'your main damage'} and
        start again when they run out.
      </p>
      <Key />
    </section>
  );
}
