// Shared interface with category-scoped entry points for MEA BOKO mini-apps.
import { useEffect, useMemo, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const CATEGORIES = [
  { id: 'all', label: 'All categories', icon: '✦' },
  { id: 'property', label: 'Houses & Property', icon: '⌂' },
  { id: 'housewares', label: 'Housewares', icon: '▦' },
  { id: 'furniture', label: 'Furniture', icon: '▤' },
  { id: 'electronics', label: 'Electronics', icon: '▣' },
  { id: 'office_goods', label: 'Office Goods', icon: '▧' },
  { id: 'small_appliances', label: 'Small Appliances', icon: '◉' },
  { id: 'general_goods', label: 'General Goods', icon: '◇' },
  { id: 'excavators', label: 'Excavators', icon: '⚒' },
  { id: 'loaders', label: 'Loaders', icon: '⚒' },
  { id: 'bulldozers', label: 'Bulldozers', icon: '⚒' },
  { id: 'graders_rollers', label: 'Graders & Rollers', icon: '⚒' },
  { id: 'heavy_trucks', label: 'Heavy Trucks', icon: '▰' },
  { id: 'trucks', label: 'Trucks', icon: '▰' },
  { id: 'tractors', label: 'Tractors', icon: '♧' },
  { id: 'construction_tools', label: 'Construction Tools', icon: '⚒' },
  { id: 'cars', label: 'Cars', icon: '▣' },
  { id: 'luxury_cars', label: 'Luxury Cars', icon: '◆' },
  { id: 'buses', label: 'Buses', icon: '▰' },
  { id: 'motorcycles', label: 'Motorcycles', icon: '◈' },
  { id: 'electric_vehicles', label: 'Electric Vehicles', icon: '⚡' },
  { id: 'houses', label: 'Houses', icon: '⌂' },
  { id: 'apartments', label: 'Apartments', icon: '⌂' },
  { id: 'land', label: 'Land & Plots', icon: '▧' },
  { id: 'commercial_property', label: 'Commercial Property', icon: '▦' },
  { id: 'warehouses', label: 'Warehouses', icon: '▥' },
];
const APP_SCOPES = {
  all: { name: 'SELL & RENT', eyebrow: "ETHIOPIA'S EVERYDAY MARKETPLACE", description: 'Discover homes, household essentials and everyday goods. Buy, sell, rent or lease — all in one trusted place.', ids: null },
  machinery: { name: 'MACHINERY', eyebrow: 'HEAVY EQUIPMENT MARKETPLACE', description: 'Buy, sell or rent excavators, loaders, graders, bulldozers, tractors, heavy trucks and construction equipment.', ids: ['excavators','loaders','bulldozers','graders_rollers','heavy_trucks','tractors','construction_tools'] },
  vehicles: { name: 'VEHICLES', eyebrow: 'VEHICLE MARKETPLACE', description: 'Explore new and used cars, Lexus and other luxury vehicles, buses, motorcycles and electric vehicles for sale or rent.', ids: ['cars','luxury_cars','trucks','buses','motorcycles','electric_vehicles'] },
  property: { name: 'REAL ESTATE', eyebrow: 'PROPERTY MARKETPLACE', description: 'Discover houses, apartments, land, offices, commercial property and warehouses for sale, rent or lease.', ids: ['property','houses','apartments','land','commercial_property','warehouses'] },
};
const money = (value, currency) => value == null || value === '' ? 'Price on request' : Number(value).toLocaleString() + ' ' + (currency || 'ETB');
const CENTRAL_AI_WEBHOOK = 'https://hook.eu1.make.com/ruvfr2sbm1g2vsjpyum2iu3dx6gp8ywr';

export default function SellRentApp({ appType = 'all' }) {
  const scope = APP_SCOPES[appType] || APP_SCOPES.all;
  const APP_CATEGORIES = CATEGORIES.filter(c => c.id === 'all' || !scope.ids || scope.ids.includes(c.id));
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [type, setType] = useState('all');
  const [view, setView] = useState('browse');
  const [authMode, setAuthMode] = useState('signin');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);

  async function loadListings(currentUser) {
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    const { data, error: loadError } = await supabase
      .from('marketplace_listings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (loadError) setError(loadError.message);
    else setListings(data || []);
    if (currentUser) {
      const { data: p } = await supabase.from('profiles').select('full_name,role').eq('id', currentUser.id).maybeSingle();
      setProfile(p || null);
    } else setProfile(null);
    setLoading(false);
  }

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => {
      const current = data.session?.user || null;
      setUser(current);
      loadListings(current);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const current = session?.user || null;
      setUser(current);
      loadListings(current);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return listings.filter((item) => {
      const allowed = item.status === 'approved' || (user && item.owner_id === user.id);
      const matchText = !q || [item.title, item.description, item.city, item.region, item.category].some(v => String(v || '').toLowerCase().includes(q));
      return allowed && (!scope.ids || scope.ids.includes(item.category)) && matchText && (category === 'all' || item.category === category) && (type === 'all' || item.listing_type === type);
    });
  }, [listings, search, category, type, user, scope]);

  async function signIn(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim();
    const password = String(form.get('password') || '');
    const result = authMode === 'signup'
      ? await supabase.auth.signUp({ email, password, options: { data: { full_name: String(form.get('full_name') || '').trim() } } })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (result.error) setError(result.error.message);
    else setNotice(authMode === 'signup' ? 'Account created. Check your email if confirmation is required, then sign in.' : 'Signed in successfully.');
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null); setProfile(null); setView('browse'); setNotice('You have signed out.');
  }

  async function submitListing(event) {
    event.preventDefault();
    if (!user) { setError('Please sign in before submitting a listing.'); setView('account'); return; }
    setBusy(true); setError(''); setNotice('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const listing = {
      owner_id: user.id,
      title: String(form.get('title') || '').trim(),
      description: String(form.get('description') || '').trim(),
      category: String(form.get('category') || 'general_goods'),
      listing_type: String(form.get('listing_type') || 'sale'),
      price: form.get('price') ? Number(form.get('price')) : null,
      currency: String(form.get('currency') || 'ETB'),
      rent_period: form.get('rent_period') || null,
      region: String(form.get('region') || '').trim() || null,
      city: String(form.get('city') || '').trim() || null,
      image_url: String(form.get('image_url') || '').trim() || null,
      status: 'pending',
    };
    const { error: insertError } = await supabase.from('marketplace_listings').insert(listing);
    setBusy(false);
    if (insertError) setError(insertError.message);
    else {
      formElement.reset();
      setNotice('Your listing was submitted for MEA BOKO review. It will appear publicly after approval.');
      setView('mine'); await loadListings(user);
    }
  }

  async function submitInquiry(event) {
    event.preventDefault();
    if (!selected) return;
    setBusy(true); setError(''); setNotice('');
    const form = new FormData(event.currentTarget);
    const inquiry = {
      listing_id: selected.id,
      sender_id: user?.id || null,
      name: String(form.get('name') || '').trim(),
      email: String(form.get('email') || '').trim(),
      phone: String(form.get('phone') || '').trim() || null,
      message: String(form.get('message') || '').trim(),
    };
    const { error: inquiryError } = await supabase.from('marketplace_inquiries').insert(inquiry);
    if (inquiryError) {
      setBusy(false); setError(inquiryError.message); return;
    }
    const aiText = 'New MEA BOKO SELL & RENT inquiry. Listing: ' + selected.title + '. Category: ' + selected.category + '. Customer: ' + inquiry.name + '. Email: ' + inquiry.email + '. Phone: ' + (inquiry.phone || 'not provided') + '. Message: ' + inquiry.message;
    const params = new URLSearchParams({
      channel: 'sell_rent_website',
      user_name: inquiry.name,
      conversation_id: inquiry.email,
      message: aiText,
      source: 'MEA BOKO SELL & RENT website',
    });
    try { await fetch(CENTRAL_AI_WEBHOOK + '?' + params.toString(), { method: 'GET', mode: 'no-cors' }); }
    catch (e) { console.warn('Central AI notification could not be sent; inquiry remains saved.', e); }
    setBusy(false); setSelected(null);
    setNotice('Your inquiry has been saved. MEA BOKO will follow up using your contact details.');
    await loadListings(user);
  }

  async function reviewListing(id, status) {
    setBusy(true); setError('');
    const { error: updateError } = await supabase.from('marketplace_listings').update({ status }).eq('id', id);
    setBusy(false);
    if (updateError) setError(updateError.message);
    else { setNotice('Listing status updated.'); await loadListings(user); }
  }

  const own = listings.filter(x => user && x.owner_id === user.id);
  const pending = listings.filter(x => x.status === 'pending');
  const isAdmin = profile?.role === 'admin';

  return (
    <div className="sr-app">
      <header className="sr-header">
        <a className="sr-brand" href="./b2b.html"><span className="sr-mark">MB</span><span>MEA BOKO<small>{scope.name}</small></span></a>
        <nav>
          <button className={view === 'browse' ? 'active' : ''} onClick={() => setView('browse')}>Explore</button>
          <button className={view === 'post' ? 'active' : ''} onClick={() => setView('post')}>Post a listing</button>
          <button className={view === 'mine' ? 'active' : ''} onClick={() => setView('mine')}>My listings</button>
          {isAdmin && <button className={view === 'admin' ? 'active' : ''} onClick={() => setView('admin')}>Review queue</button>}
        </nav>
        <a className="sr-nav-link" href="./mea-pay.html">MEA PAY ↗</a>
        <div className="sr-account">
          {user ? <><span className="sr-user">{profile?.full_name || user.email}</span><button className="sr-outline" onClick={signOut}>Sign out</button></> : <button className="sr-solid" onClick={() => setView('account')}>Sign in</button>}
        </div>
      </header>

      <main>
        <section className="sr-hero">
          <div className="sr-hero-copy">
            <span className="sr-eyebrow">{scope.eyebrow}</span>
            <h1>Find it. Own it.<br/><em>Or rent it.</em></h1>
            <p>Discover homes, household essentials and everyday goods. Buy, sell, rent or lease — all in one trusted place.</p>
            <div className="sr-hero-actions">
              <button className="sr-solid" onClick={() => { setView('browse'); document.getElementById('sr-market')?.scrollIntoView({ behavior: 'smooth' }); }}>Explore marketplace <span>↗</span></button>
              <button className="sr-light" onClick={() => setView('post')}>＋ Post an item</button>
            </div>
          </div>
          <div className="sr-hero-art">
            <div className="sr-art-card sr-art-house"><span>⌂</span><b>Homes & spaces</b><small>Find your next place</small></div>
            <div className="sr-art-card sr-art-goods"><span>▦</span><b>Everyday goods</b><small>Useful things, nearby</small></div>
            <div className="sr-art-stamp">LOCAL<br/>TO GLOBAL</div>
          </div>
        </section>

        {notice && <div className="sr-notice">{notice}<button onClick={() => setNotice('')}>×</button></div>}
        {error && <div className="sr-error">{error}<button onClick={() => setError('')}>×</button></div>}

        {view === 'browse' && <section id="sr-market" className="sr-market">
          <div className="sr-section-head"><div><span className="sr-eyebrow">THE MARKETPLACE</span><h2>Explore what's available</h2></div><span className="sr-count">{visible.length} listings</span></div>
          <div className="sr-search-row">
            <label className="sr-search">⌕ <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search listings in this marketplace..." /></label>
            <select value={type} onChange={e => setType(e.target.value)}><option value="all">All offers</option><option value="sale">For sale</option><option value="rent">For rent</option><option value="lease">For lease</option></select>
          </div>
          <div className="sr-categories">{APP_CATEGORIES.map(c => <button key={c.id} className={category === c.id ? 'chosen' : ''} onClick={() => setCategory(c.id)}><span>{c.icon}</span>{c.label}</button>)}</div>
          {loading ? <div className="sr-empty">Loading marketplace…</div> : visible.filter(x => x.status === 'approved').length === 0 ? <div className="sr-empty"><b>No public listings yet</b><p>Be among the first to publish an item. New listings are reviewed before appearing here.</p><button className="sr-solid" onClick={() => setView('post')}>Post a listing</button></div> : <div className="sr-grid">{visible.filter(x => x.status === 'approved').map(item => <article className="sr-card" key={item.id}>
            <div className="sr-card-image">{item.image_url ? <img src={item.image_url} alt={item.title} onError={e => { e.currentTarget.style.display = 'none'; }} /> : <span>{APP_CATEGORIES.find(c => c.id === item.category)?.icon || '◇'}</span>}<b>{item.listing_type}</b></div>
            <div className="sr-card-body"><small>{CATEGORIES.find(c => c.id === item.category)?.label || item.category}</small><h3>{item.title}</h3><p>{[item.city,item.region].filter(Boolean).join(', ') || 'Ethiopia'}</p><strong>{money(item.price,item.currency)}{item.listing_type !== 'sale' && item.rent_period ? <small> / {item.rent_period}</small> : null}</strong><button className="sr-card-link" onClick={() => setSelected(item)}>View details & enquire <span>→</span></button></div>
          </article>)}</div>}
        </section>}

        {view === 'post' && <section className="sr-form-section"><div className="sr-section-head"><div><span className="sr-eyebrow">SELL OR RENT WITH MEA BOKO</span><h2>Create a listing</h2><p>Share accurate details. Every listing is reviewed before publication.</p></div></div>
          {!user ? <div className="sr-empty"><b>Sign in to post a listing</b><p>Your seller account is protected by MEA BOKO authentication.</p><button className="sr-solid" onClick={() => setView('account')}>Sign in or register</button></div> : <form className="sr-form" onSubmit={submitListing}>
            <div className="sr-form-grid">
              <label>Listing title<input name="title" minLength="5" maxLength="140" required placeholder="e.g. Two-bedroom apartment in Addis Ababa"/></label>
              <label>Category<select name="category" required>{APP_CATEGORIES.filter(c => c.id !== 'all').map(c => <option value={c.id} key={c.id}>{c.label}</option>)}</select></label>
              <label>Offer type<select name="listing_type"><option value="sale">Sell</option><option value="rent">Rent</option><option value="lease">Lease</option></select></label>
              <label>Price<input name="price" type="number" min="0" step="0.01" placeholder="Leave blank for price on request"/></label>
              <label>Currency<select name="currency"><option>ETB</option><option>USD</option></select></label>
              <label>Rental period<select name="rent_period"><option value="">Not applicable / sale</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></label>
              <label>Region<input name="region" placeholder="e.g. Oromia"/></label>
              <label>City<input name="city" placeholder="e.g. Addis Ababa"/></label>
              <label className="sr-wide">Photo URL<input name="image_url" type="url" placeholder="https://… (optional)"/></label>
              <label className="sr-wide">Description<textarea name="description" minLength="20" maxLength="5000" required rows="5" placeholder="Describe the condition, features, terms and availability…"/></label>
            </div>
            <div className="sr-review-note">Your listing will remain private until an authorized MEA BOKO administrator approves it. Do not publish private identity documents or sensitive personal information.</div>
            <button className="sr-solid" disabled={busy}>{busy ? 'Submitting…' : 'Submit for review →'}</button>
          </form>}
        </section>}

        {view === 'mine' && <section className="sr-form-section"><div className="sr-section-head"><div><span className="sr-eyebrow">SELLER SPACE</span><h2>My listings</h2></div><button className="sr-solid" onClick={() => setView('post')}>＋ New listing</button></div>
          {!user ? <div className="sr-empty">Sign in to view your listings.</div> : own.length === 0 ? <div className="sr-empty">You have not submitted any listings yet.</div> : <div className="sr-table">{own.map(item => <div className="sr-row" key={item.id}><div><b>{item.title}</b><small>{item.category} · {item.listing_type}</small></div><span className={'sr-status sr-' + item.status}>{item.status}</span>{item.status !== 'archived' && <button className="sr-outline" onClick={() => reviewListing(item.id,'archived')}>Archive</button>}</div>)}</div>}
        </section>}

        {view === 'admin' && isAdmin && <section className="sr-form-section"><div className="sr-section-head"><div><span className="sr-eyebrow">ADMINISTRATION</span><h2>Listing review queue</h2></div><span className="sr-count">{pending.length} pending</span></div>
          {pending.length === 0 ? <div className="sr-empty">No listings are waiting for review.</div> : <div className="sr-table">{pending.map(item => <div className="sr-row sr-admin-row" key={item.id}><div><b>{item.title}</b><small>{item.category} · {item.listing_type} · {item.city || 'Location not set'}</small><p>{item.description}</p></div><button className="sr-solid" disabled={busy} onClick={() => reviewListing(item.id,'approved')}>Approve</button><button className="sr-outline" disabled={busy} onClick={() => reviewListing(item.id,'rejected')}>Reject</button></div>)}</div>}
        </section>}

        {view === 'account' && <section className="sr-form-section sr-account-section"><span className="sr-eyebrow">YOUR MEA BOKO ACCOUNT</span><h2>{authMode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
          {!isSupabaseConfigured ? <div className="sr-error">Supabase frontend configuration is missing. Set the existing Vite environment variables before using accounts.</div> : <form className="sr-auth-form" onSubmit={signIn}>
            {authMode === 'signup' && <label>Full name<input name="full_name" required minLength="2" placeholder="Your full name"/></label>}
            <label>Email address<input name="email" type="email" required placeholder="name@example.com"/></label>
            <label>Password<input name="password" type="password" required minLength="8" placeholder="At least 8 characters"/></label>
            <button className="sr-solid" disabled={busy}>{busy ? 'Please wait…' : authMode === 'signup' ? 'Create account' : 'Sign in'}</button>
            <button type="button" className="sr-text-button" onClick={() => setAuthMode(authMode === 'signup' ? 'signin' : 'signup')}>{authMode === 'signup' ? 'Already registered? Sign in' : 'New to MEA BOKO? Create an account'}</button>
          </form>}
        </section>}
      </main>

      <footer className="sr-footer"><div className="sr-brand"><span className="sr-mark">MB</span><span>MEA BOKO<small>{scope.name}</small></span></div><p>Connecting Ethiopia with everyday opportunities.</p><small>© {new Date().getFullYear()} MEA BOKO. Marketplace inquiries are subject to seller verification and administrator review.</small><a href="./">Return to MEA BOKO Coffee</a></footer>

      {selected && <div className="sr-modal-backdrop" onClick={() => setSelected(null)}><div className="sr-modal" onClick={e => e.stopPropagation()}><button className="sr-modal-close" onClick={() => setSelected(null)}>×</button><span className="sr-eyebrow">LISTING DETAILS</span><h2>{selected.title}</h2><p>{selected.description}</p><strong>{money(selected.price,selected.currency)}</strong><p>{[selected.city,selected.region].filter(Boolean).join(', ') || 'Ethiopia'} · {selected.listing_type}</p><form className="sr-auth-form" onSubmit={submitInquiry}><h3>Contact about this listing</h3><label>Your name<input name="name" required defaultValue={profile?.full_name || ''}/></label><label>Email<input name="email" type="email" required defaultValue={user?.email || ''}/></label><label>Phone (optional)<input name="phone" type="tel"/></label><label>Message<textarea name="message" required minLength="5" rows="4" placeholder="I am interested in this listing…"/></label><button className="sr-solid" disabled={busy}>{busy ? 'Sending…' : 'Send inquiry'}</button></form></div></div>}
    </div>
  );
}