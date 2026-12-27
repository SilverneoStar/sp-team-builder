// The pull simulator's reveal, following the order of the game's own: turn the
// cylinder, the shot, breaking glass, the stars, each result, then all of them
// side by side. Every effect here is drawn by this site; only the character and
// Motive pictures are the game's.
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { art } from '../data/game.js';
import { sized } from '../lib/artSizes.js';
import { SHOT_MS, drawShot } from '../lib/shotScene.js';
import { motiveSrc } from './MotivePicture.jsx';

export const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const pic = (x, px) => sized(x.type === 'motive' ? motiveSrc(x.id) : art.portrait(x.id), px);

const STAR = 'M0 -10 L1.7 -3.2 L6 -6 L3.2 -1.7 L10 0 L3.2 1.7 L6 6 L1.7 3.2 L0 10 L-1.7 3.2 L-6 6 L-3.2 1.7 L-10 0 L-3.2 -1.7 L-6 -6 L-1.7 -3.2 Z';
export const StarRow = ({ n, className = '' }) => (
  <svg className={`rstars ${className}`} viewBox={`0 0 ${n * 24} 24`} aria-hidden="true" style={{ '--n': n }}>
    {Array.from({ length: n }, (_, i) => (
      <path key={i} d={STAR} transform={`translate(${i * 24 + 12} 12)`} />
    ))}
  </svg>
);

// Mind Shard and Mind Grain, as simple drawings of our own.
export const BonusIcon = ({ kind }) =>
  kind === 'shards' ? (
    <svg className="bonusicon" viewBox="0 0 24 24" role="img" aria-label="Mind Shards">
      <path d="M14 2 L20 20 L3 15 Z" fill="#5c63d8" />
      <path d="M14 2 L12 13 L3 15 Z" fill="#c4c9f4" />
      <path d="M12 13 L20 20 L3 15 Z" fill="#8088e6" />
    </svg>
  ) : (
    <svg className="bonusicon" viewBox="0 0 24 24" role="img" aria-label="Mind Grains">
      <path d="M2 18 Q7 9 12 8 Q18 9 22 18 Z" fill="#c9ced6" />
      <path d="M2 18 Q9 13 12 8 Q10 15 13 18 Z" fill="#eef0f4" />
      <path d="M6 5.5h1.4v1.4H6z M16 4h1.4v1.4H16z M11 3h1.2v1.2H11z" fill="#eef0f4" />
    </svg>
  );

export function BonusList({ shards, grains }) {
  return (
    <span className="bonuslist">
      {shards > 0 && (
        <span>
          <BonusIcon kind="shards" /> {shards}
        </span>
      )}
      {grains > 0 && (
        <span>
          <BonusIcon kind="grains" /> {grains}
        </span>
      )}
    </span>
  );
}

function Cylinder({ spinning }) {
  return (
    <svg className={`cyl${spinning ? ' cyl--spin' : ''}`} viewBox="-110 -110 220 220" aria-hidden="true">
      <defs>
        <radialGradient id="cyl-steel" cx="35%" cy="30%" r="85%">
          <stop offset="0" stopColor="#f0f2fb" />
          <stop offset=".45" stopColor="#8b90b4" />
          <stop offset="1" stopColor="#2c2f50" />
        </radialGradient>
        <radialGradient id="cyl-brass" cx="38%" cy="34%" r="75%">
          <stop offset="0" stopColor="#ffe9bd" />
          <stop offset=".55" stopColor="#c98a4b" />
          <stop offset="1" stopColor="#5c3114" />
        </radialGradient>
      </defs>
      <circle r="106" fill="none" stroke="#8f8be0" strokeOpacity=".5" strokeWidth="1" strokeDasharray="2 7" />
      <g className="cyl__turn">
        <path
          d={Array.from({ length: 6 }, (_, i) => {
            const at = (deg, r) => `${(Math.cos((deg * Math.PI) / 180) * r).toFixed(2)} ${(Math.sin((deg * Math.PI) / 180) * r).toFixed(2)}`;
            const a = i * 60;
            return `${i ? 'L' : 'M'}${at(a - 20, 92)} A92 92 0 0 1 ${at(a + 20, 92)} L${at(a + 25, 84)} A9 9 0 0 0 ${at(a + 35, 84)}`;
          }).join(' ') + ' Z'}
          fill="url(#cyl-steel)"
          stroke="#171933"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle r="79" fill="none" stroke="#fff" strokeOpacity=".25" />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 60}) translate(54 0)`}>
            <circle r="21" fill="#14162e" />
            <circle r="18" fill="url(#cyl-brass)" stroke="#3a1f0d" strokeWidth="1.5" />
            <circle r="11.5" fill="none" stroke="#5c3114" strokeOpacity=".6" />
            <circle r="5.5" fill="#e9c07e" stroke="#5c3114" />
          </g>
        ))}
        <circle r="17" fill="url(#cyl-steel)" stroke="#171933" strokeWidth="2.5" />
        <path d={STAR} transform="scale(1.1)" fill="#fff" />
      </g>
    </svg>
  );
}

function Shot({ tier, onDone }) {
  const ref = useRef(null);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv.getContext('2d');
    const seed = Math.floor(Math.random() * 1e6);
    let t0;
    let id;
    const size = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = cv.clientWidth * d;
      cv.height = cv.clientHeight * d;
    };
    size();
    window.addEventListener('resize', size);
    const frame = (now) => {
      t0 ??= now;
      const t = now - t0;
      drawShot(ctx, cv.width, cv.height, t, tier, seed);
      if (t < SHOT_MS) id = requestAnimationFrame(frame);
      else done.current();
    };
    id = requestAnimationFrame(frame);
    return () => (cancelAnimationFrame(id), window.removeEventListener('resize', size));
  }, [tier]);
  return <canvas ref={ref} className="rev__canvas" />;
}

// Loose sparks behind a result, in fixed places so they don't jump on redraw.
const SPARKS = Array.from({ length: 22 }, (_, i) => ({ left: `${(i * 37 + 7) % 100}%`, top: `${(i * 53 + 11) % 82}%`, '--s': 0.5 + ((i * 7) % 10) / 10, '--d': `${-(i % 9) * 0.7}s` }));

// The quick reveal: the picture under a pane of glass that cracks and flies apart.
// Each piece is cut from one of the slices around the middle, inner and outer.
const RAYS = 11;
const PIECES = Array.from({ length: RAYS }, (_, i) => {
  const ray = (k) => (((k % RAYS) + ((k * 7) % 5) * 0.09) / RAYS) * Math.PI * 2;
  const at = (a, r) => `${(50 + Math.cos(a) * r).toFixed(1)}% ${(50 + Math.sin(a) * r).toFixed(1)}%`;
  const a = ray(i);
  const b = ray(i + 1) + (i === RAYS - 1 ? Math.PI * 2 : 0);
  const mid = (a + b) / 2;
  const ring = [17, 23, 19, 26][i % 4];
  const move = (far, k) => ({ '--x': `${(Math.cos(mid) * far).toFixed(1)}%`, '--y': `${(Math.sin(mid) * far + 12).toFixed(1)}%`, '--r': `${((i * 47 + k) % 160) - 80}deg` });
  return [
    { clipPath: `polygon(50% 50%, ${at(a, ring)}, ${at(b, ring)})`, ...move(75, 20) },
    { clipPath: `polygon(${at(a, ring)}, ${at(a, 90)}, ${at(b, 90)}, ${at(b, ring)})`, ...move(48, 90) },
  ];
}).flat();

function Result({ x, quick }) {
  return (
    <div className={`rvcard rvcard--${x.rarity} rvcard--${x.type}${quick ? ' rvcard--quick' : ''}`}>
      <span className="rvcard__ring" />
      {SPARKS.map((s, i) => (
        <i key={i} className="rvcard__spark" style={s} />
      ))}
      <div className="rvcard__art">
        {x.type === 'motive' && (
          <span className="rvcard__arc">
            {Array.from({ length: x.rarity }, (_, i) => (
              <svg key={i} viewBox="-11 -11 22 22" aria-hidden="true" style={{ '--i': i }}>
                <path d={STAR} />
              </svg>
            ))}
          </span>
        )}
        <span className="rvcard__pic">
          <img src={pic(x, x.type === 'motive' ? 800 : 600)} alt="" />
        </span>
        {quick && (
          <span className="rvcard__glass" aria-hidden="true">
            {PIECES.map((s, k) => (
              <i key={k} style={{ ...s, backgroundImage: `url("${pic(x, x.type === 'motive' ? 800 : 600)}")` }} />
            ))}
          </span>
        )}
      </div>
      <div className="rvcard__info">
        {x.isNew && <span className="rvcard__new">New</span>}
        {x.title && <span className="rvcard__title">{x.title}</span>}
        <b className="rvcard__name">{x.name}</b>
        <StarRow n={x.rarity} />
        {x.identity && (
          <span className="rvcard__id">
            <img src={art.identity(x.identity)} alt="" /> {x.identity}
          </span>
        )}
      </div>
      <div className="rvcard__bonus">
        <small>Bonus</small>
        <BonusList {...x.bonus} />
      </div>
    </div>
  );
}

function Fan({ items }) {
  // Best results first, as the game lays them out.
  const list = [...items].sort((a, b) => b.rarity - a.rarity || b.featured - a.featured);
  const [on, setOn] = useState(0);
  const mid = (list.length - 1) / 2;
  const x = list[on];
  return (
    <>
      <ol className={`fan${list.length > 1 ? '' : ' fan--one'}`}>
        {list.map((r, i) => (
          <li key={r.n} style={{ '--i': i, '--k': mid ? (mid - i) / mid : 0 }}>
            <button
              type="button"
              className={`fstrip fstrip--${r.rarity} fstrip--${r.type}${i === on ? ' is-on' : ''}`}
              onMouseEnter={() => setOn(i)}
              onFocus={() => setOn(i)}
              onClick={() => setOn(i)}
              aria-label={`${r.name}, ${r.rarity}-star${r.isNew ? ', new' : ''}`}
            >
              <span className="fstrip__in">
                <img className="fstrip__bg" src={pic(r, r.type === 'motive' ? 540 : 600)} alt="" />
                {r.type === 'motive' && r.rarity < 5 && (
                  <span className="fstrip__band">
                    <img src={pic(r, 400)} alt="" />
                  </span>
                )}
              </span>
              <span className="fstrip__foot">
                {r.isNew && <small>New</small>}
                <StarRow n={r.rarity} />
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className={`fan__name fan__name--${x.rarity}`} aria-live="polite">
        <b>{x.name}</b> <StarRow n={x.rarity} />
      </p>
    </>
  );
}

const QUICK_MS = 2600;

/**
 * items: the results of one press, in pull order. onAgain(n) pulls again.
 * quick: no cylinder or shot; only the 5-stars (or the best result) break out of
 * the glass, moving on by themselves, and then everything is shown.
 */
export default function Revelation({ items, quick = false, onAgain, onClose }) {
  const [stage, setStage] = useState(still() ? 'fan' : quick ? 'load' : 'cylinder');
  const [i, setI] = useState(0);
  const box = useRef(null);
  const drag = useRef(null);
  const best = Math.max(...items.map((x) => x.rarity));
  const fives = items.filter((x) => x.rarity === 5);
  const cards = !quick ? items : fives.length ? fives : [items.find((x) => x.rarity === best)];

  useEffect(() => {
    const before = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    box.current.focus();
    items.forEach((x) => (new Image().src = pic(x, x.type === 'motive' ? 800 : 600)));
    return () => {
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (stage !== 'spin') return undefined;
    const t = setTimeout(() => setStage('shot'), 1000);
    return () => clearTimeout(t);
  }, [stage]);

  // The glass only breaks once its picture is here (or after a moment's wait).
  useEffect(() => {
    if (stage !== 'load') return undefined;
    const go = () => setStage((s) => (s === 'load' ? 'card' : s));
    const img = new Image();
    img.src = pic(cards[0], cards[0].type === 'motive' ? 800 : 600);
    img.decode().then(go, go);
    const t = setTimeout(go, 3000);
    return () => clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    if (!quick || stage !== 'card') return undefined;
    const t = setTimeout(() => (i + 1 < cards.length ? setI(i + 1) : setStage('fan')), QUICK_MS);
    return () => clearTimeout(t);
  }, [quick, stage, i]);

  const toCards = useCallback(() => setStage('card'), []);
  const next = () => {
    if (stage === 'cylinder') setStage('spin');
    else if (stage === 'card') i + 1 < cards.length ? setI(i + 1) : setStage('fan');
  };
  // Skip still stops at every 5-star.
  const skip = () => {
    const from = stage === 'card' ? i + 1 : 0;
    const five = cards.findIndex((x, k) => k >= from && x.rarity === 5);
    if (five < 0) return setStage('fan');
    setI(five);
    setStage('card');
  };
  const key = (e) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'Tab') {
      const f = [...box.current.querySelectorAll('button')];
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge || document.activeElement === box.current) {
        e.preventDefault();
        (e.shiftKey ? f[f.length - 1] : f[0])?.focus();
      }
    } else if (e.target === box.current && ['Enter', ' ', 'ArrowUp', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      next();
    }
  };
  const sum = (k) => items.reduce((t, x) => t + (x.bonus[k] || 0), 0);
  const x = cards[i];

  return createPortal(
    <div
      ref={box}
      className={`rev rev--${stage}${stage === 'card' ? ` rev--r${x.rarity}` : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Revelation"
      tabIndex={-1}
      onKeyDown={key}
      onClick={next}
      onPointerDown={(e) => (drag.current = e.clientY)}
      onPointerUp={(e) => {
        if (stage === 'cylinder' && drag.current - e.clientY > 40) setStage('spin');
      }}
    >
      {(stage === 'cylinder' || stage === 'spin') && (
        <div className="rev__load">
          <Cylinder spinning={stage === 'spin'} />
          <p className="rev__hint">Tap or swipe up to turn the cylinder</p>
        </div>
      )}
      {stage === 'shot' && <Shot tier={best} onDone={toCards} />}
      {stage === 'card' && (
        <>
          <Result key={i} x={x} quick={quick} />
          <p className="rev__hint">Press anywhere to continue{cards.length > 1 ? ` · ${i + 1} / ${cards.length}` : ''}</p>
        </>
      )}
      {stage === 'fan' && (
        <div className="rev__end" onClick={(e) => e.stopPropagation()}>
          <Fan items={items} />
          <p className="rev__bonus">
            Bonus Rewards <BonusList shards={sum('shards')} grains={sum('grains')} />
          </p>
          <div className="rev__actions">
            <button type="button" className="ticket" onClick={() => onAgain(items.length)}>
              Revelation ×{items.length}
            </button>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Done
            </button>
          </div>
        </div>
      )}
      <button
        type="button"
        className="rev__x"
        onClick={(e) => {
          e.stopPropagation();
          if (stage === 'fan') onClose();
          else skip();
        }}
      >
        {stage === 'fan' ? 'Close' : 'Skip'} <span aria-hidden="true">{stage === 'fan' ? '✕' : '»'}</span>
      </button>
    </div>,
    document.body,
  );
}
