const ICONS = {
  route: (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="40" r="6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="40" cy="12" r="6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M18 40 C28 40 24 12 34 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="4 4"/>
    </svg>
  ),
  plan: (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="10" width="36" height="32" rx="5" stroke="currentColor" strokeWidth="2.5"/>
      <path d="M17 10V8M35 10V8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M8 20h36" stroke="currentColor" strokeWidth="2"/>
      <circle cx="19" cy="31" r="2.5" fill="currentColor"/>
      <circle cx="26" cy="31" r="2.5" fill="currentColor"/>
      <circle cx="33" cy="31" r="2.5" fill="currentColor"/>
    </svg>
  ),
  favorite: (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M26 40s-16-10-16-22a10 10 0 0 1 16-8 10 10 0 0 1 16 8c0 12-16 22-16 22z" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  place: (
    <svg width="52" height="52" viewBox="0 0 52 52" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M26 8C19.4 8 14 13.4 14 20c0 10 12 24 12 24s12-14 12-24c0-6.6-5.4-12-12-12z" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="26" cy="20" r="4" stroke="currentColor" strokeWidth="2.5"/>
    </svg>
  ),
};

export default function EmptyState({ icon = "plan", title, description, action }) {
  return (
    <div className="empty-state-illustrated">
      <div className="empty-state-icon">{ICONS[icon] ?? ICONS.plan}</div>
      {title && <strong className="empty-state-title">{title}</strong>}
      {description && <p className="empty-state-description">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
