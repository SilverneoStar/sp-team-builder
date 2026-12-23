// A case folder: one section open at a time, picked with overlapping file tabs
// along the top, so a long page doesn't need scrolling. Each tab has its own
// address (#/<view>/<tab>), so tabs can be linked and the back button works.

/** tabs: [{ id, label, count?, body }]. active: the tab id from the address. */
export default function FileTabs({ view, label, tabs, active }) {
  const open = tabs.find((t) => t.id === active) ?? tabs[0];
  return (
    <div className="folder">
      <nav className="folder__tabs" aria-label={label} style={{ '--n': tabs.length }}>
        {tabs.map((t, i) => (
          <a
            key={t.id}
            href={`#/${view}/${t.id}`}
            className={`folder__tab ${t === open ? 'folder__tab--on' : ''}`}
            aria-current={t === open ? 'page' : undefined}
            style={{ zIndex: t === open ? tabs.length + 1 : tabs.length - i }}
          >
            <span>
              {t.label}
              {t.count != null && <small>{t.count}</small>}
            </span>
          </a>
        ))}
      </nav>
      <div className="folder__body">
        <div className="folder__sheet" key={open.id}>
          {open.body}
        </div>
      </div>
    </div>
  );
}
