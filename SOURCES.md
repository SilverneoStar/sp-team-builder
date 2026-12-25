# Sources

Every outside source this site's information comes from, and exactly which files use it, so anything taken from one source can be found and changed or removed if that source asks. Game data is factual information; texts are short summaries written for this site, not copied wording.

**Rule for changes:** whenever information from a new source is added, list the source here in the same commit, with the files it went into. To remove a source's information, change or delete the entries in the files listed under it.

Collected December 2026 for game version 1.0.

## Official (Elementa / Silver Studio)

| Source | What it gave | Files |
| --- | --- | --- |
| Silver Palace (the game itself: in-game screens and text) | Resonance Effect texts, Partner (team) presets, Methods screens, reset times, menu paths | `src/data/attributes.json`, `src/data/activities.json`, `src/data/characters.json` |
| Official Version Calendar images | Versions, banners and events with start dates | `src/data/calendar.json`, What's New page (`src/components/NewsPage.jsx`), Worth pulling (`src/components/MyCharacters.jsx`) |
| Official "Combat Styles and Damage Types" chart | The 11 combat styles and their icons | `src/data/roles.json`, `public/icons/combat-*.svg` |
| Official character art, posters, title pages and profile cards (Bunsen's portrait is cut from her official title poster, shared by the project owner). Sharpened and enlarged with the open-source [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) anime model, which redraws fine detail (AI-enhanced; composition and colours kept) | Portraits, groups, titles, taglines, likes and dislikes | `public/characters/`, `src/data/characters.json` (`title`, `group`, `profile`), `public/og-image.jpg` (link preview picture) |
| Official in-game icons | Attribute and Identity icons (redrawn as vectors) | `public/icons/attribute-*.svg`, `public/icons/identity-*.svg` |
| Official Motive card art, as shown on [Game8](https://game8.co/games/Silver-Palace)'s Motive pages (pictures shared by the project owner; names confirmed with Game8's Motive list thumbnails, which are not published here). Sharpened and enlarged with the open-source [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) anime model, which redraws fine detail (AI-enhanced; composition and colours kept) | Card art for Motives (all 71, plus Enigma Resolution pictures for 51, plus a Hugin version of The Lucidity Mystery; The Office Mystery uses a sharper picture the project owner shared later) | `public/motives/`, `src/data/motiveArt.js` |
| Official Motive card art for The Bloodbath Mystery, as shown on [silverpalace.gg](https://silverpalace.gg/motives/the-bloodbath-mystery/) (shared by the project owner; it came without the card frame, so the same silver frame as the other cards was laid over it) | Card art for The Bloodbath Mystery; its pages also confirmed that Motive's stats and the full 4-star list (39 names, Identities and Lv. 80 ATK all match), and that The Burned to Cinders and The Resurrection Mysteries are 4-star | `public/motives/the-bloodbath-mystery.jpg`, `src/data/motiveArt.js`, `src/data/motives.json` (rarity of those two) |
| Official Motive pictures for The Pincers Mystery and The Treasure Casket Mystery, plus the Pincers icon with its Enigma border (shared by the project owner, Dec 2026; the pictures came without the card frame, so the same silver frame was laid over them; sharpened like the rest) | Card art for those two; what a 3-star Motive changes at Enigma | `public/motives/the-pincers-mystery.jpg`, `public/motives/the-treasure-casket-mystery.jpg`, `src/data/motiveArt.js`, `src/components/GearPages.jsx`, `src/styles.css` (Enigma border colours) |
| Official Motive pictures for The Would-Be Adult Mystery and The Fine Stitches Mystery, normal and Enigma Resolution versions (shared by the project owner, 25 Dec 2026; framed and sharpened the same way) | Card art for those two | `public/motives/the-would-be-adult-mystery*.jpg`, `public/motives/the-fine-stitches-mystery*.jpg`, `src/data/motiveArt.js` |
| Official 3-star Motive pictures: Unsung Merit, Fatuity, Bellowing, Furious Speed, Shadowed Cult, Cannon Fire, Bullet, Blade Wind, Protection, Soft Songs, Coin, Aberrant, Sealed Fortune, Rich Fragrance (shared by the project owner, 25 Dec 2026; framed and sharpened the same way; seven of them replace smaller pictures from Game8) | Card art for those 14 | `public/motives/the-unsung-merit-mystery.jpg`, `public/motives/the-fatuity-mystery.jpg`, `public/motives/the-bellowing-mystery.jpg`, `public/motives/the-furious-speed-mystery.jpg`, `public/motives/the-shadowed-cult-mystery.jpg`, `public/motives/the-cannon-fire-mystery.jpg`, `public/motives/the-bullet-mystery.jpg`, `public/motives/the-blade-wind-mystery.jpg`, `public/motives/the-protection-mystery.jpg`, `public/motives/the-soft-songs-mystery.jpg`, `public/motives/the-coin-mystery.jpg`, `public/motives/the-aberrant-mystery.jpg`, `public/motives/the-sealed-fortune-mystery.jpg`, `public/motives/the-rich-fragrance-mystery.jpg`, `src/data/motiveArt.js` |
| Official Enigma Resolution pictures for all 14 five-star Motives: Bloodbath, Love And Death, Snow White, Cinderella, Doppelganger, Chivalry, Burning Stone, Sleeping Beauty, Daydream, Peter Pan, Little Red Riding Hood, Little Mermaid, Unrecognised Gear, Ordinance (shared by the project owner, 25 Dec 2026; framed and sharpened the same way) | Enigma card art for those 14 | `public/motives/the-bloodbath-mystery--enigma.jpg`, `public/motives/the-love-and-death-mystery--enigma.jpg`, `public/motives/the-snow-white-mystery--enigma.jpg`, `public/motives/the-cinderella-mystery--enigma.jpg`, `public/motives/the-doppelganger-mystery--enigma.jpg`, `public/motives/the-chivalry-mystery--enigma.jpg`, `public/motives/the-burning-stone-mystery--enigma.jpg`, `public/motives/the-sleeping-beauty-mystery--enigma.jpg`, `public/motives/the-daydream-mystery--enigma.jpg`, `public/motives/the-peter-pan-mystery--enigma.jpg`, `public/motives/the-little-red-riding-hood-mystery--enigma.jpg`, `public/motives/the-little-mermaid-mystery--enigma.jpg`, `public/motives/the-unrecognised-gear-mystery--enigma.jpg`, `public/motives/the-ordinance-mystery--enigma.jpg`, `src/data/motiveArt.js` |
| [silverpalace.gg](https://silverpalace.gg/guides/character-progression/) progression guide | Only 4-star and 5-star Motives get new card art from Enigma Resolution | `src/components/GearPages.jsx` (note on the Motives page), `src/components/MotivePicture.jsx`, `src/data/motiveArt.js` |
| Official in-game pictures of the twelve 5-star enhancement materials: The Science of All Things: Volume IV, Crystal Bookmark of Provenance, Gold Key of Enlightenment, Twin Argent Strands, Everburning Chainsword, Embryo in a Bottle, and the Hero's, Guardian's, Outlaw's, Victim's, Saviour's and Witness's Legacy (shared by the project owner with their names, 25 Dec 2026; the website they were saved from isn't recorded; only the black background was removed, to show the rarity colour behind) | Material pictures on the Farming tab and farming card | `public/items/*.webp` except `drop-*.webp`, `src/data/farming.js` (`icon`, `itemArt`) |
| Official in-game pictures of the five 5-star enemy drops: Heirloom Metal-Blooded Claw, Royal Maid Name Tag, Customised Signal Receiver, Artificed Chains, Custom Power Core (shared by the project owner with their names, 25 Dec 2026; the website they were saved from isn't recorded; only the black background was removed, to show the rarity colour behind) | Material pictures on the Farming tab and farming card | `public/items/drop-*.webp`, `src/data/farming.js` (`icon`) |
| In-game screenshots of the Argent Strand flowing over the city at night (taken and shared by the project owner; cropped to remove the UID, ping and subtitles) | Site background in both themes (dark: the night sky; light: a pale, misted version of the same picture) | `public/bg/argent-strand-dark.webp`, `public/bg/argent-strand-light.webp`, `src/styles.css` (Argent Strand sky block), `public/og-image.jpg` (link preview picture) |
| The 13 teams the game suggests on its Partners screen (as listed by allthings.how, below) | Ready-made teams marked "Suggested by the game" | `src/data/presets.js` |

## Community sites

| Source | What it gave | Files |
| --- | --- | --- |
| ["Alf sheet" SP calculator](https://docs.google.com/spreadsheets/d/1DekITOoiR5vKvysKf5SsyWuDQJH4sOwL7k2kzPj3giQ/) (Google Sheet, used with its owner's permission, as told to the project owner) | Fully upgraded value of each Epiphany Ending Effect (the "addenda stats" tab) | `src/lib/addendums.js`, `src/data/epiphanies.json` (`_meta.addendums`) |
| [silverpalacegame.wiki](https://silverpalacegame.wiki) | Level 1 and 80 base stats; combat style check; [the 22 Ending Effects](https://silverpalacegame.wiki/equipment/epiphanies/) and their value per dot | `src/data/characters.json` (`baseStats`), `src/lib/addendums.js`, `src/data/epiphanies.json` (`_meta.addendums`) |
| [silverpalacemeta.com](https://www.silverpalacemeta.com) [character planner](https://www.silverpalacemeta.com/character-planner) and [materials pages](https://www.silverpalacemeta.com/materials) | Materials each character needs, amounts from Lv. 1 to fully built, and where each one drops (Potential Break amounts checked against silverpalacebuild.com) | `src/data/farming.js` (Farming tab and farming card) |
| [silverpalacemeta.com](https://www.silverpalacemeta.com/motives/doppelganger-mystery) Motive page, with [tooltip.gg](https://tooltip.gg/silver-palace/materials/) (breakthrough amounts, bookmark EXP and the Gold Key's use agree) | What a 5-star Motive costs from Lv. 1 to 80 | `src/data/farming.js` (`motive`, `MOTIVE_OUNCE`), shown on the Farming tab |
| [silverpalacebuild.com](https://www.silverpalacebuild.com) | Combat styles, gear rules, Epiphany Addendums, progression, game modes; recommended Implements and Epiphanies per character | `src/data/characters.json`, `src/data/epiphanies.json` (`_meta`), `src/data/progression.json`, `src/data/activities.json`, `src/data/recommended.js` |
| [silverpalacemeta.com](https://www.silverpalacemeta.com/characters/bunsen) | Bunsen's rarity, combat style, Methods (Targeted Sweep, Reverse Flush, Total Clean-up), Gear Set pick (Hey, Jack) and suggested team, gathered from official reveals | `src/data/characters.json` (`bunsen`), `src/data/recommended.js` (`bunsen`), `src/data/presets.js` (`bunsen-f2p`) |
| [stashgg.com](https://stashgg.com/silver-palace/builds/) | Recommended Motive, Implement and Epiphany per character | `src/data/recommended.js` |
| [silverpalace.guide](https://silverpalace.guide/guides/builds) | Recommended Motive, Implement and Epiphany per character (alternatives) | `src/data/recommended.js` |
| [silverpalacemeta.com](https://www.silverpalacemeta.com/motives), [showgamer.com](https://showgamer.com/en/guides/9636-luchshie-motivy-v-silver-palace-tir-list-oruzhiya-dlya-vseh-geroev), [allthings.how](https://allthings.how/silver-palace-motive-tier-list/), with silverpalace.guide and stashgg.com above | Best 5★, 4★ and 3★ Motive per character; main Motive for Argos, Grimm, Gucia and Skink | `src/data/recommended.js` (`MOTIVE_TIERS`, `RECOMMENDED`) |
| [@cinnacali on X](https://x.com/cinnacali/status/2136087170272436432) (24 Dec 2026) | The real book each of the 29 Epiphanies seems based on; the screenshot in the post, which shows 18 covers in another site's list (game art) | `src/data/epiphanyBooks.js`, `public/gear/epiphanies/*.jpg`, `src/data/gearArt.js` (`EPIPHANY_ART`), book line and note in `src/components/GearPages.jsx` |
| [Icy Veins](https://www.icy-veins.com/silver-palace/) | Methods and Psyche nodes per character; Motive, Implement, Epiphany and Catalyst databases; Catalyst Reactor Power rules; combat terms; banner pity rules; Motive HP and ATK at every level and ascension (The Love and Death Mystery and The Entwined Fates Mystery pages) | `src/data/characters.json` (`methods`, `psyche`), `src/data/motives.json`, `src/data/implements.json`, `src/data/epiphanies.json`, `src/data/catalysts.json`, `src/data/combat.json`, `src/lib/gacha.js`, `src/data/gearExtras.js` (`MOTIVE_LEVELS`) |
| [allthings.how](https://allthings.how) | Character list with rarity, Attribute and role; the 13 suggested teams; Implement Overhaul boxes and which Epiphanies each drops; Epiphany grades (1 to 5 stars); Recreational Pursuits and Equestrian Skills; 31 Challenger's Lockboxes; banner pity and 50/50 rules | `src/data/characters.json`, `src/data/presets.js`, `src/data/activities.json`, `src/data/lockboxes.json`, `src/lib/gacha.js`, `src/data/gearExtras.js` (`EPIPHANY_DROPS`: Epiphany drop levels and boxes) |
| [rosenberryrooms.com](https://www.rosenberryrooms.com) | Resonance Effects for all 7 Attributes; Vitality cap; extra lockboxes | `src/data/attributes.json`, `src/data/activities.json`, `src/data/lockboxes.json` |
| [beatcopgame.com](https://beatcopgame.com) | Combat terms; community teams (Alf, Rex with Grimm, Detective with Tinsley) | `src/data/combat.json`, `src/data/presets.js` (source `guide`) |
| [dtgre.com](https://www.dtgre.com) | Catalyst Reactor Power rules | `src/data/catalysts.json` (`_meta.reactor`) |
| [gmtreks.com](https://gmtreks.com/silver-palace/) | Identity rule for Motives; banner rules (featured split, carry-over) | `src/data/motives.json` (`_meta`), `src/lib/gacha.js` |
| [oslink.io](https://www.oslink.io) | Identity rule for Motives | `src/data/motives.json` (`_meta`) |
| Silver Studio's letter of 19 December 2026, as reported by [silverpalacebuild.com](https://www.silverpalacebuild.com/news/free-selectors-30-pulls-soft-pity), [Animon Life](https://www.animonlifeofficial.com/animon-hub/silver-palace-developer-letter-december-2026) and [silverpalacemeta.com](https://www.silverpalacemeta.com/blog/silver-palace-apology-letter-free-5-star-selector) | Official banner rates, soft pity from pull 66, overall rates | `src/lib/gacha.js`, `src/components/ToolsPage.jsx` |
| [Dot Esports](https://dotesports.com/silver-palace/guides/silver-palace-gacha-explained) | Banner base and overall 5-star rates, 100-pull guarantee | `src/lib/gacha.js` |
| [NerdsChalk](https://nerdschalk.com/pull-rates-limited-standard-banners-silver-palace/) | Banner base and overall 5-star rates | `src/lib/gacha.js` |
| [dotgg.gg](https://dotgg.gg/silver-palace/) | Limited Motive banner rates (0.4% featured, 80-pull guarantee) | `src/lib/gacha.js` |
| [Of Zen and Computing](https://www.ofzenandcomputing.com/silver-palace-banner-schedule/) | Reactor Crystals per pull (16,000 for 100 pulls) | `src/lib/gacha.js` (`CRYSTALS_PER_PULL`) |
| [Prydwen](https://www.prydwen.gg/silver-palace/guides/character-progression-guide) | Methods level cap of 10 (cross-check of silverpalacebuild.com) | `src/data/characters.json` (`skillLevelCap`), `src/data/progression.json` |
| Prydwen character pages (Morgane, Gucia, Cynthia II, Gratia, Rex, Tinsley, Susan, Grimm, Argos, Feys) | Cross-check of the Psyche ratings only; no figures or text used | `src/data/psycheValue.js` (checked) |
| [silverpalacebuild.com selector guide](https://www.silverpalacebuild.com/news/silver-palace-standard-banner-selector-which-5-star) | Which standard 5-star's first extra copy is worth it, and for which teams (cross-check); how strong the standard 5-stars are with one copy | `src/data/psycheValue.js`, `src/components/MyCharacters.jsx` (`FIRST_COPY`) |
| [tooltip.gg](https://tooltip.gg) | Identities by character, used only to check the data (image kept privately as a reference, not published) | `src/data/characters.json` (`identity`, checked) |

### Psyche ratings

The grades in `src/data/psycheValue.js` are this site's own, drawn from each node's effect and these guides.

| Source | What it gave |
| --- | --- |
| [silverpalacebuild.com](https://www.silverpalacebuild.com/news/silver-palace-standard-banner-selector-which-5-star) | Which copies of the five standard 5-stars are worth it |
| [slyraf.com tier list](https://slyraf.com/en/silver-palace/tierlist/) | Which copies matter for the Detective, Susan, Argos, Grimm, Gucia, Feys, Cordelia, Captain Kaboom, Lorin and Skink |
| [showgamer.com](https://showgamer.com/en/guides/9523-luchshiy-bild-na-guchu-v-silver-palace-oruzhie-i-otryady), [Game8](https://game8.co/games/Silver-Palace/archives/649926) | Gucia: P1 first, then P2 and P5 |
| [games.gg](https://games.gg/silver-palace/guides/silver-palace-morgane-build/) | Morgane: stop at P1, then P2 and P5 |
| [rosenberryrooms.com](https://www.rosenberryrooms.com/silver-palace-alf-build-guide) | Alf: P1, then P5 |
| [silverpalacemeta.com](https://www.silverpalacemeta.com/guides/tier-list) | Team buffs on Cordelia's, Alf's and Gucia's nodes |

### The Detective's Psyche

| Source | What it gave | Files |
| --- | --- | --- |
| [Icy Veins item page](https://www.icy-veins.com/silver-palace/items/munins-trait), [tooltip.gg](https://tooltip.gg/silver-palace/characters/detective/), [showgamer.com](https://showgamer.com/en/guides/9943-epilog-v-silver-palace-prohozhdenie-i-zavershenie-syuzheta) | Munin's and Hugin's Traits come from the main quests All Aboard and Epilogue, one each | `src/lib/psyche.js` (`STORY_TRAITS`), `src/data/progression.json` |

### Redeem codes

| Source | What it gave | Files |
| --- | --- | --- |
| [Game8](https://game8.co/games/Silver-Palace)'s redeem code page (screenshot shared by the project owner, updated 21 December 2026) | Which codes are active or expired, rewards and dates | `src/data/codes.js` |
| [silverpalacegame.wiki](https://silverpalacegame.wiki/codes/), [gamingonphone.com](https://gamingonphone.com/guides/silver-palace-redeem-codes-and-how-to-use-them/), [silverpalacebuild.com](https://www.silverpalacebuild.com/codes), [silverpalacemeta.com](https://www.silverpalacemeta.com/codes) | Codes, rewards, dates and how to redeem | `src/data/codes.js`, `src/components/NewsPage.jsx` |

### Social post images

Guides used for the free 5-star selector posts (December 2026). They feed the post images only, not the site's data; wording and the final ranking are our own.

| Source | What it gave | Used in |
| --- | --- | --- |
| [silverpalacebuild.com](https://www.silverpalacebuild.com/news/free-selectors-30-pulls-soft-pity) | Reasons for each character and Motive pick, Motive effects at one copy, 180-day claim limit | All four images |
| [silverpalacemeta.com](https://www.silverpalacemeta.com/blog/silver-palace-apology-letter-free-5-star-selector) | Item names, who qualifies, how to claim; its own pick (Rex) | Images 1, 2 and 3 |
| [kaiden.gg](https://www.kaiden.gg/silver-palace/guides/free-5-star-selector-guide/) | Reasons for and against each character and Motive | Images 2 and 4 |
| [genshin-builds.com](https://genshin-builds.com/en/silver-palace/selector-guide) | Ranking and when to take each character | Images 1 and 2 |
| [NerdsChalk](https://nerdschalk.com/free-5-star-selector-which-character-pick-silver-palace) | Sign-in days for Cynthia II (3) and The Daydream Mystery (14) | Images 1, 2 and 4 |
| [silverpalacebuild.com selector guide](https://www.silverpalacebuild.com/news/silver-palace-standard-banner-selector-which-5-star) | Which extra copy to take when you own all five | Image 2 |
| [Game8](https://game8.co/games/Silver-Palace/archives/653175), [allthings.how](https://allthings.how/silver-palace-free-5-star-selector-and-who-to-pick/), [gurugamer.com](https://gurugamer.com/pc-console/silver-palace-free-standard-5-star-characters-and-motives-tier-list-guide-27734), [setsunaepic.com](https://setsunaepic.com/silver-palace-5-star-selector/), [rosenberryrooms.com](https://www.rosenberryrooms.com/silver-palace-free-rewards-guide) | Their overall pick, compared to see where guides agree | Image 2 ("Most guides pick Tinsley") |

The Epiphany checker's line weights, the synergy score, build review targets and the "Worth pulling" verdicts are this site's own rules of thumb, not taken from a source.

## Software and services

See [NOTICE.md](NOTICE.md#third-party-software): React, Vite, Google Fonts, the QR Code encoder by Kazuhiko Arase (bundled in `src/lib/vendor/qrcode.js`) and jsQR (loaded from cdn.jsdelivr.net only when reading a QR code).

## Removal requests

Rights holders can ask for any of the information above to be changed or removed by [opening an issue](https://github.com/SilverneoStar/sp-team-builder/issues); it will be removed from the files listed under that source.
