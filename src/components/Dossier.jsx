// A character as a case-file card: a typed paper record with the photo
// clipped on, a file number, typed fields and a rubber stamp. Detectives are
// stamped DETECTIVE; everyone else is a PERSON OF INTEREST.
import { CHARACTERS, attrColor } from '../data/game.js';
import { Portrait } from './Tags.jsx';

export const fileNo = (c) => String(CHARACTERS.findIndex((x) => x.id === c.id) + 1).padStart(3, '0');

export function stampFor(c) {
  if (c.isDetective) return { text: 'Detective', cls: 'stamp--det' };
  if (c.upcoming) return { text: 'Unconfirmed', cls: 'stamp--grey' };
  return { text: 'Person of interest', cls: 'stamp--poi' };
}

/** Full card for Character Files. */
export function Dossier({ c }) {
  const st = stampFor(c);
  return (
    <div className={`dossier dossier--r${c.rarity ?? 0}`}>
      <div className="dossier__head">
        <span>Case File</span>
        <span>No. {fileNo(c)}</span>
      </div>
      <Portrait c={c} />
      <span className={`stamp stamp--ghost ${st.cls}`} aria-hidden="true">
        {st.text}
      </span>
      <dl className="dossier__fields">
        <div>
          <dt>Name</dt>
          <dd className="dossier__name">{c.name}</dd>
        </div>
        <div>
          <dt>Title</dt>
          <dd>{c.title ?? 'Unknown'}</dd>
        </div>
        <div>
          <dt>Attribute</dt>
          <dd style={{ color: c.attribute ? attrColor(c.attribute) : undefined }} className="dossier__attr">
            {c.attribute ?? 'Unknown'}
          </dd>
        </div>
        <div>
          <dt>Style</dt>
          <dd>{c.role.label ?? 'Unknown'}</dd>
        </div>
        <div>
          <dt>Identity</dt>
          <dd>{c.identity ?? 'Unknown'}</dd>
        </div>
        <div>
          <dt>Rating</dt>
          <dd className={`dossier__stars dossier__stars--${c.rarity ?? 0}`}>
            {c.rarity ? '★'.repeat(c.rarity) : 'Pending'}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** Compact card for the character picker. */
export function DossierMini({ c }) {
  const st = stampFor(c);
  return (
    <div className={`dossier dossier--mini dossier--r${c.rarity ?? 0}`}>
      <div className="dossier__head">
        <span>File</span>
        <span>No. {fileNo(c)}</span>
      </div>
      <Portrait c={c} />
      <span className={`stamp stamp--ghost ${st.cls}`} aria-hidden="true">
        {st.text === 'Person of interest' ? 'P.O.I.' : st.text}
      </span>
      <p className="dossier__name">{c.name}</p>
      <p className="dossier__line">
        {c.role.label ?? 'Unknown'} · {c.identity ?? '?'}
      </p>
      <p className={`dossier__stars dossier__stars--${c.rarity ?? 0}`}>{c.rarity ? '★'.repeat(c.rarity) : 'Pending'}</p>
    </div>
  );
}
