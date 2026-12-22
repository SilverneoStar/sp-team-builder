// What's New: a live countdown to the next banner or version, the official
// version calendar as a timeline, and what changed on this site.
import calendarJson from '../data/calendar.json';
import { CHARACTER_BY_ID } from '../data/game.js';
import Countdown from './Countdown.jsx';
import { Portrait } from './Tags.jsx';

const CAL = calendarJson.calendar;
// The calendar gives start dates only; banners usually open at the server's
// daily reset (04:00 UTC+8), so times are marked as expected.
const at = (date) => `${date}T04:00:00+08:00`;

export const SITE_UPDATES = [
  { date: '2026-12-22', items: ['New export layouts: Build sheet, a detective cork board with each member’s stats and gear on a pinned sheet, and Clipboards, the same details on clipboards over navy. Motives show as stamps. Pick either under Export image.', 'Pick up to four Epiphany substats per character in Team Files, with their exact values; they show on the exported cards and travel with team codes.', 'Gear now goes by its in-game names: Motives (weapons), Implements (gear sets), Epiphanies (bonus gear) and Catalysts (team boosts).', 'The Epiphany checker now knows all 22 substats.', 'Argent Strand night sky behind the site, in dark and light themes.', 'Card art for The Undying Flesh, Hatching Fledgling, Lucidity, Buried Coffin, Prosperity, Bygone Saint, Mechanical Creations, Withering Violets, Burned to Cinders, Empty Armour, Toiling Bees, Curiosity, Adolescence, Conjuring, Entwined Fates, Resurrection, Festival Drinks, Mind Palace, Primordial Mother, Flashbulb, Hunting Eye, Wingbeats Among Towers, Hunted Hunter, Silent Rain, Soulless, Formalism, Remembered Figure, Rite of Awakening, Ivory Tower, Wild Ones, Clever Tricks, Scaled Sojourner and Evermore Mysteries (61 weapons now). 35 Motives also show their Enigma Resolution art when the level is set to Enigma Resolved (Lucidity’s follows your Detective). Lucidity shows Munin or Hugin, following your Detective pick.', 'Card art for The Stolen Silver Mystery (28 weapons now) and a sharper picture for The Office Mystery.', 'The Burned to Cinders and The Resurrection Mysteries are listed as 4-star.'] },
  { date: '2026-12-21', items: ['Character pages split into tabs: Overview, Methods, Psyche, Stats, Gear, Teammates, Teams and My build.', 'Recommended gear for every character from community build guides.', 'Ready-made teams (13 from the game, 3 from guides) and a synergy score on Team Files.', 'Share links and codes; exported images carry a QR code you can read back in.', 'Tools: pull calculator and simulator, compare, Epiphany checker.', 'My Characters with "Worth pulling", What’s New, Endgame and a light theme.', 'Character pages open as case files.', 'Gear pages: filters and sorting by grade, level, stats and guide picks; weapon stats at any level.', 'Light theme in silver and purple.', 'Bunsen’s revealed kit and HD portrait; card art on 27 weapons.'] },
  { date: '2026-12-20', items: ['Export Team Files as case-board images.', 'Auto-pick gear and team boosts.'] },
  { date: '2026-12-19', items: ['Site opens: Team Files, Character Files, gear pages, Glossary and Reset Clock.'] },
];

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
      <h2 className="rule">
        Calendar <small>from the official version calendar · start dates</small>
      </h2>
      <ol className="timeline">
        {dates.map((d) => {
          const banners = CAL.banners.filter((b) => b.start === d && !b.permanent);
          const events = CAL.events.filter((e) => e.start === d);
          const version = CAL.versions.find((v) => v.start === d);
          return (
            <li key={d} className={`tl ${d <= today ? 'tl--past' : ''}`}>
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
              {events.length > 0 && (
                <ul className="simple">
                  {events.map((e, i) => (
                    <li key={i}>
                      <strong>{e.name}</strong> <span className="muted">· {e.type}</span>
                      {e.note && <span className="muted"> · {e.note}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      <p className="muted small">Always on: {CAL.banners.filter((b) => b.permanent).map((b) => `${b.name} (${CAL.bannerTypes[b.type] ?? b.type})`).join(', ')}.</p>

      <h2 className="rule">Site updates</h2>
      {SITE_UPDATES.map((u) => (
        <section key={u.date} className="update">
          <p className="tl__date">{u.date}</p>
          <ul className="checks">
            {u.items.map((t, i) => (
              <li key={i} className="check check--ok">
                {t}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
