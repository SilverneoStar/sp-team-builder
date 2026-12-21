// A shared team opened from a link (#/share/<code>/<name>): a preview and a
// button to save it as one of your Team Files.
import { CHARACTER_BY_ID, EPIPHANY_BY_ID, IMPLEMENT_BY_ID, MOTIVE_BY_ID } from '../data/game.js';
import { decodeTeam } from '../lib/teamCode.js';
import { teamSynergy } from '../lib/synergy.js';
import { Portrait, TagIcons } from './Tags.jsx';
import { openDecoded } from './SharePanel.jsx';
import SynergyPanel from './SynergyPanel.jsx';

export default function SharedTeam({ id, tab }) {
  const team = id ? decodeTeam(decodeURIComponent(id)) : null;
  let name = '';
  try {
    name = tab ? decodeURIComponent(tab) : '';
  } catch {
    name = '';
  }
  if (!team)
    return (
      <div className="panel">
        <h2>That link doesn't hold a team</h2>
        <p className="muted">The code may be cut short. Ask for the link again, or open Team Files to build one.</p>
        <a className="btn" href="#/team-files">
          Team Files
        </a>
      </div>
    );
  const members = team.slots.map((s) => (s.char ? CHARACTER_BY_ID[s.char] : null));
  return (
    <div className="shared">
      <p className="eyebrow">Shared team</p>
      <h1 className="cpage__name">{name || 'A shared Team File'}</h1>
      <div className="shared__grid">
        <div className="shared__members">
          {team.slots.map((s, i) =>
            members[i] ? (
              <article key={i} className="mate shared__m">
                <Portrait c={members[i]} />
                <div>
                  <strong>
                    {members[i].name} <span className="muted small">P{s.psyche}</span>
                    {team.onField === i && <span className="gold small"> · on field</span>}
                  </strong>
                  <TagIcons c={members[i]} size={16} />
                  <p className="small muted">
                    {[MOTIVE_BY_ID[s.motive]?.name, IMPLEMENT_BY_ID[s.impl]?.name, EPIPHANY_BY_ID[s.epi]?.name].filter(Boolean).join(' · ') || 'No gear set'}
                  </p>
                </div>
              </article>
            ) : null,
          )}
        </div>
        <SynergyPanel result={teamSynergy(members, team.onField)} />
      </div>
      <button className="btn" onClick={() => openDecoded(team, name)}>
        Save to my Team Files
      </button>
    </div>
  );
}
