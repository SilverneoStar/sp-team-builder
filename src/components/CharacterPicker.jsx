// The sheet for choosing a character for a team slot, with the same filters
// as Character Files.
import { useDialog } from '../lib/a11y.js';
import { PLAYABLE } from '../data/game.js';
import { oneDetective, useDetective } from '../lib/detective.js';
import DetectivePicker from './DetectivePicker.jsx';
import { DossierMini } from './Dossier.jsx';
import { Filters, useFilters } from './Filters.jsx';

export default function CharacterPicker({ taken, current, onPick, onClose }) {
  const f = useFilters();
  const det = useDetective();
  // Keep a Detective already in the team visible even if the other one is chosen.
  const keep = current === 'munin' || current === 'hugin' ? current : det;
  const list = oneDetective(PLAYABLE, keep).filter(f.match);
  const box = useDialog(onClose);
  return (
    <div ref={box} className="sheet" role="dialog" aria-modal="true" aria-label="Choose a character" onClick={onClose}>
      <div className="sheet__card" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__head">
          <h2>Choose a character</h2>
          <button className="btn btn--ghost" onClick={onClose} aria-label="Close">
            Close
          </button>
        </div>
        <Filters f={f} />
        <DetectivePicker />
        <div className="pickgrid">
          {current && (
            <button className="pick pick--clear" onClick={() => onPick(null)}>
              Empty this slot
            </button>
          )}
          {list.map((c) => {
            const used = taken.includes(c.id) && c.id !== current;
            return (
              <button
                key={c.id}
                className={`pick ${c.isDetective ? 'pick--det' : ''}`}
                disabled={used}
                onClick={() => onPick(c.id)}
                title={used ? 'Already in this team' : c.name}
              >
                <DossierMini c={c} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
