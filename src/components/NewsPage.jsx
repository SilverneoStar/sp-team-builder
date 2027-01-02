// What's New: the countdown, what's on now, redeem codes, coming dates and what
// changed on this site, one file tab each.
import { useState } from 'react';
import calendarJson from '../data/calendar.json';
import { CODES } from '../data/codes.js';
import { CHARACTER_BY_ID } from '../data/game.js';
import { SITE_UPDATES } from '../data/siteUpdates.js';
import FileTabs from './FileTabs.jsx';
import Countdown from './Countdown.jsx';
import { Portrait } from './Tags.jsx';

const CAL = calendarJson.calendar;
// The calendar gives start dates only; banners usually open at the server's
// daily reset (04:00 UTC+8), so times are marked as expected.
const at = (date) => `${date}T04:00:00+08:00`;
const started = (x) => new Date(at(x.start)).getTime() <= Date.now();
const ended = (x) => x.end && new Date(at(x.end)).getTime() <= Date.now();
const day = (d, year) =>
  new Date(`${d}T12:00:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    ...(year && { year: 'numeric' }),
  });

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

const daysTo = (d) => {
  const n = Math.ceil((new Date(at(d)) - Date.now()) / 864e5);
  return n <= 1 ? 'within a day' : `in ${n} days`;
};

// An event with an official notice: picture, dates, rewards and what ends early.
function EventCard({ e }) {
  const on = started(e);
  return (
    <article className="event">
      <img src={`${import.meta.env.BASE_URL}${e.picture}`} alt="" width="1200" height="675" loading="lazy" />
      <div className="event__text">
        <h3>{e.name}</h3>
        <p className="event__when">
          <strong>
            {day(e.start)} to {day(e.end)}
          </strong>{' '}
          <span className="muted small">
            {on ? `ends ${daysTo(e.end)}` : `starts ${daysTo(e.start)}`} · changes at 04:00 server time
          </span>
        </p>
        <p>{e.summary}</p>
        <dl className="facts">
          <div>
            <dt>Rewards</dt>
            <dd>{e.rewards.join(', ')}</dd>
          </div>
          <div>
            <dt>You need</dt>
            <dd>{e.needs}</dd>
          </div>
          {e.parts.map((p) => (
            <div key={p.until}>
              <dt>{p.from ? `From ${day(p.from)}` : `Until ${day(p.until)}`}</dt>
              <dd>{p.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}

// Everything the calendar has opened since this version began. Limited banners
// replace each other, so only the newest start date counts.
function OnNow() {
  const version = CAL.versions.filter(started).at(-1);
  const limited = CAL.banners.filter((b) => !b.permanent && started(b));
  const latest = limited
    .map((b) => b.start)
    .sort()
    .at(-1);
  const events = CAL.events.filter((e) => started(e) && !ended(e) && e.start >= (version?.start ?? ''));
  const cards = events.filter((e) => e.picture);
  return (
    <section className="box">
      <h2 className="rule">
        On now{' '}
        {version && (
          <small>
            Version {version.version}: {version.name}
          </small>
        )}
      </h2>
      <div className="tl__banners">
        {limited
          .filter((b) => b.start === latest)
          .map((b) => (
            <Banner key={b.name} b={b} />
          ))}
      </div>
      {cards.map((e) => (
        <EventCard key={e.name} e={e} />
      ))}
      <div className="onnow">
        {EVENT_GROUPS.map(([title, types]) => {
          const list = events.filter((e) => types.includes(e.type) && !e.picture);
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
        Banners with no end:{' '}
        {CAL.banners
          .filter((b) => b.permanent)
          .map((b) => `${b.name} (${(CAL.bannerTypes[b.type] ?? b.type).toLowerCase()})`)
          .join(', ')}
        . The official calendar gives start dates only, so check in game when the other events end.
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
      <span className="code__text muted small">Since {day(c.since)} · no end date announced</span>
    </li>
  );
}

function Codes() {
  return (
    <section className="box">
      <h2 className="rule">
        Redeem codes <small>checked {day(CODES.checked)}</small>
      </h2>
      <p className="muted small">
        In game: Settings › Account › Redemption Code. Each works once per character; rewards arrive by Mail, so claim
        them within 30 days.
      </p>
      <ul className="codes">
        {CODES.list.map((c) => (
          <Code key={c.code} c={c} />
        ))}
      </ul>
      <p className="muted small">
        Ended: {CODES.ended.map((c) => (c.when ? `${c.code} (${c.when})` : c.code)).join(', ')}
      </p>
    </section>
  );
}

// One row per date, under the version it belongs to.
function ComingUp() {
  const coming = [...CAL.banners, ...CAL.events].filter((x) => !x.permanent && !started(x));
  const dates = [...new Set(coming.map((x) => x.start))].sort();
  const groups = CAL.versions
    .map((v, i) => ({
      v,
      dates: dates.filter((d) => d >= v.start && (!CAL.versions[i + 1] || d < CAL.versions[i + 1].start)),
    }))
    .filter((g) => g.dates.length);
  return (
    <section className="box">
      <h2 className="rule">
        Coming up <small>official version calendar</small>
      </h2>
      {!groups.length && <p>Nothing announced yet.</p>}
      {groups.map(({ v, dates: list }) => (
        <div key={v.version} className="soon">
          <h3 className="news__sub">
            Version {v.version}: {v.name}
          </h3>
          <ol className="soon__list">
            {list.map((d) => {
              const banners = CAL.banners.filter((b) => b.start === d && !b.permanent);
              const events = CAL.events.filter((e) => e.start === d);
              return (
                <li key={d} className="soon__row">
                  <p className="soon__date">
                    <time dateTime={d}>{day(d)}</time>
                    <span className="muted small">{daysTo(d)}</span>
                  </p>
                  <div className="soon__what">
                    {banners.length > 0 && (
                      <div className="tl__banners">
                        {banners.map((b) => (
                          <Banner key={b.name} b={b} />
                        ))}
                      </div>
                    )}
                    {events
                      .filter((e) => e.picture)
                      .map((e) => (
                        <EventCard key={e.name} e={e} />
                      ))}
                    {events
                      .filter((e) => !e.picture)
                      .map((e) => (
                        <p key={e.name}>
                          <strong>{e.name}</strong> <span className="muted small">{e.type}</span>
                        </p>
                      ))}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      ))}
      <p className="muted small">Most of these have a start date only, and dates can still change.</p>
    </section>
  );
}

function SiteUpdates() {
  return (
    <section className="box">
      <h2 className="rule">Site updates</h2>
      {SITE_UPDATES.map((u, n) => {
        const total = CHANGE_GROUPS.reduce((t, [k]) => t + (u[k]?.length ?? 0), 0);
        return (
          <details key={u.date} name="updates" className="update" open={n === 0}>
            <summary className="tl__date">
              {day(u.date, true)}{' '}
              <span className="muted small">
                {total} {total === 1 ? 'change' : 'changes'}
              </span>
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

export default function NewsPage({ id }) {
  const milestones = [
    ...CAL.versions.map((v) => ({ label: `Version ${v.version}: ${v.name}`, at: at(v.start), expected: true })),
    ...CAL.banners
      .filter((b) => b.featured && b.type === 'Limited-Time Repertoire')
      .map((b) => ({
        label: `${CHARACTER_BY_ID[b.featured]?.name ?? b.featured} banner`,
        detail: b.name,
        at: at(b.start),
        expected: true,
      })),
  ];
  return (
    <div className="news">
      <Countdown milestones={milestones} />
      <FileTabs
        view="news"
        label="What’s New sections"
        active={id}
        tabs={[
          { id: 'on-now', label: 'On now', body: <OnNow /> },
          { id: 'codes', label: 'Codes', count: CODES.list.length, body: <Codes /> },
          { id: 'coming', label: 'Coming up', body: <ComingUp /> },
          { id: 'updates', label: 'Updates', body: <SiteUpdates /> },
        ]}
      />
    </div>
  );
}
