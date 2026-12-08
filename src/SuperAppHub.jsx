const destinations = [
  { icon: '🛒', title: 'Marketplace', detail: 'Buy, sell, rent and lease', href: '#marketplace', action: 'Explore market' },
  { icon: '💼', title: 'Job Finder Mini App', detail: 'Search jobs, apply and recruit', href: '#job-finder', action: 'Explore jobs' },
  { icon: '🎓', title: 'General Training', detail: 'Export, cupping, business and more', href: '#training', action: 'Explore training' },
  { icon: '🏆', title: 'Creative Awards', detail: 'Celebrate talent and innovation', href: '#creative-awards', action: 'Explore awards', upcoming: true },
  { icon: '💍', title: 'Dating & Marriage', detail: 'Adults-only service · 18+', href: '#dating-marriage', action: 'View safety preview', upcoming: true },
  { icon: '🤝', title: 'MEAGRAM', detail: 'Professional and community network', href: '#meagram', action: 'Preview network', upcoming: true },
  { icon: '🚚', title: 'Logistics', detail: 'Transport, freight and warehousing', href: '#logistics-miniapp', action: 'Explore services', upcoming: true },
  { icon: '📦', title: 'Tender & Procurement', detail: 'Sourcing and supplier quotations', href: '#procurement-miniapp', action: 'Explore services', upcoming: true },
  { icon: '🏢', title: 'Business Services', detail: 'Consulting and brokerage directory', href: '#business-services', action: 'View roadmap', upcoming: true },
  { icon: '🧭', title: 'Tourism & Travel', detail: 'Destinations, hotels and guides', href: '#tourism', action: 'View roadmap', upcoming: true },
  { icon: '💻', title: 'Freelance & Skills', detail: 'Projects and professional portfolios', href: '#freelance', action: 'View roadmap', upcoming: true },
  { icon: '🎪', title: 'Events & Exhibitions', detail: 'Trade fairs and event directory', href: '#events', action: 'View roadmap', upcoming: true },
  { icon: '🎧', title: 'Help & Support', detail: 'Support tickets and AI assistance', href: '#support', action: 'View roadmap', upcoming: true },
  { icon: '📊', title: 'Business Intelligence', detail: 'Reports and market insights', href: '#intelligence', action: 'View roadmap', upcoming: true },
  { icon: '🌾', title: 'Agriculture Exchange', detail: 'Agricultural goods and farm inputs', href: '#agriculture', action: 'View roadmap', upcoming: true },
  { icon: '⛏️', title: 'Industrial & Mining', detail: 'Industrial services and equipment', href: '#industrial-mining', action: 'View roadmap', upcoming: true },
];

export default function SuperAppHub() {
  return (
    <section className="super-app-hub" aria-label="MEA BOKO app services">
      <div className="super-app-hub-heading">
        <span>ONE ACCOUNT · CONNECTED SERVICES</span>
        <strong>Explore MEA BOKO</strong>
      </div>
      <div className="super-app-hub-grid">
        {destinations.map((item) => (
          <a className="super-app-tile" href={item.href} key={item.title}>
            <span className="super-app-tile-icon" aria-hidden="true">{item.icon}</span>
            <span className="super-app-tile-copy">
              <strong>{item.title}{item.upcoming && <small className="super-app-status">In development</small>}</strong>
              <small>{item.detail}</small>
            </span>
            <span className="super-app-tile-action">{item.action} ↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}
