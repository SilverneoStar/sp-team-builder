// A Motive's card picture with a button under it that switches between the
// normal and the Enigma Resolution version. 3-star Motives only change border,
// and so do the few whose Enigma art hasn't been found yet.
import { useState } from 'react';
import { MOTIVE_ART, MOTIVE_ART_BY_DETECTIVE, MOTIVE_ART_ENIGMA, MOTIVE_ENIGMA_PENDING } from '../data/motiveArt.js';
import { detective } from '../lib/detective.js';
import Pic from './Pic.jsx';

const BASE = import.meta.env.BASE_URL;
// Some Motives have art for each Detective; `who` defaults to the reader's chosen one.
export const motiveSrc = (id, who = detective(), enigma = false) =>
  `${BASE}motives/${MOTIVE_ART_BY_DETECTIVE[id]?.[who] ?? id}${enigma && MOTIVE_ART_ENIGMA.has(id) ? '--enigma' : ''}.jpg?v=${__ASSET_VERSION__}`;

/** startEnigma: which version to open on (the Motives page follows its level choice). */
export default function MotivePicture({ m, who = detective(), startEnigma = false, className = 'gcard__art' }) {
  const [enigma, setEnigma] = useState(startEnigma);
  // A new level choice on the page resets every card to match it.
  const [start, setStart] = useState(startEnigma);
  if (start !== startEnigma) {
    setStart(startEnigma);
    setEnigma(startEnigma);
  }
  if (!MOTIVE_ART.has(m.id)) return null;
  const art = MOTIVE_ART_ENIGMA.has(m.id);
  const pending = MOTIVE_ENIGMA_PENDING.has(m.id);
  return (
    <>
      <Pic className={`${className}${enigma && !art ? ' art--enigma' : ''}`} src={motiveSrc(m.id, who, enigma)} alt="" loading="lazy" width="632" height="338" />
      <button
        type="button"
        className="artswitch"
        aria-label={`${m.name}: show ${enigma ? 'normal' : 'Enigma'} ${art ? 'art' : 'border'}`}
        onClick={() => setEnigma(!enigma)}
      >
        <span className={enigma ? '' : 'is-on'}>Normal</span>
        <span className={enigma ? 'is-on' : ''}>Enigma</span>
      </button>
      {enigma && pending && <p className="muted small">Enigma art not found yet, so a border stands in for it.</p>}
    </>
  );
}
