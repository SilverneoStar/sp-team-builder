// Saving to this browser (localStorage). Reads and writes never throw: in a
// private window or with storage blocked, the site still works, it just
// forgets on reload.
const PREFIX = 'sp-team-builder:';

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    /* storage full or blocked */
  }
}
