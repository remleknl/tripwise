import { useState } from "react";

export default function SplitViewLayout({ sidebar, map, nav }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <section className="split-shell">
      <div className="split-map-background">{map}</div>

      {/* Desktop: sidebar overlay */}
      <div className="split-overlay">
        <aside className="split-sidebar">
          {nav && <div className="split-sidebar-nav">{nav}</div>}
          <div className="split-sidebar-scroll">{sidebar}</div>
        </aside>
      </div>

      {/* Mobile: bottom drawer */}
      <div className={`split-drawer-backdrop ${drawerOpen ? "is-open" : ""}`} onClick={() => setDrawerOpen(false)} />
      <div className={`split-drawer ${drawerOpen ? "is-open" : ""}`}>
        <button
          type="button"
          className="split-drawer-handle"
          aria-label={drawerOpen ? "Kapat" : "Planı göster"}
          onClick={() => setDrawerOpen((v) => !v)}
        >
          <span className="split-drawer-handle-bar" />
        </button>
        {nav && <div className="split-sidebar-nav">{nav}</div>}
        <div className="split-sidebar-scroll">{sidebar}</div>
      </div>
    </section>
  );
}
