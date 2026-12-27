# Notice and attribution

## Relationship to the game

Silver Palace Team Builder is an unofficial, non-commercial fan project. It is not affiliated with, endorsed by, or sponsored by Elementa, Silver Studio or their affiliates.

*Silver Palace* and all associated names, characters, logos, artwork and game data are the property of their respective owners. They appear in this project solely to identify the game and its characters for informational purposes.

## Game data

Character, Motive, Implement, Epiphany and Catalyst names, rarities, Attributes, combat styles, Identities, stats and effects in `src/data/` are factual game information, collected from the game and from community guides (December 2026). Effect and skill texts are short summaries written for this site, not in-game wording. Character groups, titles and taglines are taken from Elementa's official character art. Reset times, weekly activity rewards, unlocks and menu paths come from the game and community guides and may change with updates.

Some details are still unconfirmed and are marked as such in the data, for example whether the Americas and Europe servers use the same UTC+8 server time as Asia. Upcoming characters (currently Bunsen) are shown with only what has been revealed.

No game files are extracted, decompiled or redistributed.

Every source, and the files that use it, is listed in [SOURCES.md](SOURCES.md), so information from any one source can be changed or removed on request.

Recommended gear (`src/data/recommended.js`) and ready-made teams (`src/data/presets.js`) are community picks: only the names of characters, Motives, Implements and Epiphanies are used, not the guides' write-ups.

## Artwork

| Content | Source | Terms |
| --- | --- | --- |
| Character portraits in `public/characters/` (cropped from Elementa's official character art) | Official game art by Elementa | © Elementa; publisher's terms apply; not covered by this repository's license |
| Attribute, Identity and combat-style icons in `public/icons/` (redrawn as vectors from the official in-game icons) | Based on official game icons by Elementa | © Elementa; publisher's terms apply; not covered by this repository's license |
| Cortado, the site mascot, and site icons (`public/mascot*.svg`, `public/cortado-loading*.svg`, `public/favicon.ico`, `public/icon-*.png`, `public/apple-touch-icon.png`, `src/components/Mascot.jsx`) | Original artwork by SilverneoStar (SilverStarneo-Cortado) | [CC BY-NC-ND 4.0](LICENSE-ARTWORK.md); not covered by the MIT License |
| Matcha, Cortado's sister (`public/matcha/`) | Original artwork by SilverneoStar (SilverStarneo-Cortado) | All rights reserved; not covered by the MIT License |

Six portraits from small official images (Susan, Feys, Tinsley, Alf, Morgane, Skink) are 2× upscaled with the EDSR model in OpenCV, and the others lightly sharpened, so they stay crisp; nothing is added or changed beyond cropping, resizing and sharpening.

Official artwork is used only for this free, non-commercial fan project, within the publisher's terms, and will be removed on request.

## Third-party software

- [React](https://react.dev): MIT License
- [Vite](https://vitejs.dev): MIT License
- Fonts via [Google Fonts](https://fonts.google.com): Cinzel, Cormorant Garamond, Courier Prime, Special Elite and Inter, under the SIL Open Font License 1.1
- QR Code encoder by Kazuhiko Arase (MIT License), from qrcode-terminal (Apache License 2.0), bundled in `src/lib/vendor/qrcode.js`: draws the QR code on exported team images
- [jsQR](https://github.com/cozmo/jsQR) (Apache License 2.0): reads QR codes from uploaded images when the browser has no built-in reader; loaded from cdn.jsdelivr.net only when needed

## Reading codes from images

Team images saved from the site carry their team code inside the PNG file and in a QR code (`SP:` + the code). "Read an exported image" reads the file's note first, then the QR code, on the device: pictures aren't uploaded or saved.

## Contact

Rights holders may request changes or removal of any content by [opening an issue](https://github.com/SilverneoStar/sp-team-builder/issues).
