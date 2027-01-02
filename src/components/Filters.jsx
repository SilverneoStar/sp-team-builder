// Character filters: Attribute, combat role and Identity, plus a name search.
import { useState } from 'react';
import { ATTRIBUTES, IDENTITIES, art } from '../data/game.js';

const ROLES = ['Striker', 'Breaker', 'Support', 'Healer'];

export function useFilters() {
  const [q, setQ] = useState('');
  const [attr, setAttr] = useState(null);
  const [role, setRole] = useState(null);
  const [ident, setIdent] = useState(null);
  const match = (c) =>
    (!q || c.name.toLowerCase().includes(q.toLowerCase())) &&
    (!attr || c.attribute === attr) &&
    (!role || c.role.function === role) &&
    (!ident || c.identity === ident);
  return { q, setQ, attr, setAttr, role, setRole, ident, setIdent, match };
}

const Toggle = ({ on, onClick, children, label }) => (
  <button className={`fchip ${on ? 'fchip--on' : ''}`} aria-pressed={on} onClick={onClick} title={label}>
    {children}
  </button>
);

export function Filters({ f }) {
  return (
    <div className="filters">
      <input
        className="search"
        type="search"
        placeholder="Search by name"
        value={f.q}
        onChange={(e) => f.setQ(e.target.value)}
        aria-label="Search characters"
      />
      <div className="filters__row" aria-label="Attribute">
        {ATTRIBUTES.map((a) => (
          <Toggle
            key={a.id}
            on={f.attr === a.name}
            onClick={() => f.setAttr(f.attr === a.name ? null : a.name)}
            label={a.name}
          >
            <img src={art.attribute(a.name)} alt="" />
            {a.name}
          </Toggle>
        ))}
      </div>
      <div className="filters__row">
        {ROLES.map((r) => (
          <Toggle key={r} on={f.role === r} onClick={() => f.setRole(f.role === r ? null : r)}>
            {r}
          </Toggle>
        ))}
        <span className="filters__gap" />
        {IDENTITIES.map((i) => (
          <Toggle
            key={i.id}
            on={f.ident === i.name}
            onClick={() => f.setIdent(f.ident === i.name ? null : i.name)}
            label={i.name}
          >
            <img src={art.identity(i.name)} alt="" />
            {i.name}
          </Toggle>
        ))}
      </div>
    </div>
  );
}
