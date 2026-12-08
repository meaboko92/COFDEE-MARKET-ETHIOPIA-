const expansionServices = [
  { id: 'logistics', icon: '🚚', name: 'MEA BOKO Logistics', priority: 'Phase 1', summary: 'Connect cargo owners, transport providers, warehouses and delivery services.', features: ['Transport and freight requests', 'Delivery and shipment status', 'Warehouse and storage directory', 'Provider profiles and service quotes'] },
  { id: 'procurement', icon: '📦', name: 'Tender & Procurement', priority: 'Phase 1', summary: 'A business-to-business space for sourcing, quotations and procurement opportunities.', features: ['Tender and sourcing notices', 'Requests for quotation', 'Supplier responses', 'Procurement status tracking'] },
  { id: 'business-services', icon: '🏢', name: 'Business Services', priority: 'Phase 1', summary: 'A directory for business support, brokerage and professional services.', features: ['Business service directory', 'Broker and consultant profiles', 'Service requests and quotations', 'Business guidance resources'] },
  { id: 'tourism', icon: '🧭', name: 'Tourism & Travel', priority: 'Phase 2', summary: 'Discover destinations, accommodation, guides and travel service providers.', features: ['Destination and attraction listings', 'Hotel and tour directory', 'Guide and travel service profiles', 'Travel enquiry requests'] },
  { id: 'freelance', icon: '💻', name: 'Freelance & Skills', priority: 'Phase 2', summary: 'Connect clients with independent professionals and creative service providers.', features: ['Freelance project listings', 'Skill and portfolio profiles', 'Client proposals', 'Work progress and feedback'] },
  { id: 'events', icon: '🎪', name: 'Events & Exhibitions', priority: 'Phase 2', summary: 'Organise and discover trade fairs, conferences, exhibitions and community events.', features: ['Event calendar and directory', 'Organiser pages', 'Registration and attendance', 'Exhibitor and sponsor enquiries'] },
  { id: 'support', icon: '🎧', name: 'Help & Support', priority: 'Phase 1', summary: 'One place for customer questions, support requests and service updates.', features: ['Support ticket submissions', 'FAQ and help centre', 'Ticket status updates', 'Central AI assistance with human escalation'] },
  { id: 'intelligence', icon: '📊', name: 'Business Intelligence', priority: 'Phase 2', summary: 'Business reports and market insights for authorised users.', features: ['Marketplace activity summaries', 'Market price and trend reports', 'Business performance dashboards', 'Exportable reports with source labels'] },
  { id: 'agriculture', icon: '🌾', name: 'Agriculture Exchange', priority: 'Phase 1', summary: 'Separate listings for agricultural products, farm inputs and equipment beyond coffee.', features: ['Grains, pulses, livestock and produce categories', 'Farm inputs and equipment listings', 'Buyer and supplier enquiries', 'Origin, quality and availability details'] },
  { id: 'industrial-mining', icon: '⛏️', name: 'Industrial & Mining Exchange', priority: 'Phase 2', summary: 'A business directory and enquiry marketplace for industrial services, equipment and lawful mineral trade.', features: ['Industrial equipment and service listings', 'Mining service providers', 'Verified business enquiries', 'Compliance and provenance information'] },
];

export default function ExpansionMiniApps() {
  return (
    <section className="expansion-miniapps section-wrap" id="mea-boko-expansion">
      <div className="expansion-heading">
        <p className="eyebrow">MEA BOKO SUPER APP · EXPANSION ROADMAP</p>
        <h2>More services. One connected marketplace.</h2>
        <p>Each service has its own category and future workspace, while using shared account access, permissions, notifications and approved integrations.</p>
      </div>
      <div className="expansion-grid">
        {expansionServices.map((service) => (
          <article className="expansion-card" id={service.id} key={service.id}>
            <div className="expansion-card-top"><span>{service.icon}</span><small>{service.priority}</small></div>
            <h3>{service.name}</h3>
            <p>{service.summary}</p>
            <ul>{service.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
            <span className="expansion-status">Planned · Not yet active</span>
          </article>
        ))}
      </div>
      <div className="expansion-platform-rule">
        <strong>Shared MEA BOKO foundation</strong>
        <p>One account and profile · shared database with separate permissions · unified notifications · Central AI assistance · MEA BOKO Pay integration when approved · one administration dashboard.</p>
        <small>Existing apps, databases, automations and integrations remain in place. Any rebuild or replacement requires your prior notification and approval.</small>
      </div>
    </section>
  );
}
