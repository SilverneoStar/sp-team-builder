// Team Files: saved teams of four. Each slot holds a character, their weapon
// (Motive), Gear Set (Implement), Bonus Gear (Epiphany) and Psyche level;
// Team Boosts (Catalysts) sit in the shared Reactor on one or more members.
import { useEffect, useMemo, useState } from 'react';
import {
  CATALYSTS,
  CATALYST_BY_ID,
  CHARACTER_BY_ID,
  EPIPHANIES,
  EPIPHANY_BY_ID,
  IMPLEMENTS,
  IMPLEMENT_BY_ID,
  MOTIVES,
  MOTIVE_BY_ID,
  PLAYABLE,
  REACTOR,
  attrColor,
} from '../data/game.js';
import { load, save } from '../lib/storage.js';
import { navigate } from '../lib/route.js';
import { Portrait, Stars, TagIcons } from './Tags.jsx';
import CharacterPicker from './CharacterPicker.jsx';
import { stampFor } from './Dossier.jsx';
import { autoBoosts, autoGear } from '../lib/autoPick.js';
import { lazy, Suspense } from 'react';
const ExportDialog = lazy(() => import('./ExportDialog.jsx'));

import { FILES_EVENT, NAME_MAX, NOTE_MAX, NUM, emptySlot, newFile } from '../lib/teamActions.js';
import { teamSynergy } from '../lib/synergy.js';
import { ADDENDUMS, ADDENDUM_BY_ID, ADDENDUM_SLOTS, addendumValue, cleanAddenda } from '../lib/addendums.js';
import SynergyPanel from './SynergyPanel.jsx';
import PresetsPanel from './PresetsPanel.jsx';
import SharePanel from './SharePanel.jsx';

// Reactor Power for n Catalysts on one character (slots cost 1, 2 and 4).
const costFor = (n) => REACTOR.costByCount?.[String(n)] ?? [0, 1, 3, 7][n] ?? 0;

export default function TeamFiles() {
  const [files, setFiles] = useState(() => load('files', [newFile(0)]));
  const [active, setActive] = useState(() => load('activeFile', 0));
  const [picking, setPicking] = useState(null); // slot index
  const [exporting, setExporting] = useState(false);
  useEffect(() => save('files', files), [files]);
  useEffect(() => save('activeFile', active), [active]);
  // Another page (a ready-made team, a shared code) added a file: reload.
  useEffect(() => {
    const on = () => {
      setFiles(load('files', [newFile(0)]));
      setActive(load('activeFile', 0));
    };
    window.addEventListener(FILES_EVENT, on);
    return () => window.removeEventListener(FILES_EVENT, on);
  }, []);

  const file = files[Math.min(active, files.length - 1)];
  const update = (fn) => setFiles((fs) => fs.map((f, i) => (i === Math.min(active, fs.length - 1) ? fn(structuredClone(f)) : f)));
  const setSlot = (i, patch) => update((f) => ((f.slots[i] = { ...f.slots[i], ...patch }), f));

  const members = file.slots.map((s) => (s.char ? CHARACTER_BY_ID[s.char] : null));
  const usedBoosts = file.slots.flatMap((s) => s.boosts);
  const power = file.slots.reduce((t, s) => t + costFor(s.boosts.length), 0);

  const coverage = useMemo(() => {
    const attrs = {};
    const roles = {};
    members.filter(Boolean).forEach((c) => {
      attrs[c.attribute] = (attrs[c.attribute] ?? 0) + 1;
      roles[c.role.function] = (roles[c.role.function] ?? 0) + 1;
    });
    return { attrs, roles };
  }, [file]);

  return (
    <div className="teamfiles">
      <div className="filetabs" role="tablist" aria-label="Team files">
        {files.map((f, i) => (
          <button key={f.id} role="tab" aria-selected={i === active} className="filetab" onClick={() => setActive(i)}>
            File {NUM[i] ?? i + 1}
          </button>
        ))}
        <button className="filetab filetab--new" onClick={() => (setFiles((fs) => [...fs, newFile(fs.length)]), setActive(files.length))}>
          + New file
        </button>
      </div>

      <div className="teamfiles__grid">
        <section aria-label="Team" className="teamfiles__main">
          <div className="filehead">
            <input className="filehead__name" value={file.name} maxLength={NAME_MAX} aria-label="Team name" onChange={(e) => update((f) => ((f.name = e.target.value), f))} />
            <input
              className="filehead__note"
              value={file.note}
              maxLength={NOTE_MAX}
              placeholder="What is this team for? A boss, a mode, a Resonance plan."
              aria-label="Team note"
              onChange={(e) => update((f) => ((f.note = e.target.value), f))}
            />
            <div className="filehead__actions">
              <button
                className="btn"
                disabled={!members.some(Boolean)}
                title="Pick Motives, gear and Catalysts for the characters in this file"
                onClick={() =>
                  update((f) => {
                    const ms = f.slots.map((sl) => (sl.char ? CHARACTER_BY_ID[sl.char] : null));
                    const boosts = autoBoosts(ms, f.onField);
                    f.slots = f.slots.map((sl, k) => (ms[k] ? { ...sl, ...autoGear(ms[k]), boosts: boosts[k] } : sl));
                    return f;
                  })
                }
              >
                Auto-pick gear
              </button>
              <button className="btn btn--export" disabled={!members.some(Boolean)} onClick={() => setExporting(true)}>
                Export image
              </button>
              <button
                className="btn btn--ghost"
                onClick={() => {
                  if (files.length === 1) return setFiles([newFile(0)]);
                  if (!window.confirm(`Delete ${file.name}?`)) return;
                  setFiles((fs) => fs.filter((_, i) => i !== active));
                  setActive(0);
                }}
              >
                {files.length === 1 ? 'Clear' : 'Delete file'}
              </button>
            </div>
          </div>

          <div className="slots">
            {file.slots.map((s, i) => {
              const c = members[i];
              const mot = MOTIVE_BY_ID[s.motive];
              const ok = !mot || !c || mot.identity === c.identity;
              return (
                <article key={i} className={`slot ${file.onField === i ? 'slot--on' : ''} ${c?.isDetective ? 'slot--det' : ''}`}>
                  <div className="dossier__head slot__head">
                    <span>Subject {NUM[i]}</span>
                    <span>{c ? (file.onField === i ? 'On field' : 'Standby') : 'Vacant'}</span>
                  </div>
                  {c ? (
                    <button className="slot__pic" onClick={() => setPicking(i)} aria-label={`Change ${c.name}`}>
                      <Portrait c={c}>
                        <span className="portrait__num">{NUM[i]}</span>
                        {file.onField === i && <span className="portrait__stamp">On field</span>}
                      </Portrait>
                    </button>
                  ) : (
                    <button className="slot__empty" onClick={() => setPicking(i)}>
                      <span>+</span>Add character
                    </button>
                  )}
                  {c && (
                    <div className="slot__body">
                      <span className={`stamp stamp--ghost ${stampFor(c).cls}`} aria-hidden="true">
                        {stampFor(c).text}
                      </span>
                      <div className="slot__title">
                        <h3>
                          <a href={`#/character-files/${c.id}`}>{c.name}</a>
                        </h3>
                        <Stars n={c.rarity} />
                      </div>
                      <TagIcons c={c} size={20} />
                      <p className="slot__role">
                        {c.role.label} · {c.identity}
                      </p>
                      <label className="field">
                        <span>Motive</span>
                        <select value={s.motive} onChange={(e) => setSlot(i, { motive: e.target.value })}>
                          <option value="">None</option>
                          <optgroup label={`${c.identity} (skill works)`}>
                            {MOTIVES.filter((m) => m.identity === c.identity).map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name} {m.rarity ? `★${m.rarity}` : ''}
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Other Identities (stats only)">
                            {MOTIVES.filter((m) => m.identity !== c.identity).map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name} ({m.identity})
                              </option>
                            ))}
                          </optgroup>
                        </select>
                        {!ok && <em className="warn">Skill inactive: Motive is {mot.identity}, {c.name} is {c.identity}.</em>}
                      </label>
                      <label className="field">
                        <span>Gear Set</span>
                        <select value={s.impl} onChange={(e) => setSlot(i, { impl: e.target.value })}>
                          <option value="">None</option>
                          {IMPLEMENTS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        <span>Bonus Gear</span>
                        <select value={s.epi} onChange={(e) => setSlot(i, { epi: e.target.value })}>
                          <option value="">None</option>
                          {EPIPHANIES.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <div className="endings field" role="group" aria-label="Epiphany substats">
                        <span>Epiphany substats</span>
                        {Array.from({ length: ADDENDUM_SLOTS }, (_, k) => {
                          const list = s.addenda ?? [];
                          const a = list[k];
                          const line = a ? ADDENDUM_BY_ID[a.id] : null;
                          const taken = list.filter((x, j) => j !== k).map((x) => x.id);
                          const setLine = (patch) => {
                            const next = [...list];
                            if (patch === null) next.splice(k, 1);
                            else next[k] = { ...(a ?? { up: 1 }), ...patch };
                            setSlot(i, { addenda: cleanAddenda(next) });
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
                      <div className="slot__row">
                        <label className="field field--inline">
                          <span>Psyche</span>
                          <select value={s.psyche} onChange={(e) => setSlot(i, { psyche: +e.target.value })}>
                            {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                              <option key={n} value={n}>
                                P{n}
                              </option>
                            ))}
                          </select>
                        </label>
                        <button className="btn btn--small btn--auto" title={`Pick a Motive and gear for ${c.name}`} onClick={() => setSlot(i, autoGear(c))}>
                          Auto
                        </button>
                        <button
                          className="btn btn--small"
                          aria-pressed={file.onField === i}
                          onClick={() => update((f) => ((f.onField = i), f))}
                        >
                          {file.onField === i ? 'On field' : 'Set on field'}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <p className="muted small autonote">
            Auto picks use the gear community build guides recommend for each character (Motives always match the Identity, so their skill
            works). Catalysts are still picked from tags.
          </p>
        </section>

        <aside className="teamfiles__side">
          <SynergyPanel result={teamSynergy(members, file.onField)} />
          <SharePanel file={file} />
          <section className="panel">
            <h2>
              Catalysts <small>Team boosts</small>
            </h2>
            <button
              className="btn btn--small btn--auto boosts__auto"
              disabled={!members.some(Boolean)}
              onClick={() =>
                update((f) => {
                  const ms = f.slots.map((sl) => (sl.char ? CHARACTER_BY_ID[sl.char] : null));
                  const b = autoBoosts(ms, f.onField);
                  f.slots = f.slots.map((sl, k) => ({ ...sl, boosts: b[k] }));
                  return f;
                })
              }
            >
              Auto-pick Catalysts
            </button>
            <div className="meter" aria-label={`Reactor Power ${power} of ${REACTOR.teamPowerMax}`}>
              <span style={{ width: `${Math.min(100, (power / REACTOR.teamPowerMax) * 100)}%` }} />
            </div>
            <p className={`muted ${power > REACTOR.teamPowerMax ? 'warn' : ''}`}>
              {power} of {REACTOR.teamPowerMax} Reactor Power. Up to {REACTOR.maxCatalystsPerCharacter} per character, each once per team; slots cost 1, 2 and 4.
            </p>
            {file.slots.map((s, i) =>
              members[i] ? (
                <div key={i} className="boostrow">
                  <p>
                    {members[i].name} <span className="muted">· {costFor(s.boosts.length)} power</span>
                  </p>
                  <div className="chips">
                    {s.boosts.map((b) => (
                      <button key={b} className="chip" onClick={() => setSlot(i, { boosts: s.boosts.filter((x) => x !== b) })} title="Remove">
                        {CATALYST_BY_ID[b]?.name} ×
                      </button>
                    ))}
                    {s.boosts.length < REACTOR.maxCatalystsPerCharacter && (
                      <select
                        className="chip chip--add"
                        value=""
                        aria-label={`Add a Catalyst on ${members[i].name}`}
                        onChange={(e) => e.target.value && setSlot(i, { boosts: [...s.boosts, e.target.value] })}
                      >
                        <option value="">+ Add</option>
                        {CATALYSTS.filter((c) => !usedBoosts.includes(c.id)).map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.type})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              ) : null,
            )}
          </section>

          <section className="panel">
            <h2>Attribute coverage</h2>
            <div className="chips">
              {Object.keys(coverage.attrs).length === 0 && <p className="muted">Add characters to see coverage.</p>}
              {Object.entries(coverage.attrs).map(([a, n]) => (
                <span key={a} className="chip" style={{ borderColor: attrColor(a), color: attrColor(a) }}>
                  {a} ×{n}
                </span>
              ))}
            </div>
          </section>

          <section className="panel">
            <h2>Role balance</h2>
            <ul className="balance">
              {['Striker', 'Breaker', 'Support', 'Healer'].map((r) => (
                <li key={r}>
                  <span>{r}</span>
                  <span className={coverage.roles[r] ? 'gold' : 'muted'}>{coverage.roles[r] ? `×${coverage.roles[r]}` : 'open'}</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <PresetsPanel />

      {exporting && (
        <Suspense fallback={null}>
          <ExportDialog file={file} fileNo={NUM[Math.min(active, files.length - 1)] ?? String(active + 1)} onClose={() => setExporting(false)} />
        </Suspense>
      )}
      {picking != null && (
        <CharacterPicker
          taken={file.slots.map((s) => s.char).filter(Boolean)}
          current={file.slots[picking].char}
          onPick={(id) => {
            setSlot(picking, id ? { ...emptySlot(), char: id } : emptySlot());
            setPicking(null);
          }}
          onClose={() => setPicking(null)}
          onOpenFile={(id) => navigate('character-files', id)}
        />
      )}
    </div>
  );
}
