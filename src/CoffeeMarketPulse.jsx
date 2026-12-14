import './CoffeeMarketPulse.css';

export default function CoffeeMarketPulse({ listings = [], origins = [], dbMessage = '' }) {
  const verifiedSuppliers = new Set(
    listings.filter((item) => item.supplierVerified && item.supplier_id).map((item) => item.supplier_id),
  ).size;
  const activeOrigins = origins.filter((item) => item.origin_level === 'origin').length;
  const isConnected = dbMessage.startsWith('Connected');

  return (
    <section className="coffee-market-pulse" aria-label="Coffee marketplace overview">
      <div className="coffee-pulse-inner">
        <div className="coffee-pulse-heading">
          <div>
            <p className="coffee-pulse-kicker">MEA BOKO MARKETPLACE</p>
            <h2>Trade Ethiopian coffee with confidence.</h2>
            <p>Discover available lots, connect with suppliers and explore sourcing opportunities across Ethiopia.</p>
          </div>
          <span className={'coffee-pulse-status ' + (isConnected ? 'is-connected' : '')} role="status">
            <i />{isConnected ? 'Live marketplace data' : dbMessage || 'Marketplace status'}
          </span>
        </div>

        <div className="coffee-pulse-stats">
          <article><strong>{listings.length.toLocaleString()}</strong><span>Approved coffee listings</span></article>
          <article><strong>{activeOrigins.toLocaleString()}</strong><span>Listed coffee origins</span></article>
          <article><strong>{verifiedSuppliers.toLocaleString()}</strong><span>Verified listed suppliers</span></article>
        </div>

        <div className="coffee-pulse-actions">
          <a className="coffee-pulse-action action-primary" href="#marketplace"><span>☕</span><b>Find coffee</b><small>Browse approved lots and availability</small><em>Explore listings ↗</em></a>
          <a className="coffee-pulse-action" href="#suppliers"><span>🌱</span><b>Join as a supplier</b><small>Apply as a producer, cooperative or exporter</small><em>Register your business ↗</em></a>
          <a className="coffee-pulse-action" href="#world-coffee-buyers"><span>🌍</span><b>Connect with buyers</b><small>Explore international buyer connections</small><em>Open global network ↗</em></a>
        </div>
        <p className="coffee-pulse-note">Marketplace figures are read from approved listings and active origin records. Supplier verification is shown only where a listing has a matching verification record.</p>
      </div>
    </section>
  );
}
