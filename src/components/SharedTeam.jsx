// A shared team opened from a link (#/share/<code>/<name>): a preview and a
// button to save it as one of your Team Files.
import { ADDENDUM_BY_ID, addendumValue, cleanAddenda } from '../lib/addendums.js';
import { CHARACTER_BY_ID, EPIPHANY_BY_ID, IMPLEMENT_BY_ID, MOTIVE_BY_ID } from '../data/game.js';
import { decodeTeam } from '../lib/teamCode.js';
import { teamSynergy } from '../lib/synergy.js';
import { Portrait, TagIcons } from './Tags.jsx';
import { openDecoded } from './SharePanel.jsx';
import { TeamPress } from './PressCard.jsx';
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
                <div className="shared__info">
                  <p className="shared__name">
                    <strong>{members[i].name}</strong>
                    <span className="shared__psy">P{s.psyche}</span>
                    {team.onField === i && <span className="shared__field">On field</span>}
                  </p>
                  <p className="shared__tags">
                    <TagIcons c={members[i]} size={16} />
                    <span className="muted small">
                      {members[i].role.label} · {members[i].identity}
                    </span>
                  </p>
                  <dl className="shared__gear">
                    {[
                      ['Motive', MOTIVE_BY_ID[s.motive]?.name],
                      ['Implements', IMPLEMENT_BY_ID[s.impl]?.name],
                      ['Epiphany', EPIPHANY_BY_ID[s.epi]?.name],
                      [
                        'Substats',
                        cleanAddenda(s.addenda)
                          .map((a) => `${ADDENDUM_BY_ID[a.id].name} ${addendumValue(a.id, a.up)}`)
                          .join(' · ') || undefined,
                      ],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd className={v ? '' : 'muted'}>{v ?? 'Not picked'}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </article>
            ) : null,
          )}
        </div>
        <SynergyPanel
          result={teamSynergy(
            members,
            team.onField,
            team.slots.map((s) => s?.psyche),
          )}
        />
      </div>
      <TeamPress members={members} onField={team.onField} />
      <button className="btn" onClick={() => openDecoded(team, name)}>
        Save to my Team Files
      </button>
    </div>
  );
}
