// "Play as": choose Munin or Hugin as your Detective.
import Pic from './Pic.jsx';
import { CHARACTER_BY_ID, art } from '../data/game.js';
import { DETECTIVES, setDetective, useDetective } from '../lib/detective.js';

export default function DetectivePicker({ onPick, compact = false }) {
  const cur = useDetective();
  return (
    <div className={`det-pick${compact ? ' det-pick--compact' : ''}`} role="radiogroup" aria-label="Play the Detective as">
      {!compact && <span className="det-pick__label">Play as</span>}
      {DETECTIVES.map((id) => {
        const c = CHARACTER_BY_ID[id];
        return (
          <button
            key={id}
            role="radio"
            aria-checked={cur === id}
            className="det-pick__btn"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setDetective(id);
              onPick?.(id);
            }}
          >
            <Pic src={art.portrait(id)} alt="" width={22} height={22} loading="lazy" />
            {c.name}
          </button>
        );
      })}
    </div>
  );
}
