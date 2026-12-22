// Motives that have card art in public/motives/<id>.jpg. The pictures are
// the official Motive card art (Elementa) as shown on Game8's Motive pages,
// shared by the project owner; each was matched to its name with Game8's
// Motive list thumbnails. More are added as they come in. See SOURCES.md.
// The Bloodbath Mystery's picture is from silverpalace.gg; it came without the in-game card frame, so the
// site's own copy of that frame (taken from the other cards) was laid over it.
export const MOTIVE_ART = new Set([
  "the-adolescence-mystery",
  "the-blade-wind-mystery",
  "the-bloodbath-mystery",
  "the-bullet-mystery",
  "the-buried-coffin-mystery",
  "the-burned-to-cinders-mystery",
  "the-burning-stone-mystery",
  "the-bygone-saint-mystery",
  "the-cannon-fire-mystery",
  "the-chivalry-mystery",
  "the-cinderella-mystery",
  "the-conjuring-mystery",
  "the-curiosity-mystery",
  "the-daydream-mystery",
  "the-doppelganger-mystery",
  "the-duplicity-mystery",
  "the-empty-armour-mystery",
  "the-entwined-fates-mystery",
  "the-fatuity-mystery",
  "the-festival-drinks-mystery",
  "the-flashbulb-mystery",
  "the-hatching-fledgling-mystery",
  "the-heart-rate-mystery",
  "the-hunting-eye-mystery",
  "the-little-mermaid-mystery",
  "the-little-red-riding-hood-mystery",
  "the-love-and-death-mystery",
  "the-lucidity-mystery",
  "the-mechanical-creations-mystery",
  "the-mind-palace-mystery",
  "the-office-mystery",
  "the-ordinance-mystery",
  "the-peter-pan-mystery",
  "the-primordial-mother-mystery",
  "the-prosperity-mystery",
  "the-protection-mystery",
  "the-resurrection-mystery",
  "the-richness-mystery",
  "the-shadowed-cult-mystery",
  "the-sleeping-beauty-mystery",
  "the-snow-white-mystery",
  "the-soft-songs-mystery",
  "the-stolen-silver-mystery",
  "the-tailbreak-mystery",
  "the-toiling-bees-mystery",
  "the-treasure-casket-mystery",
  "the-undying-flesh-mystery",
  "the-unrecognised-gear-mystery",
  "the-wingbeats-among-towers-mystery",
  "the-withering-violets-mystery"
]);

// Motives whose art differs by Detective. The default file shows Munin (the
// female twin); the listed file is shown when the reader plays as Hugin.
export const MOTIVE_ART_BY_DETECTIVE = {
  'the-lucidity-mystery': { hugin: 'the-lucidity-mystery--hugin' },
};

// Motives with a second picture for Enigma Resolution (file <id>--enigma.jpg),
// shown when the Weapons page is set to the Enigma Resolved level.
export const MOTIVE_ART_ENIGMA = new Set([
  "the-adolescence-mystery",
  "the-bygone-saint-mystery",
  "the-conjuring-mystery",
  "the-curiosity-mystery",
  "the-duplicity-mystery",
  "the-empty-armour-mystery",
  "the-entwined-fates-mystery",
  "the-festival-drinks-mystery",
  "the-flashbulb-mystery",
  "the-hatching-fledgling-mystery",
  "the-hunting-eye-mystery",
  "the-lucidity-mystery",
  "the-mechanical-creations-mystery",
  "the-mind-palace-mystery",
  "the-office-mystery",
  "the-primordial-mother-mystery",
  "the-prosperity-mystery",
  "the-stolen-silver-mystery",
  "the-toiling-bees-mystery",
  "the-undying-flesh-mystery",
  "the-wingbeats-among-towers-mystery",
  "the-withering-violets-mystery"
]);
