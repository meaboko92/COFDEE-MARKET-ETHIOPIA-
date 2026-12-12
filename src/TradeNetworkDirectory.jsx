import { useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase.js';
import exporterLeads from './data/exporter-leads.json';

const groups = [
  { id: 'importers', title: 'Importers', description: 'International coffee buyers and importing companies', hint: 'Search importer, company, country or demand' },
  { id: 'exporters', title: 'Exporters', description: 'Ethiopian coffee exporters and export companies', hint: 'Search exporter, company, origin or product' },
  { id: 'suppliers', title: 'Suppliers & Producers', description: 'Farmers, cooperatives, washing stations and suppliers', hint: 'Search supplier, farm, cooperative or origin' },
  { id: 'marketers', title: 'Marketers', description: 'Coffee marketing companies and representatives', hint: 'Search marketer, company or market' },
  { id: 'brokers', title: 'Brokers & Agents', description: 'Coffee brokers, agents and intermediaries', hint: 'Search broker, agent, location or service' },
  { id: 'roasters', title: 'Roasters & Processors', description: 'Roasting, grinding, packaging and processing businesses', hint: 'Search roaster, processor or service' },
  { id: 'logistics', title: 'Logistics & Warehousing', description: 'Transport, freight, storage and warehouse services', hint: 'Search logistics provider or location' },
  { id: 'other', title: 'Other Trade Services', description: 'Quality labs, equipment, finance and other coffee services', hint: 'Search business or service' },
];

export default function TradeNetworkDirectory() {
  const [active, setActive] = useState('importers');
  const [queries, setQueries] = useState({});
  const [directoryRows, setDirectoryRows] = useState([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [directoryError, setDirectoryError] = useState('');
  const current = groups.find((group) => group.id === active);
  const term = (queries[active] || '').trim().toLowerCase();
  const exporterResults = useMemo(() => exporterLeads.filter((item) =>
    !term || [item.name, item.location, item.origins, item.products].some((value) => String(value || '').toLowerCase().includes(term))
  ), [term]);
  const isExporter = active === 'exporters';

  useEffect(() => {
    let cancelled = false;
    async function loadDirectory() {
      if (!isSupabaseConfigured || !supabase) { setDirectoryRows([]); return; }
      setDirectoryLoading(true);
      setDirectoryError('');
      let request = supabase.from('coffee_trade_directory_public').select('id,category,name,country,region,city,record_source').eq('category', active).order('name').limit(100);
      if (term) request = request.or(`name.ilike.%${term}%,country.ilike.%${term}%,region.ilike.%${term}%,city.ilike.%${term}%`);
      const { data, error } = await request;
      if (cancelled) return;
      if (error) { setDirectoryError('Directory records could not be loaded. Please try again later.'); setDirectoryRows([]); }
      else { setDirectoryRows(data || []); }
      setDirectoryLoading(false);
    }
    loadDirectory();
    return () => { cancelled = true; };
  }, [active, term]);

  return (
    <section className="trade-network section-wrap" id="trade-network">
      <div className="section-head">
        <div>
          <p className="eyebrow">MEA BOKO GLOBAL COFFEE NETWORK</p>
          <h2>Find trade partners</h2>
          <p>Search by business role. Each directory category has its own search.</p>
        </div>
        <a className="button button-gold" href="#suppliers">Register your business ↗</a>
      </div>
      <div className="trade-network-layout">
        <nav className="trade-category-list" aria-label="Trade network categories">
          {groups.map((group) => (
            <button key={group.id} type="button" className={active === group.id ? 'trade-category active' : 'trade-category'} onClick={() => setActive(group.id)} aria-pressed={active === group.id}>
              <span>{group.title}</span><span aria-hidden="true">›</span>
            </button>
          ))}
        </nav>
        <div className="trade-directory-panel">
          <h3>{current.title}</h3>
          <p>{current.description}</p>
          <label className="search-box trade-search"><span aria-hidden="true">⌕</span><input type="search" value={queries[active] || ''} onChange={(event) => setQueries((previous) => ({ ...previous, [active]: event.target.value }))} placeholder={current.hint} aria-label={'Search ' + current.title} /></label>
          <div className="trade-results">
            {directoryLoading && <p className="trade-result-count">Loading verified {current.title.toLowerCase()}…</p>}
            {directoryError && <p role="status" className="trade-result-count">{directoryError}</p>}
            {!directoryLoading && !directoryError && <p className="trade-result-count">{directoryRows.length} verified {current.title.toLowerCase()} in the MEA BOKO directory</p>}
            {directoryRows.map((item) => (
              <article className="exporter-card" key={item.id}>
                <div className="exporter-card-top"><span className="exporter-status">MEA BOKO verified</span></div>
                <h4>{item.name}</h4>
                <p>{[item.city, item.region, item.country].filter(Boolean).join(', ')}</p>
              </article>
            ))}
            {!directoryLoading && !directoryError && !directoryRows.length && <p className="empty-market">No verified {current.title.toLowerCase()} are published yet. Register your business to apply for directory approval.</p>}
            {isExporter && exporterResults.length > 0 && <div className="trade-result-count">Additional public exporter leads (not verified by MEA BOKO): {exporterResults.length}</div>}
          </div>}
        </div>
      </div>
      <style>{`
        .trade-network-layout{display:grid;grid-template-columns:minmax(210px, .75fr) minmax(0,2fr);gap:18px;align-items:start}
        .trade-category-list,.trade-directory-panel{background:#fff;border:1px solid #e0e6e8;border-radius:16px;padding:12px}
        .trade-category-list{display:grid;gap:6px}
        .trade-category{display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;padding:13px 12px;border:0;border-radius:10px;background:#f7f9f7;color:#203c32;font:inherit;font-weight:650;cursor:pointer}
        .trade-category.active{background:#e5f1e9;color:#07583d;outline:1px solid #b9d6c5}
        .trade-directory-panel h3{margin:4px 0 6px}.trade-directory-panel>p{color:#64748b}
        .trade-search{display:flex;gap:10px;align-items:center;padding:13px 14px;border:1px solid #d9e0e8;border-radius:12px;margin:16px 0}
        .trade-search input{border:0;outline:0;width:100%;min-width:0;font:inherit}
        .trade-results{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}
        .trade-result-count{grid-column:1/-1;font-size:13px;color:#64748b}
        .trade-results .exporter-card{border:1px solid #e2e8e5;border-radius:12px;padding:14px}
        .trade-results h4{margin:10px 0 6px}.trade-results p{margin:6px 0}
        .trade-empty{padding:22px;border:1px dashed #cbd5d1;border-radius:12px;background:#f8faf9}
        .trade-empty p{color:#64748b}
        @media(max-width:700px){.trade-network-layout{grid-template-columns:1fr}.trade-category-list{grid-template-columns:repeat(2,minmax(0,1fr))}.trade-category{font-size:13px;padding:11px 9px}}
      `}</style>
    </section>
  );
}
