// Redeem codes for What's New. Only codes seen working by more than one tracker are
// listed plainly; `note` says where trackers disagree. Move a code to `ended` once it stops.
const LAUNCH = 'The Science of All Things: Volume III ×2, Gold Bookmark of Simulation ×2, Ounces ×20,000';

export const CODES = {
  checked: '2026-12-23',
  list: [
    { code: 'SP1214', rewards: LAUNCH, since: '2026-12-14' },
    { code: 'SP777', rewards: LAUNCH, since: '2026-12-14' },
    { code: 'SP888', rewards: LAUNCH, since: '2026-12-14' },
    { code: 'SILVERGIFT', rewards: LAUNCH, since: '2026-12-14' },
    {
      code: 'SILVERPALACESPB',
      rewards: 'The Science of All Things: Volume III ×3, Gold Bookmark of Simulation ×3, Ounces ×20,000',
      since: '2026-12-14',
      note: 'Reports differ on whether it still works.',
    },
    { code: 'JPOOH', rewards: LAUNCH, since: '2026-12-15', note: 'Only some trackers list it.' },
  ],
  ended: [{ code: 'SILVERPALACE1214', when: '21 Dec 2026, 23:59 (UTC+8)' }],
};
