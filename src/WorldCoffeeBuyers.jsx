import { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase';

export default function WorldCoffeeBuyers() {
  const [countries, setCountries] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [country, setCountry] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) { setLoading(false); return; }
      const [countryResult, buyerResult] = await Promise.all([
        supabase.from('coffee_buyer_countries').select('iso2,country_name,market_region,market_priority').eq('is_active', true).order('country_name'),
        supabase.from('coffee_buyer_directory').select('id,company_name,country_code,buyer_type,product_focus,website,source_name,source_url,source_year,verification_status,notes').eq('is_public', true).order('company_name').limit(1000),
      ]);
      if (!active) return;
      if (countryResult.error || buyerResult.error) setError(countryResult.error?.message || buyerResult.error?.message || 'Could not load the buyer directory.');
      setCountries(countryResult.data || []);
      setBuyers(buyerResult.data || []);
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return buyers.filter((buyer) => {
      const countryName = countries.find((item) => item.iso2 === buyer.country_code)?.country_name || buyer.country_code;
      return (country === 'all' || buyer.country_code === country) &&
        (!term || [buyer.company_name, buyer.buyer_type, countryName, ...(buyer.product_focus || [])].some((value) => String(value || '').toLowerCase().includes(term)));
    });
  }, [buyers, countries, country, search]);

  const countryCounts = useMemo(() => buyers.reduce((acc, buyer) => {
    acc[buyer.country_code] = (acc[buyer.country_code] || 0) + 1;
    return acc;
  }, {}), [buyers]);

  return (
    <section className="world-coffee-buyers section-wrap" id="world-coffee-buyers">
      <div className="section-head world-buyers-heading">
        <div><p className="eyebrow">MEA BOKO GLOBAL BUYER NETWORK</p><h2>Worldwide coffee buyers & importers</h2><p>Explore public reference companies by destination country. Register your business profile to join the MEA BOKO buyer network.</p></div>
        <div className="world-buyer-stat"><strong>{buyers.length}</strong><span>public reference companies</span><small>{countries.length} target markets</small></div>
      </div>
      <div className="world-buyer-note"><b>Directory quality notice</b><span>These are source-listed industry companies, not confirmed current purchase orders. Contact details are shown only when a company has published them and MEA BOKO has checked the source. Verify each company before trade.</span></div>
      <div className="world-buyer-filters">
        <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search company, country or coffee type…" aria-label="Search global coffee buyers" /></label>
        <select value={country} onChange={(event) => setCountry(event.target.value)} aria-label="Filter buyers by country"><option value="all">All countries</option>{countries.map((item) => <option key={item.iso2} value={item.iso2}>{item.country_name}{countryCounts[item.iso2] ? ' (' + countryCounts[item.iso2] + ')' : ''}</option>)}</select>
      </div>
      {error && <div className="notice error-notice" role="alert">{error}</div>}
      {!supabase && <div className="notice">Connect Supabase to load the global buyer database.</div>}
      {loading ? <div className="empty-market">Loading global buyer directory…</div> : filtered.length ? (
        <div className="world-buyer-grid">{filtered.map((buyer) => {
          const countryName = countries.find((item) => item.iso2 === buyer.country_code)?.country_name || buyer.country_code;
          return <article className="world-buyer-card" key={buyer.id}>
            <div className="world-buyer-card-top"><span className="world-buyer-country">{countryName}</span><span className="world-buyer-status">Source listed · verify</span></div>
            <h3>{buyer.company_name}</h3>
            <p>{buyer.buyer_type}</p>
            <div className="world-buyer-tags">{(buyer.product_focus || []).map((item) => <span key={item}>{item}</span>)}</div>
            <div className="world-buyer-links">{buyer.website && <a href={buyer.website} target="_blank" rel="noreferrer">Company website ↗</a>}<a href={buyer.source_url} target="_blank" rel="noreferrer">Source record ↗</a></div>
          </article>;
        })}</div>
      ) : <div className="empty-market"><h3>No companies in this filter yet</h3><p>MEA BOKO can add more public-source companies as country research is completed.</p></div>}
      <p className="world-buyer-foot">The International Coffee Organization provides country-level coffee trade, production and consumption statistics; its historical database and some extraction tools require membership or subscription. Company-level leads must be researched and verified separately.</p>
    </section>
  );
}
