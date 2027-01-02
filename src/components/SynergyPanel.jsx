// The team's synergy score with its checks, shown beside a Team File.
export default function SynergyPanel({ result }) {
  const { score, grade, checks } = result;
  return (
    <section className="panel synergy">
      <h2>
        Synergy <small>rule of thumb</small>
      </h2>
      {checks.length ? (
        <>
          <div className="synergy__head">
            <span className={`synergy__grade synergy__grade--${grade}`}>{grade}</span>
            <div className="meter" role="img" aria-label={`Synergy ${score} of 100`}>
              <span style={{ width: `${score}%` }} />
            </div>
            <b>{score}</b>
          </div>
          <ul className="checks">
            {checks.map((c, i) => (
              <li key={i} className={`check check--${c.ok ? 'ok' : c.warn ? 'warn' : 'tip'}`}>
                {c.text}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="muted">Add characters to score the team.</p>
      )}
    </section>
  );
}
