import { useMemo, useState } from 'react';
import exporterLeads from './data/exporter-leads.json';

export default function ExporterDirectory() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return exporterLeads.filter((item) => {
      const matchesSearch = !term || [item.name, item.location, item.origins, item.products].some((value) => String(value || '').toLowerCase().includes(term));
      const matchesStatus = status === 'all' || (status === 'unverified' && item.licenceStatus.startsWith('Unverified'));
      return matchesSearch && matchesStatus;
    });
  }, [search, status]);

  return (
    <section className="exporter-directory section-wrap" id="exporters">
      <div className="section-head">
        <div>
          <p className="eyebrow">ETHIOPIAN EXPORT NETWORK</p>
          <h2>Coffee exporter directory</h2>
          <p>Explore public directory leads and connect with MEA BOKO to request introductions.</p>
        </div>
        <a className="button button-gold" href="#suppliers">Register your business <span>↗</span></a>
      </div>
      <div className="exporter-summary">
        <div><strong>{exporterLeads.length}</strong><span>directory leads</span></div>
        <div><strong>0</strong><span>licences verified by MEA BOKO</span></div>
        <div><strong>Open</strong><span>for exporter applications</span></div>
      </div>
      <div className="exporter-controls">
        <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search exporter or company…" aria-label="Search exporters" /></label>
        <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Verification status">
          <option value="all">All verification statuses</option>
          <option value="unverified">Unverified leads</option>
        </select>
      </div>
      <div className="exporter-grid">
        {filtered.map((item) => (
          <article className="exporter-card" key={item.id}>
            <div className="exporter-card-top"><span className="exporter-number">#{String(item.id).padStart(2, '0')}</span><span className="exporter-status">Unverified lead</span></div>
            <h3>{item.name}</h3>
            <p className="exporter-location">⌖ {item.location}</p>
            <dl>
              <div><dt>Coffee origins</dt><dd>{item.origins}</dd></div>
              <div><dt>Products / capacity</dt><dd>{item.products}</dd></div>
              <div><dt>Licence</dt><dd>{item.licenceStatus}</dd></div>
            </dl>
            <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="exporter-source">View public source ↗</a>
          </article>
        ))}
      </div>
      {!filtered.length && <div className="empty-market"><h3>No exporters match your search</h3><p>Try another company name or clear the filters.</p><button className="button button-dark" onClick={() => { setSearch(''); setStatus('all'); }}>Clear filters</button></div>}
      <p className="exporter-disclaimer">Important: these are preliminary public-directory leads, not confirmed active exporters. MEA BOKO has not verified their current export licences, contact details, capacity, certifications or coffee availability. Confirm all details directly and request current official documentation before trading or publishing a company as verified.</p>
    </section>
  );
}
