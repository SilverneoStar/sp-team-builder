// The whole site: the masthead with Cortado and the page tabs, the open page
// (chosen by the address after #, see lib/route.js) and the footer.
import { skipToMain, usePageFocus } from './lib/a11y.js';
import { useHashRoute, VIEWS } from './lib/route.js';
import Mascot from './components/Mascot.jsx';
import SocialLinks from './components/SocialLinks.jsx';
import TeamFiles from './components/TeamFiles.jsx';
import CharacterFiles from './components/CharacterFiles.jsx';
import { BonusGearPage, GearSetsPage, TeamBoostsPage, WeaponsPage } from './components/GearPages.jsx';
import GlossaryPage from './components/GlossaryPage.jsx';
import ResetClock from './components/ResetClock.jsx';
import SharedTeam from './components/SharedTeam.jsx';
import ToolsPage from './components/ToolsPage.jsx';
import MyCharacters from './components/MyCharacters.jsx';
import NewsPage from './components/NewsPage.jsx';
import EndgamePage from './components/EndgamePage.jsx';
import AchievementsPage from './components/AchievementsPage.jsx';
import PageGuard from './components/PageGuard.jsx';
import BackToTop from './components/BackToTop.jsx';
import ThemeToggle from './components/ThemeToggle.jsx';

const PAGES = {
  'team-files': TeamFiles,
  'character-files': CharacterFiles,
  weapons: WeaponsPage,
  'gear-sets': GearSetsPage,
  'bonus-gear': BonusGearPage,
  'team-boosts': TeamBoostsPage,
  glossary: GlossaryPage,
  'reset-clock': ResetClock,
  share: SharedTeam,
  tools: ToolsPage,
  'my-characters': MyCharacters,
  news: NewsPage,
  endgame: EndgamePage,
  achievements: AchievementsPage,
};

const SITE_TITLE = document.title;

export default function App() {
  const { view, sub, tab } = useHashRoute();
  const meta = VIEWS.find((v) => v.id === view);
  const Page = PAGES[view];
  // A character's file and a shared team have their own heading; elsewhere it's the page's name.
  const named = (view === 'character-files' && sub) || view === 'share';
  const PageName = named ? 'b' : 'h1';
  usePageFocus(view, view === 'team-files' ? SITE_TITLE : `${meta.label} · Silver Palace Team Builder`, 'h1');
  return (
    <div className="site">
      <a className="skip" href="#main" onClick={skipToMain}>
        Skip to content
      </a>
      <header className="mast">
        <div className="mast__inner">
          <div className="brand">
            <Mascot />
            <div>
              <p className="brand__name">Silver Palace</p>
              <p className="brand__sub">
                Team builder · fan-made<span className="hub-link__dot"> · </span>
                <a className="hub-link" href="https://silverneostar.github.io/">
                  All builders
                </a>
              </p>
            </div>
          </div>
          <ThemeToggle />
          <nav className="tabs" aria-label="Pages">
            {VIEWS.filter((v) => !v.hidden).map((v) => (
              <a
                key={v.id}
                href={`#/${v.id}`}
                className={`tab ${v.id === view ? 'tab--on' : ''}`}
                aria-current={v.id === view ? 'page' : undefined}
              >
                <span>{v.label}</span>
                {v.game && <small>{v.game}</small>}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <div className="strip">
          <div className="strip__text">
            <PageName>{meta.label}:</PageName> {meta.about}
          </div>
        </div>
        <div className="main">
          <PageGuard key={view}>
            <Page id={sub} tab={tab} />
          </PageGuard>
        </div>
      </main>
      <BackToTop />
      <footer className="foot">
        <SocialLinks>
          <p className="social__note">
            Unofficial fan project, not affiliated with Elementa or Silver Studio. Silver Palace and its characters
            belong to their owners. Game data is collected from the game and community guides and may change with
            updates.{' '}
            <a href="https://github.com/SilverneoStar/sp-team-builder/blob/main/NOTICE.md">Notice and attribution</a>.
          </p>
        </SocialLinks>
      </footer>
    </div>
  );
}
