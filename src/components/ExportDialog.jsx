// Export a Team File, or a character card (the `card` prop), as a 1200×675 case-board image: preview, pick a size,
// then save, copy or share it (sharing opens the phone's share sheet).
import { useDialog } from '../lib/a11y.js';
import { useEffect, useState } from 'react';
import { load, save } from '../lib/storage.js';

const SIZES = [
  { id: 1, label: '1×', note: '1200 × 675' },
  { id: 2, label: '2×', note: '2400 × 1350' },
  { id: 3, label: '3×', note: '3600 × 2025' },
  { id: 4, label: '4×', note: '4800 × 2700, sharpest when zoomed' },
];

const LAYOUTS = [
  { id: 'board', label: 'Case board', note: 'pinned photos' },
  { id: 'build', label: 'Build sheet', note: 'on the cork board' },
  { id: 'build-clip', label: 'Clipboards', note: 'build sheet on navy' },
];

const safeName = (s) => (s || 'Team File').replace(/[^A-Za-z0-9 _.-]+/g, '').trim() || 'Team File';

/** card: { title, name, types: [{ id, label, note, go }] (go: a page to open instead of a card), render(type, scale) → canvas } */
export default function ExportDialog({ file, fileNo, card, initial, onClose }) {
  const [scale, setScale] = useState(() => load('exportScale', 2));
  const options = card ? card.types : LAYOUTS;
  const key = card ? 'exportCard' : 'exportLayout';
  const [layout, setLayout] = useState(
    () => [initial, load(key, null)].find((x) => options.some((o) => o.id === x && !o.go)) ?? options[0].id,
  );
  const [url, setUrl] = useState(null);
  const [blob, setBlob] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => save('exportScale', scale), [scale]);
  useEffect(() => save(key, layout), [key, layout]);
  useEffect(() => {
    let alive = true;
    let made = null;
    setUrl(null);
    setMsg('');
    import('../lib/teamCard.js')
      .then(async (m) => {
        if (card) {
          const cb = await m.canvasToBlob(await card.render(layout, scale));
          if (!alive) return;
          made = URL.createObjectURL(cb);
          setBlob(cb);
          setUrl(made);
          return;
        }
        const cv = await m.renderTeamCard(file, { scale, fileNo, layout });
        const [{ withCode }, { encodeTeam }] = await Promise.all([
          import('../lib/pngText.js'),
          import('../lib/teamCode.js'),
        ]);
        const b = await withCode(await m.canvasToBlob(cv), encodeTeam(file));
        if (!alive) return;
        made = URL.createObjectURL(b);
        setBlob(b);
        setUrl(made);
      })
      .catch(() => alive && setMsg('Could not draw the image. Try again.'));
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [file, fileNo, scale, layout]); // eslint-disable-line react-hooks/exhaustive-deps

  const box = useDialog(onClose);

  const what = card ? card.name : file.name;
  const name = card
    ? `${safeName(card.name)} - ${options.find((o) => o.id === layout).label} - Silver Palace.png`
    : `${safeName(file.name)}${layout === 'build' ? ' - build' : layout === 'build-clip' ? ' - clipboards' : ''} - Silver Palace.png`;
  const fileObj = blob ? new File([blob], name, { type: 'image/png' }) : null;
  const canShare = !!(fileObj && navigator.canShare?.({ files: [fileObj] }));
  const canCopy = !!(blob && window.ClipboardItem && navigator.clipboard?.write);

  const download = () => {
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setMsg('Saved.');
  };
  const copy = async () => {
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
      setMsg('Copied. Paste it into a post or chat.');
    } catch {
      setMsg('This browser would not copy images. Use Save instead.');
    }
  };
  const share = async () => {
    try {
      await navigator.share({ files: [fileObj], title: what });
    } catch {
      /* closed the share sheet */
    }
  };

  return (
    <div
      ref={box}
      className="sheet"
      role="dialog"
      aria-modal="true"
      aria-label={card ? card.title : 'Export team image'}
      onClick={onClose}
    >
      <div className="sheet__card export" onClick={(e) => e.stopPropagation()}>
        <div className="sheet__head">
          <h2>{card ? card.title : 'Export Team File'}</h2>
          <button className="btn btn--ghost" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="export__preview">
          {url ? (
            <img src={url} alt={`${what} ${card ? 'card' : 'team image'}`} />
          ) : (
            <p className="muted">Drawing the card…</p>
          )}
        </div>
        <div className="export__sizes export__layouts" role="group" aria-label={card ? 'Card type' : 'Layout'}>
          {options.map((l) => (
            <button
              key={l.id}
              aria-pressed={layout === l.id}
              className={`fchip ${layout === l.id ? 'fchip--on' : ''}`}
              onClick={() => (l.go ? (onClose(), (window.location.hash = l.go)) : setLayout(l.id))}
            >
              {l.label} <span className="muted small">{l.note}</span>
            </button>
          ))}
        </div>
        <div className="export__row">
          <div className="export__sizes" role="group" aria-label="Image size">
            {SIZES.map((s) => (
              <button
                key={s.id}
                aria-pressed={scale === s.id}
                className={`fchip ${scale === s.id ? 'fchip--on' : ''}`}
                onClick={() => setScale(s.id)}
              >
                {s.label} <span className="muted small">{s.note}</span>
              </button>
            ))}
          </div>
          <div className="export__actions">
            <button className="btn" disabled={!url} onClick={download}>
              Save image
            </button>
            {canCopy && (
              <button className="btn btn--ghost" disabled={!url} onClick={copy}>
                Copy
              </button>
            )}
            {canShare && (
              <button className="btn btn--ghost" disabled={!url} onClick={share}>
                Share
              </button>
            )}
          </div>
        </div>
        <p className="muted small" aria-live="polite">
          {msg || '1200 × 675 fits X and Discord previews; 2× or 3× stays sharp when people zoom in.'}
        </p>
      </div>
    </div>
  );
}
