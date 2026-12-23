// What's New: the countdown, what's on now, redeem codes, coming dates and what
// changed on this site, each in its own section with links to jump to it.
import { useState } from 'react';
import calendarJson from '../data/calendar.json';
import { CODES } from '../data/codes.js';
import { CHARACTER_BY_ID } from '../data/game.js';
import { SITE_UPDATES } from '../data/siteUpdates.js';
import Shelf from './Shelf.jsx';
import Countdown from './Countdown.jsx';
import { Portrait } from './Tags.jsx';

const CAL = calendarJson.calendar;
// The calendar gives start dates only; banners usually open at the server's
// daily reset (04:00 UTC+8), so times are marked as expected.
const at = (date) => `${date}T04:00:00+08:00`;
const started = (x) => new Date(at(x.start)).getTime() <= Date.now();
const day = (d, year) =>
  new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', ...(year && { year: 'numeric' }) });

const SECTIONS = [
  ['on-now', 'On now'],
  ['codes', 'Redeem codes'],
  ['coming', 'Coming up'],
  ['updates', 'Site updates'],
];
const EVENT_GROUPS = [
  ['Limited-time events', ['Limited-Time Event']],
  ['Story', ['Story Quest']],
  ['Always open', ['Permanent Event', 'Permanent Gameplay']],
];
const CHANGE_GROUPS = [
  ['added', 'New'],
  ['improved', 'Improved'],
  ['fixed', 'Fixed'],
];

function Banner({ b }) {
  const c = CHARACTER_BY_ID[b.featured];
  return (
    <div className="tl__banner">
      {c && <Portrait c={c} />}
      <div>
        <strong>{b.name}</strong>
        <span className="muted small">
          {CAL.bannerTypes[b.type] ?? b.type}
          {c && ` · ${c.name}`}
        </span>
      </div>
    </div>
  );
}

// Everything the calendar has opened since this version began. Limited banners
// replace each other, so only the newest start date counts.
function OnNow() {
  const version = CAL.versions.filter(started).at(-1);
  const limited = CAL.banners.filter((b) => !b.permanent && started(b));
  const latest = limited.map((b) => b.start).sort().at(-1);
  const events = CAL.events.filter((e) => started(e) && e.start >= (version?.start ?? ''));
  return (
    <section className="box" id="news-on-now" tabIndex={-1}>
      <h2 className="rule">
        On now {version && <small>Version {version.version}: {version.name}</small>}
      </h2>
      <div className="tl__banners">
        {limited.filter((b) => b.start === latest).map((b) => (
          <Banner key={b.name} b={b} />
        ))}
      </div>
      <div className="onnow">
        {EVENT_GROUPS.map(([title, types]) => {
          const list = events.filter((e) => types.includes(e.type));
          return (
            list.length > 0 && (
              <div key={title}>
                <h3 className="news__sub">{title}</h3>
                <ul className="simple">
                  {list.map((e) => (
                    <li key={e.name}>
                      {e.name}
                      {e.note && <span className="muted small"> · {e.note}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )
          );
        })}
      </div>
      <p className="muted small">
        Banners with no end: {CAL.banners.filter((b) => b.permanent).map((b) => `${b.name} (${(CAL.bannerTypes[b.type] ?? b.type).toLowerCase()})`).join(', ')}. The official
        calendar gives start dates only, so check in game when a limited event ends.
      </p>
    </section>
  );
}

function Code({ c }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.code);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch {
      /* clipboard blocked: the code can still be selected */
    }
  };
  return (
    <li className="code gcard">
      <code>{c.code}</code>
      <button type="button" className="btn btn--small" onClick={copy} aria-label={`Copy ${c.code}`}>
        {done ? 'Copied' : 'Copy'}
      </button>
      <span className="code__text">{c.rewards}</span>
      <span className="code__text muted small">
        Since {day(c.since)} · no end date announced{c.note && `. ${c.note}`}
      </span>
    </li>
  );
}

function Codes() {
  return (
    <section className="box" id="news-codes" tabIndex={-1}>
      <h2 className="rule">
        Redeem codes <small>checked {day(CODES.checked)}</small>
      </h2>
      <p className="muted small">In game: Settings › Account › Redemption Code. Each works once per character; rewards arrive by Mail, so claim them within 30 days.</p>
      <ul className="codes">
        {CODES.list.map((c) => (
          <Code key={c.code} c={c} />
        ))}
      </ul>
      <p className="muted small">Ended: {CODES.ended.map((c) => `${c.code} (${c.when})`).join(', ')}</p>
    </section>
  );
}

function ComingUp() {
  const coming = [...CAL.banners, ...CAL.events].filter((x) => !x.permanent && !started(x));
  const dates = [...new Set(coming.map((x) => x.start))].sort();
  return (
    <div id="news-coming" tabIndex={-1}>
      <Shelf
        id="calendar"
        title="Coming up"
        note="official version calendar · start dates"
        items={dates}
        width={300}
        className="calendar"
        render={(d) => {
          const banners = CAL.banners.filter((b) => b.start === d && !b.permanent);
          const events = CAL.events.filter((e) => e.start === d);
          const version = CAL.versions.find((v) => v.start === d);
          return (
            <article key={d} className="tl gcard">
              <p className="tl__date">
                {day(d, true)}
                {version && <span className="gold"> · Version {version.version}: {version.name}</span>}
              </p>
              {banners.length > 0 && (
                <div className="tl__banners">
                  {banners.map((b) => (
                    <Banner key={b.name} b={b} />
                  ))}
                </div>
              )}
              {events.length > 0 && (
                <ul className="simple">
                  {events.map((e) => (
                    <li key={e.name}>
                      <strong>{e.name}</strong> <span className="muted">· {e.type}</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          );
        }}
      />
    </div>
  );
}

function SiteUpdates() {
  return (
    <section className="box" id="news-updates" tabIndex={-1}>
      <h2 className="rule">Site updates</h2>
      {SITE_UPDATES.map((u, n) => {
        const total = CHANGE_GROUPS.reduce((t, [k]) => t + (u[k]?.length ?? 0), 0);
        return (
          <details key={u.date} className="update" open={n === 0}>
            <summary className="tl__date">
              {day(u.date, true)} <span className="muted small">{total} {total === 1 ? 'change' : 'changes'}</span>
            </summary>
            {CHANGE_GROUPS.filter(([k]) => u[k]).map(([k, label]) => (
              <div key={k} className="update__group">
                <h3 className="news__sub">{label}</h3>
                <ul className="simple">
                  {u[k].map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </details>
        );
      })}
    </section>
  );
}

export default function NewsPage() {
  const milestones = [
    ...CAL.versions.map((v) => ({ label: `Version ${v.version}: ${v.name}`, at: at(v.start), expected: true })),
    ...CAL.banners
      .filter((b) => b.featured && b.type === 'Limited-Time Repertoire')
      .map((b) => ({ label: `${CHARACTER_BY_ID[b.featured]?.name ?? b.featured} banner`, detail: b.name, at: at(b.start), expected: true })),
  ];
  // Buttons, not links: the address after # already picks the page.
  const jump = (id) => {
    const el = document.getElementById(`news-${id}`);
    el?.scrollIntoView({ block: 'start' });
    el?.focus({ preventScroll: true });
  };
  return (
    <div className="news">
      <div className="chips news__jump" role="group" aria-label="Jump to">
        {SECTIONS.map(([id, label]) => (
          <button key={id} type="button" className="chip" onClick={() => jump(id)}>
            {label}
          </button>
        ))}
      </div>
      <Countdown milestones={milestones} />
      <OnNow />
      <Codes />
      <ComingUp />
      <SiteUpdates />
    </div>
  );
}
