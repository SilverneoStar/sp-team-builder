// Small shared pieces: a character's three tags (Attribute, combat style,
// Identity) as icons, and the portrait with its badges.
import Pic from './Pic.jsx';
import { art, attrColor } from '../data/game.js';

export function TagIcons({ c, size = 22 }) {
  return (
    <span className="tags" style={{ '--tag': `${size}px` }}>
      {c.attribute && <img src={art.attribute(c.attribute)} alt={c.attribute} title={c.attribute} className="tags__round" />}
      {c.role.label && <img src={art.combatStyle(c.role.label)} alt={c.role.label} title={c.role.label} className="tags__tile" />}
      {c.identity && <img src={art.identity(c.identity)} alt={c.identity} title={c.identity} className="tags__round" />}
    </span>
  );
}

export function TagText({ c }) {
  return (
    <span className="tagtext">
      {[c.attribute, c.role.label, c.identity].every((x) => !x) ? (
        'Tags not revealed yet'
      ) : (
        <>
          <span style={{ color: attrColor(c.attribute) }}>{c.attribute ?? '?'}</span> · {c.role.label ?? '?'} · {c.identity ?? '?'}
        </>
      )}
    </span>
  );
}

export function Portrait({ c, children, className = '' }) {
  return (
    <div className={`portrait portrait--r${c.rarity ?? 4} ${className}`}>
      <Pic src={art.portrait(c.id)} alt="" loading="lazy" />
      <div className="portrait__badges">
        {c.attribute && <img src={art.attribute(c.attribute)} alt={c.attribute} title={c.attribute} />}
        {c.identity && <img src={art.identity(c.identity)} alt={c.identity} title={c.identity} />}
      </div>
      {children}
    </div>
  );
}

export const Stars = ({ n }) => (n ? <span className={`stars stars--${n}`}>{'★'.repeat(n)}</span> : null);
