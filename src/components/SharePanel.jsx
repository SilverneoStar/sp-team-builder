// Sharing a Team File: its link and code to copy, and loading a team from a
// pasted code or link, or from one of the site's images (saved code or QR).
import { useRef, useState } from 'react';
import { decodeTeam, encodeTeam, shareLink } from '../lib/teamCode.js';
import { codeFromImage } from '../lib/readImageCode.js';
import { addFile, newFile } from '../lib/teamActions.js';
import { load } from '../lib/storage.js';
import { CHARACTER_BY_ID } from '../data/game.js';

/** Make a Team File from a decoded team, then open it. */
export function openDecoded(team, name) {
  const f = newFile(load('files', []).length);
  if (name) f.name = name;
  f.onField = team.onField;
  f.slots = team.slots;
  addFile(f);
}

export default function SharePanel({ file }) {
  const [msg, setMsg] = useState('');
  const [text, setText] = useState('');
  const [found, setFound] = useState(null);
  const input = useRef(null);
  const filled = file.slots.some((s) => s.char);
  const code = filled ? encodeTeam(file) : '';
  const link = filled ? shareLink(file) : '';

  const copy = async (what, label) => {
    try {
      await navigator.clipboard.writeText(what);
      setMsg(`${label} copied.`);
    } catch {
      setMsg('Copy blocked: select the text and copy it.');
    }
  };
  const tryText = (t) => {
    setText(t);
    const team = t.trim() ? decodeTeam(t) : null;
    setFound(team ? { team } : null);
    setMsg(t.trim() && !team ? "That isn't a team code from this site." : '');
  };
  const readImage = async (f) => {
    if (!f) return;
    setMsg('Reading the picture…');
    const r = await codeFromImage(f).catch(() => null);
    const team = r && decodeTeam(r.code);
    if (team) {
      setFound({ team, from: r.exact ? 'the saved image' : 'its QR code' });
      setMsg('');
    } else setMsg('No team code found. Use an image saved from this site, uncropped.');
  };

  return (
    <section className="panel share">
      <h2>
        Share <small>link, code or image</small>
      </h2>
      {filled ? (
        <>
          <p className="share__code" aria-label="Team code">
            {code}
          </p>
          <div className="share__row">
            <button className="btn btn--small" onClick={() => copy(link, 'Link')}>
              Copy link
            </button>
            <button className="btn btn--small btn--ghost" onClick={() => copy(code, 'Code')}>
              Copy code
            </button>
            {navigator.share && (
              <button
                className="btn btn--small btn--ghost"
                onClick={() => navigator.share({ title: file.name, url: link }).catch(() => {})}
              >
                Share…
              </button>
            )}
          </div>
        </>
      ) : (
        <p className="muted small">Add characters to get a share link.</p>
      )}
      <label className="field share__load">
        <span>Load a team: paste a code or link</span>
        <input value={text} onChange={(e) => tryText(e.target.value)} placeholder="SP1-…" spellCheck="false" />
      </label>
      <button className="btn btn--small btn--ghost" onClick={() => input.current?.click()}>
        Read an exported image
      </button>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => readImage(e.target.files?.[0])} />
      {found && (
        <div className="share__found">
          <p className="small">
            Found{found.from ? ` in ${found.from}` : ''}:{' '}
            {found.team.slots
              .filter((s) => s.char)
              .map((s) => CHARACTER_BY_ID[s.char]?.name)
              .join(', ')}
          </p>
          <button className="btn btn--small" onClick={() => (openDecoded(found.team), setFound(null), setText(''))}>
            Open as new file
          </button>
        </div>
      )}
      {msg && (
        <p className="small gold" role="status">
          {msg}
        </p>
      )}
    </section>
  );
}
