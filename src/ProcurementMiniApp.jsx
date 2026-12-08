const procurementTypes = [
  { icon: '📢', title: 'Tender Notices', detail: 'Discover public and private procurement opportunities.' },
  { icon: '📝', title: 'Request for Quotation', detail: 'Publish a request and invite supplier quotations.' },
  { icon: '🏭', title: 'Supplier Directory', detail: 'Find suppliers by product, service and location.' },
  { icon: '📋', title: 'Bid Submissions', detail: 'Organise proposal documents and submission status.' },
  { icon: '🔎', title: 'Sourcing Requests', detail: 'Help buyers source goods, equipment and services.' },
  { icon: '🤝', title: 'Buyer-Supplier Matching', detail: 'Connect verified businesses for procurement enquiries.' },
];

export default function ProcurementMiniApp() {
  return (
    <section className="procurement-miniapp section-wrap" id="procurement-miniapp">
      <div className="procurement-miniapp-hero">
        <p className="eyebrow">MEA BOKO · TENDER & PROCUREMENT</p>
        <h2>Source better. Trade with confidence.</h2>
        <p>A business procurement workspace for tender notices, sourcing requests, supplier discovery and quotations.</p>
        <span className="procurement-preview-label">PROCUREMENT PREVIEW · NOT YET LIVE</span>
      </div>
      <div className="procurement-miniapp-heading">
        <p className="eyebrow">PROCUREMENT WORKSPACE</p>
        <h3>From sourcing to supplier response</h3>
      </div>
      <div className="procurement-service-grid">
        {procurementTypes.map((item) => (
          <article key={item.title}><span aria-hidden="true">{item.icon}</span><h4>{item.title}</h4><p>{item.detail}</p></article>
        ))}
      </div>
      <div className="procurement-safety-note">
        <strong>Fair and transparent procurement</strong>
        <p>Planned safeguards include verified business accounts, clear deadlines, audit trails, conflict-of-interest declarations and equal access to published tender information.</p>
        <small>Tender publication, bid submission, supplier verification and award decisions are not enabled. MEA BOKO does not guarantee a tender or contract award.</small>
      </div>
    </section>
  );
}
