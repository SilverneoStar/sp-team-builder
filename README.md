# Silver Palace Team Builder

An unofficial, fan-made team planner for **Silver Palace**.

Build teams of four, gear each character, plan Team Boosts and keep track of the daily and weekly resets on your own clock. Works in any modern browser on desktop and mobile, with no account or installation.

> Silver Palace Team Builder is not affiliated with, endorsed by, or sponsored by Elementa or Silver Studio. See [Legal](#legal).

## Features

- **Achievements tracker.** Every achievement in version 1.0 with how to get it, search and filters, ticks saved in your browser, and the Reactor Crystals you have left to earn.
- **Team Files.** Several saved teams of four, like the in-game Partners presets. Each member gets a weapon (Motive), Gear Set (Implement), Bonus Gear (Epiphany) and Psyche level, and one member is marked on field.
- **Identity check.** A weapon's skill only works on a character with the same Identity, so matching weapons are listed first and a mismatch is flagged.
- **Team Boosts.** Place Catalysts in the shared Reactor, up to three per character and each once per team, with the Reactor Power total against the cap.
- **Coverage.** Attribute coverage and role balance (Striker, Breaker, Support, Healer) for the current team.
- **Character Files.** Every character with their Attribute, combat style and Identity, Methods (skills), Psyche nodes and the weapons whose skills work on them. Filter by Attribute, role and Identity.
- **Weapons, Gear Sets, Bonus Gear and Team Boosts** lists with search and filters.
- **Glossary** of game terms in plain words.
- **Reset Clock.** Daily and weekly reset countdowns shown in your device's time, a server picker, a weekly checklist that clears itself at each reset, and how to unlock and reach each weekly activity.

Teams and checklist ticks are saved in your browser only.

## Running locally

Requires [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev        # development server
npm run build      # production build in dist/
```

Use `npm run dev -- --host` to open the development server from a phone on the same network.

## Deployment

Every push to `main` is built and published to GitHub Pages by `.github/workflows/deploy.yml`.

## Accessibility

- Pages are checked with axe-core in light and dark, on phone and computer sizes.
- `src/lib/a11y.js`: `usePageFocus` (title and focus follow the page) and `useDialog` (keyboard stays in a pop-up, Escape closes it). Use `useDialog` for any new pop-up.
- `src/components/FoldGroups.jsx`: collapsible sections; what's open is remembered in the browser.

## Project structure

```
src/
  data/          game data (JSON) and lookups (game.js)
  lib/           routing and browser storage
  components/    React UI components
  App.jsx        application shell
  styles.css     styles and theme tokens
  mascot.css     Cortado and footer styles shared with the sister sites
public/
  characters/    character portraits
  icons/         Attribute, Identity and combat-style icons (SVG)
```

## Legal

This is a free, non-commercial fan project. *Silver Palace* and all related names, characters, artwork and game data belong to their respective owners. See [NOTICE.md](NOTICE.md) for sources and attribution.

The source code is released under the [MIT License](LICENSE). Cortado, the site mascot, and his sister Matcha are original artwork under [CC BY-NC-ND 4.0](LICENSE-ARTWORK.md) and are not covered by the MIT License. Non-commercial fan art is welcome, with credit.

Rights holders may request changes or removal of any content by [opening an issue](https://github.com/SilverneoStar/sp-team-builder/issues).

## Sources

Every outside source and the files it feeds are listed in [SOURCES.md](SOURCES.md). When you add information from a new source, add it there in the same commit, so it can be found and removed if the source asks.
