// Ready-made teams under the Team Files, filterable by who you own.
import { useState } from 'react';
import { PRESETS } from '../data/presets.js';
import { useStore } from '../lib/myBuilds.js';
import Shelf from './Shelf.jsx';
import { PresetCard } from './CharacterFiles.jsx';

const FREE = ['munin', 'hugin'];

export default function PresetsPanel() {
  const { collection } = useStore();
  const [open, setOpen] = useState(true);
  const [ownedOnly, setOwnedOnly] = useState(false);
  const owns = (id) => FREE.includes(id) || collection.chars[id] != null;
  const hasCollection = Object.keys(collection.chars).length > 0;
  const list = PRESETS.filter((p) => !ownedOnly || p.members.every(owns));
  return (
    <section className="presets box">
      <div className="rulebar">
        <h2 className="rule">
          Ready-made teams <small>{PRESETS.length} from the game and guides</small>
        </h2>
        <button className="btn btn--small" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Hide' : 'Show'}
        </button>
      </div>
      {open && (
        <>
          <label className="check-inline">
            <input
              type="checkbox"
              checked={ownedOnly}
              disabled={!hasCollection}
              onChange={(e) => setOwnedOnly(e.target.checked)}
            />{' '}
            Only teams I can build
            {!hasCollection && <span className="muted small"> (mark who you own on My Characters first)</span>}
          </label>
          <div className="presets__list">
            <Shelf
              id="presets"
              title="Teams"
              items={list}
              width={300}
              rows={2}
              className="shelf--in"
              render={(p) => <PresetCard key={p.id} p={p} />}
            />
            {!list.length && <p className="muted">None of the ready-made teams are fully in your collection yet.</p>}
          </div>
        </>
      )}
    </section>
  );
}
