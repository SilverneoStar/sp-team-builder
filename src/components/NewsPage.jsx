// What's New: a live countdown to the next banner or version, the official
// version calendar as a timeline, and what changed on this site.
import calendarJson from '../data/calendar.json';
import { CHARACTER_BY_ID } from '../data/game.js';
import Shelf from './Shelf.jsx';
import Countdown from './Countdown.jsx';
import { Portrait } from './Tags.jsx';

const CAL = calendarJson.calendar;
// The calendar gives start dates only; banners usually open at the server's
// daily reset (04:00 UTC+8), so times are marked as expected.
const at = (date) => `${date}T04:00:00+08:00`;

export const SITE_UPDATES = [
  { date: '2026-12-23', items: ['The Detective’s Psyche comes from the main story, not copies: their pages now say where to get each Trait.', 'Pull calculator and simulator fixed: the rate now rises from pull 66, as Silver Studio confirmed on 19 December, so your real chances are better than it showed before.', 'Pull and build advice now counts Psyche levels: what your next copy really does, who you own that can use it, and when another character already brings the same buff.', 'Export card on every character page: Build, Farming, Skills, Teams and your own saved build, as images to share.', 'New Farming tab: every material a character needs from Lv. 1 to fully built, and where to get it.', 'My build now keeps your Epiphany substats.', 'Character and Motive pictures keep the original faces and brushwork better after sharpening.'] },
  { date: '2026-12-22', items: ['Sharper character and Motive pictures at every screen size.', 'Long lists are carousels now, with a Show all button, and every section has its own panel.', 'New export layouts: Build sheet, a detective cork board with each member’s stats and gear on a pinned sheet, and Clipboards, the same details on clipboards over navy. Motives show as stamps. Pick either under Export image.', 'Pick up to four Epiphany substats per character in Team Files, with their exact values; they show on the exported cards and travel with team codes.', 'Gear now goes by its in-game names: Motives (weapons), Implements (gear sets), Epiphanies (bonus gear) and Catalysts (team boosts).', 'The Epiphany checker now knows all 22 substats.', 'Argent Strand night sky behind the site, in dark and light themes.', 'Card art for 61 of the 71 Motives. 35 also show their Enigma Resolution art when the level is set to Enigma Resolved, and Lucidity follows your Detective pick.', 'The Burned to Cinders and The Resurrection Mysteries are listed as 4-star.'] },
  { date: '2026-12-21', items: ['Character pages split into tabs: Overview, Methods, Psyche, Stats, Gear, Teammates, Teams and My build.', 'Recommended gear for every character from community build guides.', 'Ready-made teams (13 from the game, 3 from guides) and a synergy score on Team Files.', 'Share links and codes; exported images carry a QR code you can read back in.', 'Tools: pull calculator and simulator, compare, Epiphany checker.', 'My Characters with "Worth pulling", What’s New, Endgame and a light theme.', 'Character pages open as case files.', 'Gear pages: filters and sorting by grade, level, stats and guide picks; weapon stats at any level.', 'Light theme in silver and purple.', 'Bunsen’s revealed kit and HD portrait; card art on 27 weapons.'] },
  { date: '2026-12-20', items: ['Export Team Files as case-board images.', 'Auto-pick gear and team boosts.'] },
  { date: '2026-12-19', items: ['Site opens: Team Files, Character Files, gear pages, Glossary and Reset Clock.'] },
];

function EventList({ events }) {
  if (!events.length) return null;
  return (
    <ul className="simple">
      {events.map((e) => (
        <li key={e.name}>
          <strong>{e.name}</strong> <span className="muted">· {e.type}</span>
          {e.note && <span className="muted"> · {e.note}</span>}
        </li>
      ))}
    </ul>
  );
}

export default function NewsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const milestones = [
    ...CAL.versions.map((v) => ({ label: `Version ${v.version}: ${v.name}`, at: at(v.start), expected: true })),
    ...CAL.banners
      .filter((b) => b.featured && b.type === 'Limited-Time Repertoire')
      .map((b) => ({ label: `${CHARACTER_BY_ID[b.featured]?.name ?? b.featured} banner`, detail: b.name, at: at(b.start), expected: true })),
  ];
  const dates = [...new Set([...CAL.banners, ...CAL.events].filter((x) => !x.permanent).map((x) => x.start))].sort();
  return (
    <div className="news">
      <Countdown milestones={milestones} />
      <Shelf
        id="calendar"
        title="Calendar"
        note="official version calendar · start dates"
        items={dates}
        width={300}
        start={Math.max(0, dates.filter((d) => d <= today).length - 1)}
        className="calendar"
        render={(d) => {
          const banners = CAL.banners.filter((b) => b.start === d && !b.permanent);
          const events = CAL.events.filter((e) => e.start === d);
          const version = CAL.versions.find((v) => v.start === d);
          return (
            <article key={d} className={`tl gcard ${d <= today ? 'tl--past' : ''}`}>
              <p className="tl__date">
                {new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                {version && <span className="gold"> · Version {version.version}: {version.name}</span>}
              </p>
              {banners.length > 0 && (
                <div className="tl__banners">
                  {banners.map((b) => (
                    <div key={b.name} className="tl__banner">
                      {CHARACTER_BY_ID[b.featured] && <Portrait c={CHARACTER_BY_ID[b.featured]} />}
                      <div>
                        <strong>{b.name}</strong>
                        <span className="muted small">
                          {CAL.bannerTypes[b.type] ?? b.type} · {CHARACTER_BY_ID[b.featured]?.name}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <EventList events={events.slice(0, 4)} />
              {events.length > 4 && (
                <details>
                  <summary className="small gold">{events.length - 4} more</summary>
                  <EventList events={events.slice(4)} />
                </details>
              )}
            </article>
          );
        }}
      />
      <p className="note">Always on: {CAL.banners.filter((b) => b.permanent).map((b) => `${b.name} (${CAL.bannerTypes[b.type] ?? b.type})`).join(', ')}.</p>

      <section className="box">
      <h2 className="rule">Site updates</h2>
      {SITE_UPDATES.map((u, n) => (
        <details key={u.date} className="update" open={n === 0}>
          <summary className="tl__date">
            {new Date(`${u.date}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}{' '}
            <span className="muted small">{u.items.length} {u.items.length === 1 ? 'change' : 'changes'}</span>
          </summary>
          <ul className="checks">
            {u.items.map((t, i) => (
              <li key={i} className="check check--ok">
                {t}
              </li>
            ))}
          </ul>
        </details>
      ))}
      </section>
    </div>
  );
}
