// A long list in sections that fold away, with "Open all" and "Close all".
// All start closed; what's opened is remembered in this browser.
import { useState } from 'react';
import { load, save } from '../lib/storage.js';

/**
 * groups: [{ id, title, count, body: () => content }] (the content is only made
 * while open). `force`: every section open (while searching), without changing
 * what's remembered.
 */
export default function FoldGroups({ id, groups, force = false }) {
  const [state, setState] = useState(() => load(`fold:${id}`, {}) ?? {});
  const set = (list, v) => {
    const next = { ...state, ...Object.fromEntries(list.map((g) => [g.id, v])) };
    save(`fold:${id}`, next);
    setState(next);
  };
  const isOpen = (g) => force || !!state[g.id];
  return (
    <div className="folds">
      {groups.length > 1 && !force && (
        <div className="folds__bar">
          <button
            type="button"
            className="btn btn--small"
            onClick={() => set(groups, true)}
            disabled={groups.every(isOpen)}
          >
            Open all
          </button>
          <button
            type="button"
            className="btn btn--small"
            onClick={() => set(groups, false)}
            disabled={!groups.some(isOpen)}
          >
            Close all
          </button>
        </div>
      )}
      {groups.map((g) => (
        <details
          key={g.id}
          className="fold"
          open={isOpen(g)}
          onToggle={(e) => !force && e.currentTarget.open !== isOpen(g) && set([g], e.currentTarget.open)}
        >
          <summary className="fold__head">
            <h2 className="fold__title">{g.title}</h2>
            <span className="fold__count">{g.count}</span>
            <span className="fold__chev" aria-hidden="true" />
          </summary>
          {isOpen(g) && <div className="fold__body">{g.body()}</div>}
        </details>
      ))}
    </div>
  );
}
