import { useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase.js';
import exporterLeads from './data/exporter-leads.json';

const groups = [
  { id: 'importers', value: 'importer', title: 'Importers', description: 'International coffee buyers and importing companies', hint: 'Search importer, company, country or demand' },
  { id: 'exporters', value: 'exporter', title: 'Exporters', description: 'Ethiopian coffee exporters and export companies', hint: 'Search exporter, company, origin or product' },
  { id: 'suppliers', value: 'supplier', title: 'Suppliers & Producers', description: 'Farmers, cooperatives, washing stations and suppliers', hint: 'Search supplier, farm, cooperative or origin' },
  { id: 'marketers', value: 'marketer', title: 'Marketers', description: 'Coffee marketing companies and representatives', hint: 'Search marketer, company or market' },
  { id: 'brokers', value: 'broker', title: 'Brokers & Agents', description: 'Coffee brokers, agents and intermediaries', hint: 'Search broker, agent, location or service' },
  { id: 'roasters', value: 'roaster', title: 'Roasters & Processors', description: 'Roasting, grinding, packaging and processing businesses', hint: 'Search roaster, processor or service' },
  { id: 'logistics', value: 'logistics', title: 'Logistics & Warehousing', description: 'Transport, freight, storage and warehouse services', hint: 'Search logistics provider or location' },
  { id: 'other', value: 'other', title: 'Other Trade Services', description: 'Quality labs, equipment, finance and other coffee services', hint: 'Search business or service' },
];

export default function TradeNetworkDirectory() {
  const [active, setActive] = useState('importers');
  const [queries, setQueries] = useState({});
  const [directoryRows, setDirectoryRows] = useState([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [directoryError, setDirectoryError] = useState('');
  const [registerOpen, setRegisterOpen] = useState(false);
  const [registerBusy, setRegisterBusy] = useState(false);
  const [registerMessage, setRegisterMessage] = useState('');
  const [registerError, setRegisterError] = useState('');
  const current = groups.find((group) => group.id === active) || groups[0];
  const term = (queries[active] || '').trim().toLowerCase();
  const exporterResults = useMemo(() => exporterLeads.filter((item) =>
    !term || [item.name, item.location, item.origins, item.products].some((value) => String(value || '').toLowerCase().includes(term))
  ), [term]);
  const isExporter = active === 'exporters';

  useEffect(() => {
    let cancelled = false;
    async function loadDirectory() {
      if (!isSupabaseConfigured || !supabase) { setDirectoryRows([]); setDirectoryLoading(false); return; }
      setDirectoryLoading(true);
      setDirectoryError('');
      let request = supabase.from('coffee_trade_directory_public')
        .select('id,category,name,country,region,city,record_source')
        .eq('category', current.value).order('name').limit(100);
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

  async function submitBusiness(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    if (!supabase) { setRegisterError('The MEA BOKO database is not connected.'); return; }
    const form = new FormData(formElement);
    const businessName = String(form.get('business_name') || '').trim();
    const businessType = String(form.get('business_type') || '');
    const country = String(form.get('country') || 'Ethiopia').trim();
    if (!businessName || !businessType || !country) {
      setRegisterError('Complete the business name, category and country.');
      return;
    }
    setRegisterBusy(true);
    setRegisterError('');
    setRegisterMessage('');
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData?.user) {
        setRegisterError('Please sign in to your MEA BOKO account before registering a business. Your application will remain private until approved.');
        return;
      }
      const { error } = await supabase.from('businesses').insert({
        owner_id: authData.user.id,
        business_name: businessName,
        business_type: businessType,
        registration_number: String(form.get('registration_number') || '').trim() || null,
        country,
        region: String(form.get('region') || '').trim() || null,
        city: String(form.get('city') || '').trim() || null,
        phone: String(form.get('phone') || '').trim() || null,
        email: String(form.get('email') || '').trim() || null,
        verification_status: 'pending',
      });
      if (error) throw error;
      setRegisterMessage('Your business application has been received. It will appear in the public directory only after MEA BOKO verifies it.');
      formElement.reset();
    } catch (error) {
      setRegisterError(error?.message || 'Your business application could not be submitted. Please try again.');
    } finally {
      setRegisterBusy(false);
    }
  }

  return (
    <section className="trade-network section-wrap" id="trade-network">
      <div className="section-head">
        <div>
          <p className="eyebrow">MEA BOKO GLOBAL COFFEE NETWORK</p>
          <h2>Business directory</h2>
          <p>Find Ethiopian and international coffee trade partners by business category.</p>
        </div>
        <button className="button button-gold" type="button" onClick={() => { setRegisterOpen((open) => !open); setRegisterError(''); }}>
          {registerOpen ? 'Close registration' : 'Register your business ↗'}
        </button>
      </div>

      {registerOpen && (
        <form className="trade-registration" onSubmit={submitBusiness}>
          <div><p className="eyebrow">JOIN THE NETWORK</p><h3>Business directory registration</h3><p>Your application is private while pending. Only businesses approved by MEA BOKO appear in public search.</p></div>
          {registerError && <p className="trade-form-message error" role="alert">{registerError}</p>}
          {registerMessage && <p className="trade-form-message success" role="status">{registerMessage}</p>}
          <div className="trade-form-grid">
            <label>Business name *<input name="business_name" required maxLength="160" placeholder="Registered business name" /></label>
            <label>Business category *<select name="business_type" defaultValue={current.value} required>{groups.map((group) => <option value={group.value} key={group.id}>{group.title}</option>)}</select></label>
            <label>Country *<input name="country" required defaultValue="Ethiopia" maxLength="100" /></label>
            <label>Region / State<input name="region" maxLength="100" placeholder="Oromia, Sidama, etc." /></label>
            <label>City<input name="city" maxLength="100" placeholder="City or town" /></label>
            <label>Business registration number<input name="registration_number" maxLength="100" placeholder="Optional" /></label>
            <label>Business email<input name="email" type="email" maxLength="254" placeholder="Business email (private)" /></label>
            <label>Phone / WhatsApp<input name="phone" type="tel" maxLength="40" placeholder="Business phone (private)" /></label>
          </div>
          <p className="trade-privacy-note">Contact details and registration numbers are not shown in the public directory. Do not upload passwords or payment information.</p>
          <button className="button button-dark" type="submit" disabled={registerBusy}>{registerBusy ? 'Submitting application…' : 'Submit for MEA BOKO review ↗'}</button>
        </form>
      )}

      <div className="trade-network-layout">
        <nav className="trade-category-list" aria-label="Trade network categories">
          {groups.map((group) => (
            <button key={group.id} type="button" className={active === group.id ? 'trade-category active' : 'trade-category'} onClick={() => setActive(group.id)} aria-pressed={active === group.id}>
              <span>{group.title}</span><span aria-hidden="true">{active === group.id ? '●' : '›'}</span>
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
                <div className="exporter-card-top"><span className="exporter-status">✓ MEA BOKO verified</span></div>
                <h4>{item.name}</h4>
                <p>{[item.city, item.region, item.country].filter(Boolean).join(', ')}</p>
              </article>
            ))}
            {!directoryLoading && !directoryError && !directoryRows.length && <p className="empty-market">No verified {current.title.toLowerCase()} are published yet. Register your business to apply for directory approval.</p>}
            {isExporter && exporterResults.length > 0 && (
              <div className="trade-leads">
                <h4>Public exporter reference leads</h4>
                <p>These names come from a public directory and have not been verified by MEA BOKO. Confirm current licence and contact details independently.</p>
                {exporterResults.map((item) => (
                  <article className="trade-lead-card" key={item.id}>
                    <div><strong>{item.name}</strong><span>{item.location}</span><small>{item.licenceStatus}</small></div>
                    <a href={item.sourceUrl} target="_blank" rel="noreferrer">Source ↗</a>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
        .trade-network-layout{display:grid;grid-template-columns:minmax(210px,.75fr) minmax(0,2fr);gap:18px;align-items:start}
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
        .trade-registration{margin:0 0 22px;padding:20px;border:1px solid #dce5df;border-radius:16px;background:#fff;display:grid;gap:14px}
        .trade-registration h3{margin:0 0 6px}.trade-registration p{margin:4px 0;color:#64748b}
        .trade-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
        .trade-form-grid label{display:grid;gap:6px;font-size:13px;font-weight:650;color:#203c32}
        .trade-form-grid input,.trade-form-grid select{width:100%;box-sizing:border-box;padding:12px;border:1px solid #d9e0e8;border-radius:10px;background:#fff;font:inherit}
        .trade-privacy-note{font-size:12px!important}
        .trade-form-message{padding:12px;border-radius:10px}.trade-form-message.error{background:#fff1f0;color:#9b2922}.trade-form-message.success{background:#edf8ef;color:#17633c}
        .trade-leads{grid-column:1/-1;display:grid;gap:9px}.trade-leads>p{font-size:13px;color:#64748b}
        .trade-lead-card{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:12px;border:1px solid #e2e8e5;border-radius:10px}
        .trade-lead-card div{display:grid;gap:3px}.trade-lead-card span,.trade-lead-card small{font-size:12px;color:#64748b}
        .trade-lead-card a{white-space:nowrap;color:#07583d;font-weight:650}
        @media(max-width:700px){.trade-network-layout{grid-template-columns:1fr}.trade-category-list{grid-template-columns:repeat(2,minmax(0,1fr))}.trade-category{font-size:13px;padding:11px 9px}.trade-form-grid{grid-template-columns:1fr}.trade-lead-card{align-items:flex-start;flex-direction:column}}
      `}</style>
    </section>
  );
}
