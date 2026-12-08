import { useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import './styles.css';

const groups = [
  { value: 'gemstone', label: 'Gemstone' },
  { value: 'industrial_mineral', label: 'Industrial mineral' },
  { value: 'mining_service', label: 'Mining service' },
  { value: 'equipment', label: 'Equipment' },
];
const money = (value, currency) => value === null || value === undefined || value === '' ? 'Price on request' : `${Number(value).toLocaleString()} ${currency || 'ETB'}`;

export default function MiningApp() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('all');
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(null);
  const [showForm, setShowForm] = useState(false);

  async function loadListings() {
    if (!supabase) { setLoading(false); setError('The marketplace database is not configured.'); return; }
    setLoading(true);
    const { data, error: queryError } = await supabase.from('mining_listings')
      .select('id,commodity_group,mineral_name,title,description,country,region,locality,quantity,unit,indicative_price,currency,market_scope,quality_details,origin_declaration,created_at')
      .eq('status', 'approved').order('created_at', { ascending: false }).limit(100);
    if (queryError) setError(queryError.message);
    else setListings(data || []);
    setLoading(false);
  }

  async function loadAccount() {
    if (!supabase) { setAuthReady(true); return; }
    const { data } = await supabase.auth.getUser();
    const currentUser = data?.user || null;
    setUser(currentUser);
    if (currentUser) {
      const { data: businesses } = await supabase.from('businesses')
        .select('id,name,verification_status')
        .eq('owner_id', currentUser.id)
        .eq('verification_status', 'verified')
        .limit(1);
      setBusiness(businesses?.[0] || null);
    } else setBusiness(null);
    setAuthReady(true);
  }

  useEffect(() => {
    loadListings();
    loadAccount();
    if (!supabase) return undefined;
    const { data: listener } = supabase.auth.onAuthStateChange(() => { loadAccount(); });
    return () => listener.subscription.unsubscribe();
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return listings.filter((item) => {
      const matchesGroup = group === 'all' || item.commodity_group === group;
      const haystack = [item.title, item.mineral_name, item.description, item.region, item.locality, item.country].join(' ').toLowerCase();
      return matchesGroup && (!term || haystack.includes(term));
    });
  }, [listings, search, group]);

  async function submitListing(event) {
    event.preventDefault();
    setError(''); setNotice('');
    if (!supabase || !user || !business) { setError('Sign in with a verified MEA BOKO business account to submit a listing.'); return; }
    const form = new FormData(event.currentTarget);
    const payload = {
      business_id: business.id, owner_id: user.id,
      commodity_group: String(form.get('commodity_group')),
      mineral_name: String(form.get('mineral_name')).trim(),
      title: String(form.get('title')).trim(),
      description: String(form.get('description')).trim(),
      country: String(form.get('country') || 'Ethiopia').trim(),
      region: String(form.get('region') || '').trim() || null,
      locality: String(form.get('locality') || '').trim() || null,
      quantity: form.get('quantity') ? Number(form.get('quantity')) : null,
      unit: String(form.get('unit') || '') || null,
      indicative_price: form.get('indicative_price') ? Number(form.get('indicative_price')) : null,
      currency: String(form.get('currency') || 'ETB'),
      market_scope: String(form.get('market_scope') || 'domestic'),
      quality_details: String(form.get('quality_details') || '').trim() || null,
      origin_declaration: String(form.get('origin_declaration') || '').trim() || null,
      status: 'pending',
    };
    if (payload.description.length < 20) { setError('Please provide at least 20 characters describing the product or service.'); return; }
    setBusy(true);
    const { error: insertError } = await supabase.from('mining_listings').insert(payload);
    setBusy(false);
    if (insertError) { setError(insertError.message); return; }
    setNotice('Listing submitted for review. It will not appear publicly until an administrator approves it.');
    event.currentTarget.reset();
    setShowForm(false);
  }

  async function submitInquiry(event) {
    event.preventDefault();
    if (!supabase || !selected) return;
    setBusy(true); setError(''); setNotice('');
    const form = new FormData(event.currentTarget);
    const { error: insertError } = await supabase.from('mining_inquiries').insert({
      listing_id: selected.id,
      sender_id: user?.id || null,
      contact_name: String(form.get('contact_name') || '').trim(),
      contact_email: String(form.get('contact_email') || '').trim(),
      contact_phone: String(form.get('contact_phone') || '').trim() || null,
      message: String(form.get('message') || '').trim(),
    });
    setBusy(false);
    if (insertError) { setError(insertError.message); return; }
    setNotice('Your inquiry has been submitted to MEA BOKO.');
    setSelected(null);
  }

  return <main className="mining-app">
    <header className="mining-top"><a className="mining-brand" href="./b2b.html"><span>MB</span><b>MEA BOKO<small>MINING</small></b></a><nav><a href="./b2b.html">B2B Home</a><a href="./">Coffee</a><a href="./sell-rent.html">Sell & Rent</a><a href="./mea-pay.html">MEA PAY</a></nav></header>
    <section className="mining-hero"><div><p className="mining-kicker">GEMSTONES · INDUSTRIAL MINERALS · BUSINESS SERVICES</p><h1>MEA BOKO<br/><em>MINING</em></h1><p>Connect with verified businesses, explore mineral opportunities and submit trade inquiries through one Ethiopian B2B marketplace.</p><div className="mining-hero-actions"><a href="#mining-market" className="mining-primary">Explore listings ↓</a><button onClick={() => { setShowForm(v => !v); setNotice(''); setError(''); }} className="mining-secondary">Submit a listing +</button></div></div><div className="mining-hero-art" aria-hidden="true"><span>💎</span><span>⛏️</span><span>◈</span></div></section>
    <section className="mining-trust"><b>VERIFICATION FIRST</b><span>New listings are reviewed before publication.</span><span>Business and mineral documents remain private.</span><span>Export eligibility must be confirmed with the relevant authorities.</span></section>
    <section className="mining-content" id="mining-market">
      <div className="mining-heading"><div><p className="mining-kicker">MARKETPLACE</p><h2>Mineral opportunities</h2><p>Only approved listings are displayed publicly.</p></div><button onClick={loadListings} className="mining-refresh">↻ Refresh</button></div>
      <div className="mining-filters"><input aria-label="Search minerals" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search opal, quartz, region, service…"/><select aria-label="Filter category" value={group} onChange={e => setGroup(e.target.value)}><option value="all">All categories</option>{groups.map(g => <option key={g.value} value={g.value}>{g.label}</option>)}</select></div>
      {loading ? <p className="mining-empty">Loading approved listings…</p> : error && !selected ? <p className="mining-error">{error}</p> : filtered.length === 0 ? <div className="mining-empty"><b>No approved listings yet</b><span>When the first listings pass review, they will appear here.</span></div> : <div className="mining-listings">{filtered.map(item => <article className="mining-card" key={item.id}><div className="mining-card-top"><span>{groups.find(g => g.value === item.commodity_group)?.label || 'Mineral listing'}</span><small>{item.market_scope === 'export' ? 'Export market' : item.market_scope === 'both' ? 'Domestic & export' : 'Domestic market'}</small></div><h3>{item.title}</h3><p>{item.description}</p><div className="mining-facts"><span>{item.mineral_name}</span><span>{[item.locality,item.region,item.country].filter(Boolean).join(', ')}</span>{item.quantity && <span>{Number(item.quantity).toLocaleString()} {item.unit || ''}</span>}</div>{item.quality_details && <p className="mining-quality"><b>Quality details:</b> {item.quality_details}</p>}<div className="mining-card-bottom"><strong>{money(item.indicative_price,item.currency)}</strong><button onClick={() => {setSelected(item);setError('');setNotice('');}}>Contact supplier ↗</button></div></article>)}</div>}
    </section>
    {showForm && <section className="mining-form-wrap"><form className="mining-form" onSubmit={submitListing}><div className="mining-heading"><div><p className="mining-kicker">BUSINESS SUBMISSION</p><h2>Submit a mining listing</h2><p>Only verified business accounts can submit. All new listings are pending review.</p></div><button type="button" className="mining-close" onClick={() => setShowForm(false)}>×</button></div>
      {!authReady ? <p>Checking your account…</p> : !user ? <div className="mining-callout">Please <a href="./#account">sign in</a> to your MEA BOKO account first.</div> : !business ? <div className="mining-callout">Your account does not currently have a verified business profile. Complete business verification before submitting mining listings.</div> : <><div className="mining-callout">Submitting as <b>{business.name}</b>. Your listing will remain private until approved.</div>
      <div className="mining-form-grid"><label>Category<select name="commodity_group" required>{groups.map(g=><option key={g.value} value={g.value}>{g.label}</option>)}</select></label><label>Mineral / service name<input name="mineral_name" required minLength="2" maxLength="120" placeholder="e.g. Ethiopian opal"/></label><label className="wide">Listing title<input name="title" required minLength="5" maxLength="160" placeholder="Clear product or service title"/></label><label className="wide">Description<textarea name="description" required minLength="20" maxLength="5000" rows="4" placeholder="Describe the product, specifications and business offer."/></label><label>Country<input name="country" defaultValue="Ethiopia" required/></label><label>Region<input name="region" placeholder="e.g. Oromia"/></label><label>Locality<input name="locality" placeholder="Town / area"/></label><label>Quantity<input name="quantity" type="number" min="0.001" step="0.001" placeholder="Optional"/></label><label>Unit<select name="unit"><option value="">Not specified</option><option value="kg">Kilogram</option><option value="tonne">Tonne</option><option value="carat">Carat</option><option value="piece">Piece</option><option value="service">Service</option></select></label><label>Indicative price<input name="indicative_price" type="number" min="0" step="0.01" placeholder="Optional"/></label><label>Currency<select name="currency"><option>ETB</option><option>USD</option></select></label><label>Market scope<select name="market_scope"><option value="domestic">Domestic</option><option value="export">Export inquiry</option><option value="both">Domestic & export</option></select></label><label className="wide">Quality / grade information<textarea name="quality_details" rows="2" maxLength="1500" placeholder="Optional; state whether independently tested."/></label><label className="wide">Origin declaration<textarea name="origin_declaration" rows="2" maxLength="1500" placeholder="Describe declared origin; documents are checked separately."/></label></div><button className="mining-submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit for administrator review →'}</button></>}</form></section>}
    <section className="mining-content mining-compliance"><p className="mining-kicker">TRADE INTEGRITY</p><h2>Documents and verification</h2><p>Mining licences, trading authorizations, origin evidence and independent laboratory reports are reviewed separately. A marketplace approval is not a legal export permit, proof of ownership or independent certification of mineral quality.</p></section>
    <footer className="mining-footer"><span>MEA BOKO MINING · Part of MEA BOKO B2B</span><a href="./b2b.html">B2B Home</a><a href="./mea-pay.html">MEA PAY</a></footer>
    {(selected || notice || error) && <div className="mining-modal-backdrop" onMouseDown={e => {if(e.target===e.currentTarget)setSelected(null);}}>{selected ? <form className="mining-modal" onSubmit={submitInquiry}><button type="button" className="mining-close" onClick={()=>setSelected(null)}>×</button><p className="mining-kicker">BUYER INQUIRY</p><h2>Contact about {selected.title}</h2><label>Your name<input name="contact_name" required maxLength="120"/></label><label>Email<input name="contact_email" type="email" required maxLength="254"/></label><label>Phone (optional)<input name="contact_phone" maxLength="40"/></label><label>Message<textarea name="message" rows="4" required minLength="5" maxLength="3000"/></label><button className="mining-submit" disabled={busy}>{busy ? 'Sending…' : 'Send inquiry'}</button></form> : <div className="mining-modal mining-message"><button className="mining-close" onClick={()=>{setNotice('');setError('');}}>×</button><p>{error || notice}</p></div>}</div>}
  </main>;
}
