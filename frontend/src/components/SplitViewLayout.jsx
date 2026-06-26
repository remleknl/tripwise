export default function SplitViewLayout({ sidebar, map }) {
  return (
    <section className="split-shell">
      <div className="split-map-background">{map}</div>
      <div className="split-overlay">
        <aside className="split-sidebar">
          <div className="split-sidebar-scroll">{sidebar}</div>
        </aside>
      </div>
    </section>
  );
}
