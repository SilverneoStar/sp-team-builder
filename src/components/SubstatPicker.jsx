// Up to four Epiphany substats, each with tappable dots and its exact value.
import { ADDENDUMS, ADDENDUM_BY_ID, ADDENDUM_SLOTS, addendumValue, cleanAddenda } from '../lib/addendums.js';

export default function SubstatPicker({ value, onChange }) {
  return (
    <div className="endings field" role="group" aria-label="Epiphany substats">
      <span>Epiphany substats</span>
      {Array.from({ length: ADDENDUM_SLOTS }, (_, k) => {
        const list = value ?? [];
        const a = list[k];
        const line = a ? ADDENDUM_BY_ID[a.id] : null;
        const taken = list.filter((x, j) => j !== k).map((x) => x.id);
        const setLine = (patch) => {
          const next = [...list];
          if (patch === null) next.splice(k, 1);
          else next[k] = { ...(a ?? { up: 1 }), ...patch };
          onChange(cleanAddenda(next));
        };
        if (k > list.length) return null;
        return (
          <div className="endings__row" key={k}>
            <select
              aria-label={`Ending Effect ${k + 1}`}
              value={a?.id ?? ''}
              onChange={(e) => (e.target.value ? setLine({ id: e.target.value }) : setLine(null))}
            >
              <option value="">{a ? 'Remove' : 'Add a line…'}</option>
              {ADDENDUMS.filter((x) => !taken.includes(x.id)).map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
            {line && (
              <div className="endings__dots" role="group" aria-label={`Dots on ${line.name}`}>
                {Array.from({ length: line.max }, (_, n) => (
                  <button
                    key={n}
                    type="button"
                    className={n < a.up ? 'endings__dot endings__dot--on' : 'endings__dot'}
                    aria-label={`${n + 1} of ${line.max}: ${addendumValue(line.id, n + 1)}`}
                    aria-pressed={a.up === n + 1}
                    onClick={() => setLine({ up: n + 1 })}
                  />
                ))}
                <b>{addendumValue(line.id, a.up)}</b>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
