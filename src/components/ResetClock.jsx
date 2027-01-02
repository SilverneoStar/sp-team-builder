// Reset Clock: daily and weekly reset countdowns shown on the reader's own
// clock, a server picker, the weekly checklist (saved on this device and
// cleared at each weekly reset) and how to unlock and reach each activity.
import { useEffect, useMemo, useState } from 'react';
import FileTabs from './FileTabs.jsx';
import { ACTIVITIES } from '../data/game.js';
import { load, save } from '../lib/storage.js';

// Guides report UTC+8 server time. Each server keeps its own offset so it can
// be corrected here once the Americas and Europe clocks are confirmed.
const SERVERS = [
  { id: 'auto', name: 'Auto', offset: 8, sub: 'UTC+8, shown in your time' },
  { id: 'asia', name: 'Asia', offset: 8, sub: 'UTC+8' },
  { id: 'hkmotw', name: 'HK, MO, TW', offset: 8, sub: 'UTC+8' },
  { id: 'americas', name: 'Americas', offset: 8, sub: 'UTC+8 until confirmed' },
  { id: 'europe', name: 'Europe', offset: 8, sub: 'UTC+8 until confirmed' },
];
const RESET_HOUR = 4; // 04:00 server time
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const pad = (n) => String(n).padStart(2, '0');

function nextReset(now, offsetH, weekly) {
  const off = offsetH * 3600e3;
  const s = new Date(now + off);
  const d = new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate(), RESET_HOUR));
  if (weekly) d.setUTCDate(d.getUTCDate() + ((1 - d.getUTCDay() + 7) % 7));
  if (d.getTime() <= s.getTime()) d.setUTCDate(d.getUTCDate() + (weekly ? 7 : 1));
  return d.getTime() - off;
}
function countdown(ms) {
  let s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  return `${d ? `${d}d ` : ''}${pad(h)}:${pad(m)}:${pad(s - m * 60)}`;
}

const modes = ACTIVITIES.otherModes ?? [];
const mode = (name) => modes.find((m) => m.name === name) ?? {};
const TASKS = [
  { id: 'case', name: 'Case Review', detail: 'Claim all 3 weekly boss rewards, 60 Vitality each.' },
  {
    id: 'hotel',
    name: "Hilbert's Hotel",
    detail:
      'Reach 3,000 Weekly Merits: 50 Reactor Crystals, 1 Deduction Shot, 60,000 to 120,000 Ounces and materials. No Vitality needed.',
  },
  {
    id: 'warrant',
    name: "Truthfinder's Warrant",
    detail: 'Finish the Weekly Records: 8 tasks worth 7,200 Journal EXP (weekly cap 12,000).',
  },
].map((t) => ({ ...t, unlock: mode(t.name).unlock, route: mode(t.name).access }));

export default function ResetClock({ id }) {
  const [server, setServer] = useState(() => load('server', 'auto'));
  const [now, setNow] = useState(Date.now());
  const sv = SERVERS.find((s) => s.id === server) ?? SERVERS[0];
  const daily = nextReset(now, sv.offset, false);
  const weekly = nextReset(now, sv.offset, true);
  // Ticks belong to the week that ends at `weekly`; a new week starts clean.
  const [done, setDone] = useState(() => load('weekly', {}));
  const week = String(weekly);
  const ticks = done.week === week ? done.ticks : {};

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => save('server', server), [server]);
  useEffect(() => save('weekly', { week, ticks }), [week, ticks]);

  const tz = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      return 'Local time';
    }
  }, []);
  const localFmt = (t) =>
    new Date(t).toLocaleString(undefined, { weekday: 'long', hour: '2-digit', minute: '2-digit' });
  const serverFmt = (t) => {
    const d = new Date(t + sv.offset * 3600e3);
    return `${DAYS[d.getUTCDay()]} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} (UTC+${sv.offset})`;
  };

  const servers = (
    <section aria-label="Server" className="box">
      <h2 className="rule">Server</h2>
      <div className="servers" role="group">
        {SERVERS.map((s) => (
          <button
            key={s.id}
            aria-pressed={s.id === sv.id}
            className={`server ${s.id === sv.id ? 'server--on' : ''}`}
            onClick={() => setServer(s.id)}
          >
            <strong>{s.name}</strong>
            <span>{s.sub}</span>
          </button>
        ))}
      </div>
      <p className="muted small">
        {sv.id === 'auto'
          ? 'Auto uses the UTC+8 server clock that guides report, shown in your device time.'
          : `${sv.name}: guides report UTC+8 server time. If your in-game clock differs, let us know.`}
      </p>
    </section>
  );
  const checklist = (
    <section className="box">
      <div className="reset__head">
        <h2>Before the weekly reset</h2>
        <span className="muted small">
          {TASKS.filter((t) => ticks[t.id]).length} of {TASKS.length} done
        </span>
      </div>
      {TASKS.map((t) => (
        <div key={t.id} className="task">
          <label className="task__check">
            <input
              type="checkbox"
              checked={!!ticks[t.id]}
              onChange={() => setDone({ week, ticks: { ...ticks, [t.id]: !ticks[t.id] } })}
            />
            <span className={ticks[t.id] ? 'muted' : ''}>
              <strong>{t.name}</strong>
              <span className="small">{t.detail}</span>
            </span>
          </label>
          {t.unlock && (
            <p className="small">
              <span className="label">Unlock</span> {t.unlock}
            </p>
          )}
          {t.route && (
            <p className="small">
              <span className="label">Go</span> <span className="mono">{t.route}</span>
            </p>
          )}
        </div>
      ))}
      <p className="muted small">Ticks are kept on this device and clear at the weekly reset.</p>
    </section>
  );

  return (
    <div className="clock">
      <div className="clock__device panel">
        <p className="muted small">Your device</p>
        <p className="mono">{tz}</p>
        <p className="mono">
          {new Date(now).toLocaleString(undefined, {
            weekday: 'short',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })}
        </p>
      </div>

      <div className="resets">
        {[
          ['Daily reset', 'Every day, 04:00 server time', daily],
          ['Weekly reset', 'Monday, 04:00 server time', weekly],
        ].map(([title, rule, t]) => (
          <article key={title} className="panel reset">
            <div className="reset__head">
              <h2>{title}</h2>
              <span className="muted small">{rule}</span>
            </div>
            <p className="reset__count mono" aria-live="off">
              {countdown(t - now)}
            </p>
            <p>Your time: {localFmt(t)}</p>
            <p className="muted small">Server time: {serverFmt(t)}</p>
          </article>
        ))}
      </div>

      <FileTabs
        view="reset-clock"
        label="Reset Clock sections"
        active={id}
        tabs={[
          {
            id: 'week',
            label: 'This week',
            count: `${TASKS.filter((t) => ticks[t.id]).length}/${TASKS.length}`,
            body: checklist,
          },
          { id: 'server', label: 'Server', body: servers },
        ]}
      />
    </div>
  );
}
