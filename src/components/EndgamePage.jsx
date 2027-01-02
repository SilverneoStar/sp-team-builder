// Endgame: the repeatable modes, when they reset, how to unlock them, what
// they pay, and which of your Team Files you take into each.
import { useState } from 'react';
import { ACTIVITIES, CHARACTER_BY_ID } from '../data/game.js';
import calendarJson from '../data/calendar.json';
import { load, save } from '../lib/storage.js';
import { Portrait } from './Tags.jsx';

// Combat modes you bring a team into; the rest of otherModes are city and story activities.
const COMBAT = ["Hilbert's Hotel", 'Case Review', 'Thought Experiment'];
const MODES = (ACTIVITIES.otherModes ?? [])
  .filter((m) => COMBAT.includes(m.name))
  .sort((a, b) => COMBAT.indexOf(a.name) - COMBAT.indexOf(b.name));
const BRAINSTORM = calendarJson.calendar.events.filter((e) => /^Brainstorm|Möbius/.test(e.name));

function nextWeekly(now = new Date()) {
  // Monday 04:00 UTC+8 = Sunday 20:00 UTC.
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 20));
  d.setUTCDate(d.getUTCDate() + ((0 - d.getUTCDay() + 7) % 7));
  if (d <= now) d.setUTCDate(d.getUTCDate() + 7);
  return d;
}
const left = (d) => {
  const ms = d - Date.now();
  const days = Math.floor(ms / 864e5);
  const h = Math.floor((ms % 864e5) / 36e5);
  return `${days ? `${days}d ` : ''}${h}h`;
};

export default function EndgamePage() {
  const files = load('files', []);
  const [assigned, setAssigned] = useState(() => load('endgameTeams', {}));
  const assign = (mode, id) => {
    const next = { ...assigned, [mode]: id };
    setAssigned(next);
    save('endgameTeams', next);
  };
  const reset = nextWeekly();
  return (
    <div className="endgame">
      <p className="note">
        Weekly modes reset <b className="gold">Monday 04:00 server time (UTC+8)</b>, next in {left(reset)} (
        {reset.toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })} your time). Full
        countdowns are on <a href="#/reset-clock">Reset Clock</a>.
      </p>
      <div className="modes">
        {MODES.map((m) => {
          const file = files.find((f) => f.id === assigned[m.name]);
          return (
            <article key={m.name} className="mode">
              <header className="mode__head">
                <h2>{m.name}</h2>
                <span className="chip">{m.reset}</span>
              </header>
              <p>{m.summary}</p>
              <dl className="facts">
                {m.unlock && (
                  <div>
                    <dt>Unlock</dt>
                    <dd>{m.unlock}</dd>
                  </div>
                )}
                {m.access && (
                  <div>
                    <dt>Where</dt>
                    <dd>{m.access}</dd>
                  </div>
                )}
                {m.weeklyGoal && (
                  <div>
                    <dt>Weekly goal</dt>
                    <dd>
                      {m.weeklyGoal.target.toLocaleString()} {m.weeklyGoal.currency}: {m.weeklyGoal.rewards.join(', ')}
                    </dd>
                  </div>
                )}
                {m.rewardClaims && (
                  <div>
                    <dt>Rewards</dt>
                    <dd>
                      {m.rewardClaims.perWeek} claims a week, {m.rewardClaims.vitalityEach} Vitality each
                    </dd>
                  </div>
                )}
              </dl>
              <div className="mode__team">
                <label className="field">
                  <span>My team for {m.name}</span>
                  <select value={assigned[m.name] ?? ''} onChange={(e) => assign(m.name, e.target.value)}>
                    <option value="">None</option>
                    {files.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </label>
                {file && (
                  <div className="mode__faces">
                    {file.slots
                      .filter((s) => s.char)
                      .map((s) => (
                        <Portrait key={s.char} c={CHARACTER_BY_ID[s.char]} />
                      ))}
                    <a className="btn btn--small" href="#/team-files">
                      Edit in Team Files
                    </a>
                  </div>
                )}
                {!files.some((f) => f.slots.some((s) => s.char)) && (
                  <p className="muted small">Save a team on Team Files first.</p>
                )}
              </div>
            </article>
          );
        })}
        {BRAINSTORM.length > 0 && (
          <article className="mode">
            <header className="mode__head">
              <h2>Brainstorm and Möbius Strip</h2>
              <span className="chip">Phases</span>
            </header>
            <p>Permanent modes on the version calendar, opening in phases:</p>
            <ul className="simple">
              {BRAINSTORM.map((e) => (
                <li key={e.name}>
                  <strong>{e.name}</strong> <span className="muted">· from {e.start}</span>
                </li>
              ))}
            </ul>
            <p className="muted small">Floor and boss details will be added once guides cover them.</p>
          </article>
        )}
      </div>
    </div>
  );
}
