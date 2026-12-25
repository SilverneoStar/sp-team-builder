// Redeem codes for What's New, as Game8 lists them (21 Dec 2026), checked against
// other trackers. Move a code to `ended` once it stops; `when` if the end is known.
const LAUNCH = 'The Science of All Things: Volume III ×2, Gold Bookmark of Simulation ×2, Ounces ×20,000';

export const CODES = {
  checked: '2026-12-25',
  list: [
    { code: 'SHIBUYA', rewards: LAUNCH, since: '2026-12-23' }, // rewards seen in the project owner's in-game mail, 26 Dec (server time)
    { code: 'SP1214', rewards: LAUNCH, since: '2026-12-14' },
    { code: 'SP777', rewards: LAUNCH, since: '2026-12-14' },
    { code: 'SP888', rewards: LAUNCH, since: '2026-12-14' },
    { code: 'SILVERGIFT', rewards: LAUNCH, since: '2026-12-14' },
  ],
  ended: [{ code: 'SILVERPALACE1214', when: '21 Dec 2026, 23:59 UTC+8' }, { code: 'SILVERPALACESPB' }, { code: 'JPOOH' }],
};
