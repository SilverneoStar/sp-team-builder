// The sheet for choosing a character for a team slot, with the same filters
// as Character Files.
import { useEffect } from 'react';
import { PLAYABLE } from '../data/game.js';
import { Portrait, Stars } from './Tags.jsx';
import { Filters, useFilters } from './Filters.jsx';

export default function CharacterPicker({ taken, current, onPick, onClose }) {
  const f = useFilters();
  const list = PLAYABLE.filter(f.match);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="Choose a character" onClick={onClose}>
      <div className="sheet__card" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__head">
          <h2>Choose a character</h2>
          <button className="btn btn--ghost" onClick={onClose} aria-label="Close">
            Close
          </button>
        </div>
        <Filters f={f} />
        <div className="pickgrid">
          {current && (
            <button className="pick pick--clear" onClick={() => onPick(null)}>
              Empty this slot
            </button>
          )}
          {list.map((c) => {
            const used = taken.includes(c.id) && c.id !== current;
            return (
              <button key={c.id} className="pick" disabled={used} onClick={() => onPick(c.id)} title={used ? 'Already in this team' : c.name}>
                <Portrait c={c} />
                <span className="pick__name">{c.name}</span>
                <Stars n={c.rarity} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
