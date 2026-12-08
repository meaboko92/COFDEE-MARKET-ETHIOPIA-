const serviceTypes = [
  { icon: '🚛', title: 'Road Transport', detail: 'Local and intercity goods transport.' },
  { icon: '📦', title: 'Freight & Cargo', detail: 'Domestic and international freight enquiries.' },
  { icon: '🏬', title: 'Warehousing', detail: 'Storage, handling and inventory service providers.' },
  { icon: '🚚', title: 'Last-mile Delivery', detail: 'Delivery services for businesses and customers.' },
  { icon: '🚜', title: 'Heavy Equipment Transport', detail: 'Specialised transport for machinery and equipment.' },
  { icon: '🧾', title: 'Logistics Support', detail: 'Dispatch, documentation and shipment coordination.' },
];

export default function LogisticsMiniApp() {
  return (
    <section className="logistics-miniapp section-wrap" id="logistics-miniapp">
      <div className="logistics-miniapp-hero">
        <p className="eyebrow">MEA BOKO · LOGISTICS MINI APP</p>
        <h2>Move goods. Connect markets.</h2>
        <p>Connect businesses with transport, freight, storage and delivery service providers across Ethiopia and beyond.</p>
        <span className="logistics-preview-label">SERVICE DIRECTORY PREVIEW · NOT YET LIVE</span>
      </div>
      <div className="logistics-miniapp-heading">
        <p className="eyebrow">SERVICE CATEGORIES</p>
        <h3>Logistics services in one place</h3>
      </div>
      <div className="logistics-service-grid">
        {serviceTypes.map((service) => (
          <article key={service.title}>
            <span aria-hidden="true">{service.icon}</span>
            <h4>{service.title}</h4>
            <p>{service.detail}</p>
          </article>
        ))}
      </div>
      <div className="logistics-roadmap-note">
        <strong>Planned next capabilities</strong>
        <p>Transporter onboarding · business verification · shipment requests · quote comparison · status updates · proof of delivery · support tickets.</p>
        <small>Live booking, tracking, payments and provider registration are not enabled yet. No transport bookings or payments are being accepted through this preview.</small>
      </div>
    </section>
  );
}
