// Pull simulator (#/tools/pull-simulator): real odds, pretend pulls, with the
// reveal played in Revelation.jsx.
import { useEffect, useRef, useState } from 'react';
import { CHARACTERS, MOTIVES, MOTIVE_BY_ID, PLAYABLE, art } from '../data/game.js';
import CALENDAR from '../data/calendar.json';
import { BANNERS, CRYSTALS_PER_PULL, FEATURED_MOTIVE, bonusFor, pullOnce } from '../lib/gacha.js';
import { load, save } from '../lib/storage.js';
import { MOTIVE_ART } from '../data/motiveArt.js';
import { motiveSrc } from './MotivePicture.jsx';
import Pic from './Pic.jsx';
import Revelation, { BonusList, FanStage, still, sumBonus } from './Revelation.jsx';

const LIMITED = CHARACTERS.filter((c) => /^Limited/.test(c.obtain ?? '') && !c.upcoming);
const STANDARD_5 = PLAYABLE.filter((c) => c.rarity === 5 && /^Standard/.test(c.obtain ?? ''));
const FOUR = PLAYABLE.filter((c) => c.rarity === 4);
const LIMITED_MOTIVES = new Set(Object.values(FEATURED_MOTIVE));
const pool = (r) => MOTIVES.filter((m) => m.rarity === r && MOTIVE_ART.has(m.id));
const M5 = pool(5).filter((m) => !LIMITED_MOTIVES.has(m.id));
const M4 = pool(4);
const M3 = pool(3);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

const TYPE = {
  character: 'Limited-Time Repertoire',
  motive: 'Limited-Time Monologue',
  standard: 'Standard Repertoire',
  standardMotive: 'Standard Monologue',
};
const listed = CALENDAR.calendar.banners;
const bannerName = (kind, who) =>
  listed.find((b) => b.type === TYPE[kind] && (b.featured ?? null) === (BANNERS[kind].limited ? who : null))?.name ??
  BANNERS[kind].label;

const REVEALS = [
  ['full', 'Full', 'The whole animation, full screen'],
  ['quick', 'Quick', 'Straight to your results, right here'],
];

export default function PullSimulator() {
  const [banner, setBanner] = useState('character');
  const [featured, setFeatured] = useState(LIMITED[0].id);
  const [log, setLog] = useState([]);
  const [show, setShow] = useState(() => {
    const saved = load('simReveal', 'full');
    // Earlier versions could also turn it off, which is now the quick one.
    return saved === false || saved === 'off' || saved === 'quick' ? 'quick' : 'full';
  });
  const [reveal, setReveal] = useState(null); // { items, key }
  const state = useRef({ sinceFeatured: 0, sinceFour: 0, owned: {} }).current;
  const b = BANNERS[banner];
  const panel = useRef(null);
  const quick = reveal?.quick;
  // Quick results open in the panel itself, so bring it and its buttons into view.
  useEffect(() => {
    if (!quick) return;
    const { top, bottom } = panel.current.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight)
      panel.current.scrollIntoView({
        block: bottom - top > window.innerHeight ? 'end' : 'center',
        behavior: still() ? 'auto' : 'smooth',
      });
  }, [quick, reveal?.key]);

  const run = (n) => {
    const out = [];
    for (let i = 0; i < n; i += 1) {
      const r = pullOnce(banner, state);
      let it;
      let type = 'character';
      if (r.rarity === 3 || b.motive) type = 'motive';
      if (r.rarity === 3) it = pick(M3);
      else if (r.rarity === 4) it = pick(b.motive ? M4 : FOUR);
      else if (r.featured && b.limited)
        it = b.motive ? MOTIVE_BY_ID[FEATURED_MOTIVE[featured]] : LIMITED.find((c) => c.id === featured);
      else it = pick(b.motive ? M5 : STANDARD_5);
      const copy = (state.owned[it.id] ?? 0) + 1;
      state.owned[it.id] = copy;
      out.push({
        ...r,
        type,
        id: it.id,
        name: it.name,
        title: it.title,
        identity: it.identity,
        isNew: copy === 1,
        bonus: bonusFor(type, r.rarity, copy),
        n: log.length + i + 1,
      });
    }
    setLog([...out.slice().reverse(), ...log]);
    setReveal({ items: out, key: Date.now(), quick: show === 'quick' });
  };
  const reset = () => {
    Object.assign(state, { sinceFeatured: 0, sinceFour: 0, owned: {} });
    setLog([]);
    setReveal(null);
  };
  const count = (r) => log.filter((x) => x.rarity === r).length;
  const faces =
    banner === 'character'
      ? [art.portrait(featured)]
      : banner === 'motive'
        ? [motiveSrc(FEATURED_MOTIVE[featured])]
        : banner === 'standard'
          ? ['cynthia-ii', 'gratia', 'rex'].map(art.portrait)
          : M5.slice(0, 3).map((m) => motiveSrc(m.id));

  return (
    <section className="tool box">
      <div className="pbar" role="radiogroup" aria-label="Banner">
        {Object.entries(BANNERS).map(([k, x]) => (
          <button
            key={k}
            role="radio"
            aria-checked={k === banner}
            className={k === banner ? 'on' : ''}
            onClick={() => (setBanner(k), reset())}
          >
            {x.label}
          </button>
        ))}
      </div>
      {b.limited && (
        <label className="field">
          <span>Featured</span>
          <select value={featured} onChange={(e) => (setFeatured(e.target.value), reset())}>
            {LIMITED.map((c) => (
              <option key={c.id} value={c.id}>
                {b.motive ? `${MOTIVE_BY_ID[FEATURED_MOTIVE[c.id]].name} (${c.name})` : c.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <div ref={panel} className={`simban simban--${faces.length}${quick ? ' simban--results' : ''}`}>
        {quick ? (
          <FanStage key={reveal.key} items={reveal.items} className="fanstage--in" />
        ) : (
          <div className="simban__art" aria-hidden="true">
            {faces.map((f) => (
              <Pic key={f} src={f} alt="" />
            ))}
          </div>
        )}
        <div className="simban__text">
          <small>{TYPE[banner]}</small>
          <h3>{bannerName(banner, featured)}</h3>
          <p>4-star or higher guaranteed within {10 - state.sinceFour} Revelations.</p>
          <p>
            {b.limited ? 'Featured' : 'A'} 5-star {b.motive ? 'Motive' : 'character'} guaranteed within{' '}
            <b>{b.hard - state.sinceFeatured}</b> Revelations.
          </p>
          <div className="simban__go">
            <button type="button" className="ticket" onClick={() => run(1)}>
              Revelation ×1
            </button>
            <button type="button" className="ticket" onClick={() => run(10)}>
              Revelation ×10
            </button>
          </div>
        </div>
      </div>
      <div className="simopts">
        <div className="simopts__mode">
          <span id="sim-reveal">Reveal</span>
          <div className="pbar" role="radiogroup" aria-labelledby="sim-reveal">
            {REVEALS.map(([k, label]) => (
              <button
                key={k}
                role="radio"
                aria-checked={k === show}
                className={k === show ? 'on' : ''}
                onClick={() => (setShow(k), save('simReveal', k))}
              >
                {label}
              </button>
            ))}
          </div>
          <em className="muted small">{REVEALS.find(([k]) => k === show)[2]}</em>
        </div>
        <button className="btn btn--ghost" onClick={reset} disabled={!log.length}>
          Reset
        </button>
      </div>
      {log.length > 0 && (
        <>
          <p className="small simsum">
            {log.length} pulls · {(log.length * CRYSTALS_PER_PULL).toLocaleString()} Reactor Crystals · {count(5)}{' '}
            five-star · {count(4)} four-star{' '}
            <BonusList shards={sumBonus(log, 'shards')} grains={sumBonus(log, 'grains')} />
          </p>
          <ol className="pulls" reversed>
            {log.slice(0, 300).map((x) => (
              <li key={x.n} className={`pull pull--${x.rarity}${x.featured ? ' pull--feat' : ''}`}>
                <span>#{x.n}</span> {x.name}
                {x.rarity === 5 && !x.featured && <em> (not featured)</em>}
              </li>
            ))}
          </ol>
        </>
      )}
      <p className="muted small">
        Just for fun: random pulls with the same odds as the calculator. Nothing is spent, and featured 4-stars aren’t
        made more likely here.
      </p>
      {reveal && !reveal.quick && (
        <Revelation key={reveal.key} items={reveal.items} onAgain={run} onClose={() => setReveal(null)} />
      )}
    </section>
  );
}
