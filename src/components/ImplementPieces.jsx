// The four pieces of an Implement set: picture (or its slot, until there is one) and name.
import { IMPLEMENT_SLOTS, gearArt } from '../data/gearArt.js';

export default function ImplementPieces({ set }) {
  return (
    <ul className="pieces">
      {IMPLEMENT_SLOTS.map(([slot, label], i) => {
        const src = gearArt.implement(set.id, slot);
        return (
          <li key={slot}>
            {src ? (
              <img src={src} alt="" loading="lazy" width="248" height="248" />
            ) : (
              <span className="pieces__none" aria-hidden="true" />
            )}
            <span>
              <span className="tiny muted">{label}</span>
              <br />
              {set.pieces[i]}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
