import { useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import AccountPanel from './AccountPanel';
import PaymentMethodsPanel from './PaymentMethodsPanel';
import PaymentAvailability from './PaymentAvailability';
import AdminPanel from './AdminPanel';
import ExecutiveDashboard from './ExecutiveDashboard';
import SupplierListingPanel from './SupplierListingPanel';
import MarketAssistant from './MarketAssistant';
import CoffeeShowroom from './CoffeeShowroom';
import TradeNetworkDirectory from './TradeNetworkDirectory';
import CustomerVerificationPanel from './CustomerVerificationPanel';
import JobFinder from './JobFinder';
import WorldProductFinder from './WorldProductFinder';
import WorldCoffeeBuyers from './WorldCoffeeBuyers';
import { getOriginImage } from './originImages';
import GujiCulturalPromo from './GujiCulturalPromo';
import SmartPhotoStudio from './SmartPhotoStudio';

const productLabels = {
  green_beans: 'Green coffee beans',
  washed_green_beans: 'Washed green coffee',
  natural_green_beans: 'Natural green coffee',
  new_crop: 'New-crop coffee',
  roasted_beans: 'Roasted coffee beans',
  ground_coffee: 'Ground coffee',
  specialty_lots: 'Specialty coffee lots',
  organic_coffee: 'Organic coffee',
  coffee_samples: 'Coffee samples',
};

const money = (price, currency) => {
  if (price === null || price === undefined || price === '') return 'Price on request';
  return `${Number(price).toLocaleString()} ${currency || ''}`.trim();
};

const notifyCoffeeAdmin = (eventType, details) => {
  if (!supabase) return;
  supabase.functions.invoke('coffee-admin-notify', {
    body: { event_type: eventType, details },
  }).then(({ error }) => {
    if (error) console.warn('MEA BOKO admin notification failed; database record remains saved.', error);
  }).catch((error) => console.warn('MEA BOKO admin notification failed; database record remains saved.', error));
};

export default function App() {
  const [listings, setListings] = useState([]);
  const [origins, setOrigins] = useState([]);
  const [search, setSearch] = useState('');
  const [productType, setProductType] = useState('all');
  const [processFilter, setProcessFilter] = useState('all');
  const [market, setMarket] = useState('all');
  const [origin, setOrigin] = useState('all');
  const [loading, setLoading] = useState(true);
  const [dbMessage, setDbMessage] = useState(isSupabaseConfigured ? 'Connecting to the coffee market…' : 'Database setup required');
  const [error, setError] = useState('');
  const [selectedListing, setSelectedListing] = useState(null);
  const [modalMode, setModalMode] = useState('inquiry');
  const [orderSent, setOrderSent] = useState(false);
  const [orderMessage, setOrderMessage] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquirySent, setInquirySent] = useState(false);
  const [supplierSent, setSupplierSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [isTelegramApp, setIsTelegramApp] = useState(false);

  useEffect(() => {
    const telegram = window.Telegram?.WebApp;
    if (!telegram) return;
    telegram.ready();
    telegram.expand();
    try {
      telegram.setHeaderColor('#071B49');
      telegram.setBackgroundColor('#F2F5F8');
    } catch { /* Older Telegram clients may not support these display settings. */ }
    setIsTelegramApp(true);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let active = true;
    async function loadMarket() {
      setLoading(true);
      const [listingResult, originResult, verifiedResult] = await Promise.all([
        supabase.from('coffee_listings')
          .select('id,supplier_id,name,product_type,market,process,grade,tasting_notes,description,quantity_kg,reserved_quantity_kg,available_quantity_kg,price,currency,origin_id,photo_url,origins(name,region)')
          .eq('status', 'approved')
          .order('created_at', { ascending: false }),
        supabase.from('origins').select('id,name,region,description,origin_level,parent_id,sort_order').eq('is_active', true).order('sort_order').order('name'),
        supabase.from('supplier_business_verifications').select('user_id'),
      ]);
      if (!active) return;
      if (listingResult.error) {
        setError(listingResult.error.message);
        setDbMessage('Could not load marketplace listings');
      } else {
        const verifiedSupplierIds = new Set((verifiedResult.data || []).map((row) => row.user_id));
        setListings((listingResult.data || []).map((listing) => ({
          ...listing,
          supplierVerified: Boolean(listing.supplier_id && verifiedSupplierIds.has(listing.supplier_id)),
        })));
        setDbMessage('Connected to MEA BOKO marketplace');
      }
      if (!originResult.error) setOrigins(originResult.data || []);
      setLoading(false);
    }
    loadMarket();
    return () => { active = false; };
  }, []);

  const filteredListings = useMemo(() => {
    const term = search.trim().toLowerCase();
    return listings.filter((item) => {
      const originName = item.origins?.name || '';
      const matchesSearch = !term || [item.name, item.description, item.tasting_notes, item.process, item.grade, originName]
        .some((value) => String(value || '').toLowerCase().includes(term));
      const matchesType = productType === 'all' || item.product_type === productType;
      const matchesProcess = processFilter === 'all' || String(item.process || '').toLowerCase() === processFilter;
      const matchesMarket = market === 'all' || item.market === market || item.market === 'both';
      const matchesOrigin = origin === 'all' || item.origin_id === origin;
      return matchesSearch && matchesType && matchesProcess && matchesMarket && matchesOrigin;
    });
  }, [listings, search, productType, processFilter, market, origin]);

  async function submitInquiry(event) {
    event.preventDefault();
    if (!supabase || !selectedListing) return;
    setBusy(true);
    setError('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const { error: submitError } = await supabase.from('inquiries').insert({
      listing_id: selectedListing.id,
      sender_id: null,
      name: String(form.get('name') || '').trim(),
      email: String(form.get('email') || '').trim(),
      phone: String(form.get('phone') || '').trim() || null,
      message: String(form.get('message') || '').trim(),
      status: 'new',
    });
    setBusy(false);
    if (submitError) {
      setError(submitError.message);
      return;
    }
    notifyCoffeeAdmin('listing_inquiry', {
      listing_id: selectedListing.id,
      coffee_name: selectedListing.name,
      name: String(form.get('name') || '').trim(),
      email: String(form.get('email') || '').trim(),
      phone: String(form.get('phone') || '').trim() || null,
      message: String(form.get('message') || '').trim(),
    });
    setInquirySent(true);
    setInquiryMessage('Your inquiry has been submitted. The MEA BOKO team can follow up using the contact details you provided.');
    formElement.reset();
  }

  async function submitCustomerInquiry(event) {
    event.preventDefault();
    if (!supabase) {
      setError('The MEA BOKO database is not connected. Please try again later.');
      return;
    }
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const inquiry = {
      listing_id: null,
      sender_id: null,
      name: String(form.get('name') || '').trim(),
      email: String(form.get('email') || '').trim(),
      phone: String(form.get('phone') || '').trim() || null,
      message: '[' + String(form.get('inquiry_type') || 'General inquiry') + '] ' + String(form.get('message') || '').trim(),
      status: 'new',
    };
    if (!inquiry.name || !inquiry.email || !String(form.get('message') || '').trim()) {
      setError('Please complete your name, email and message.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { error: submitError } = await supabase.from('inquiries').insert(inquiry);
      if (submitError) throw submitError;
      notifyCoffeeAdmin('customer_inquiry', {
        name: inquiry.name, email: inquiry.email, phone: inquiry.phone,
        inquiry_type: String(form.get('inquiry_type') || 'General inquiry'),
        message: String(form.get('message') || '').trim(),
      });

      // Forward the same customer inquiry to the existing active MEA BOKO Central AI gateway.
      // The gateway routes website inquiries to the shared brain and returns an approval-only draft.
      // URL-encoded POST avoids a JSON preflight.
      const centralAiWebhook = 'https://hook.eu1.make.com/cf371u6wqhkbv2yurilnqpze5p7la3vd';
      const webhookPayload = new URLSearchParams({
        name: inquiry.name,
        email: inquiry.email,
        phone: inquiry.phone || '',
        inquiry_type: String(form.get('inquiry_type') || 'General inquiry'),
        message: String(form.get('message') || '').trim(),
        source: 'website',
      });
      try {
        await fetch(centralAiWebhook, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: webhookPayload.toString(),
        });
      } catch (webhookError) {
        console.warn('MEA BOKO Central AI forwarding failed; inquiry remains saved in the database.', webhookError);
      }

      setInquirySent(true);
      setInquiryMessage('Thank you. Your inquiry has been submitted to MEA BOKO.');
      formElement.reset();
    } catch (submitError) {
      setError(submitError?.message || 'Your inquiry could not be submitted. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function submitOrder(event) {
    event.preventDefault();
    if (!supabase || !selectedListing) return;
    setBusy(true);
    setError('');
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      setBusy(false);
      setError('Please sign in to your MEA BOKO account before requesting an order.');
      return;
    }
    const quantity = Number(form.get('quantity_kg'));
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setBusy(false);
      setError('Enter a quantity greater than zero.');
      return;
    }
    const { error: orderError } = await supabase.from('orders').insert({
      buyer_id: user.id,
      listing_id: selectedListing.id,
      quantity_kg: quantity,
      currency: String(form.get('currency') || 'ETB'),
    });
    setBusy(false);
    if (orderError) {
      setError(orderError.message);
      return;
    }
    notifyCoffeeAdmin('order_request', {
      listing_id: selectedListing.id,
      coffee_name: selectedListing.name,
      buyer_id: user.id,
      quantity_kg: quantity,
      currency: String(form.get('currency') || 'ETB'),
    });
    setOrderSent(true);
    setOrderMessage('Your order request has been created. Sign in to your account to message the supplier and discuss your price. No payment has been taken.');
    formElement.reset();
  }

  async function submitSupplier(event) {
    event.preventDefault();
    if (!supabase) {
      setError('The MEA BOKO database is not connected. Please try again later.');
      return;
    }

    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const application = {
      contact_person: String(form.get('contact_person') || '').trim(),
      business_name: String(form.get('business_name') || '').trim(),
      email: String(form.get('email') || '').trim(),
      phone: String(form.get('phone') || '').trim(),
      business_role: String(form.get('business_role') || ''),
      market_interest: String(form.get('market_interest') || ''),
      coffee_details: String(form.get('coffee_details') || '').trim() || null,
      status: 'pending',
    };

    if (!application.contact_person || !application.business_name || !application.email ||
        !application.phone || !application.business_role || !application.market_interest) {
      setError('Complete all required supplier registration fields before submitting.');
      return;
    }

    setBusy(true);
    setError('');
    try {
      // Supplier applications are also open to guests. The database INSERT policy
      // permits anonymous rows only when user_id is NULL.
      const { data: authData, error: authError } = await supabase.auth.getUser();
      const user = authData?.user || null;
      if (authError && !String(authError.message || '').toLowerCase().includes('session')) {
        console.warn('MEA BOKO optional sign-in lookup:', authError.message);
      }

      if (user) {
        const { data: existingApplication, error: lookupError } = await supabase
          .from('supplier_applications')
          .select('id,status')
          .eq('user_id', user.id)
          .in('status', ['pending', 'under_review'])
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (lookupError) throw lookupError;
        if (existingApplication) {
          setSupplierSent(true);
          window.dispatchEvent(new CustomEvent('mea-boko-supplier-application-updated'));
          return;
        }
        application.user_id = user.id;
      } else {
        application.user_id = null;
      }

      const { error: submitError } = await supabase
        .from('supplier_applications')
        .insert(application);

      if (submitError) throw submitError;
      notifyCoffeeAdmin('supplier_application', {
        contact_person: application.contact_person,
        business_name: application.business_name,
        email: application.email,
        phone: application.phone,
        business_role: application.business_role,
        market_interest: application.market_interest,
        coffee_details: application.coffee_details,
      });

      setSupplierSent(true);
      formElement.reset();
      window.dispatchEvent(new CustomEvent('mea-boko-supplier-application-updated'));
    } catch (submitError) {
      console.error('MEA BOKO supplier application failed:', submitError);
      setError(submitError?.message || 'Your application could not be submitted. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="site-shell">
      <section className="mea-app-hub" id="app-hub">
        <style>{`
          .mea-app-hub{padding:28px clamp(18px,5vw,72px) 34px;background:linear-gradient(135deg,#071b49,#123c68);color:#fff}
          .mea-hub-inner{max-width:1280px;margin:auto}.mea-hub-kicker{font-size:11px;letter-spacing:2px;color:#e5bd63;font-weight:800}
          .mea-hub-heading{display:flex;justify-content:space-between;align-items:end;gap:20px;flex-wrap:wrap;margin:10px 0 22px}
          .mea-hub-heading h2{font-size:clamp(25px,4vw,40px);margin:0;color:#fff}.mea-hub-heading p{margin:8px 0 0;color:#d5e0ef;max-width:620px}
          .mea-hub-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
          .mea-hub-card{display:flex;flex-direction:column;gap:9px;min-height:132px;padding:17px;border:1px solid #ffffff35;border-radius:14px;background:#ffffff12;color:#fff;text-decoration:none;transition:transform .18s,background .18s}
          .mea-hub-card:hover{transform:translateY(-3px);background:#ffffff20}.mea-hub-icon{font-size:25px}.mea-hub-card b{font-size:16px}.mea-hub-card small{color:#d5e0ef;line-height:1.45}
          .mea-hub-card.is-planned{opacity:.78;border-style:dashed}.mea-hub-foot{margin:18px 0 0;color:#c8d6e8;font-size:12px}
        `}</style>
        <div className="mea-hub-inner">
          <div className="mea-hub-kicker">MEA BOKO · ALL-IN-ONE PLATFORM</div>
          <div className="mea-hub-heading"><div><h2>One platform. Every marketplace.</h2><p>Choose a MEA BOKO mini-app. Public visitors can explore available services; administration tools remain protected by account permissions.</p></div><a className="button button-gold" href="#marketplace">Explore public marketplace ↗</a></div>
          <div className="mea-hub-grid">
            <a className="mea-hub-card" href="#marketplace"><span className="mea-hub-icon">☕</span><b>Coffee Marketplace</b><small>Browse Ethiopian coffee listings, origins and supplier connections.</small></a>
            <a className="mea-hub-card" href="#marketplace"><span className="mea-hub-icon">🌾</span><b>Agricultural Market</b><small>Open the current marketplace foundation for agricultural trade.</small></a>
            <a className="mea-hub-card" href="#job-finder"><span className="mea-hub-icon">💼</span><b>Job Finder</b><small>Explore job-finding features and opportunities.</small></a>
            <a className="mea-hub-card" href="/COFDEE-MARKET-ETHIOPIA-/mea-pay.html"><span className="mea-hub-icon">💳</span><b>MEA PAY</b><small>Payment information and service preview; transactions are not enabled here.</small></a>
            <a className="mea-hub-card" href="/COFDEE-MARKET-ETHIOPIA-/super-meapay.html"><span className="mea-hub-icon">🌐</span><b>SUPER MEAPAY</b><small>Unified payment-provider integration directory and secure checkout architecture preview.</small></a>
            <a className="mea-hub-card" href="/COFDEE-MARKET-ETHIOPIA-/mea-sacco.html"><span className="mea-hub-icon">🤝</span><b>MEA SACCO</b><small>Cooperative membership, savings-record and governance software prototype.</small></a>
            <a className="mea-hub-card" href="/COFDEE-MARKET-ETHIOPIA-/b2b.html"><span className="mea-hub-icon">🤝</span><b>MEA BOKO B2B</b><small>Business-to-business services and trade connections.</small></a>
            <a className="mea-hub-card" href="/COFDEE-MARKET-ETHIOPIA-/sell-rent.html"><span className="mea-hub-icon">🏬</span><b>Sell & Rent</b><small>Open the existing goods and services marketplace page.</small></a>
            <a className="mea-hub-card is-planned" href="#app-hub" aria-label="MEAGRAM social app preview coming soon"><span className="mea-hub-icon">💬</span><b>MEAGRAM Social</b><small>Planned social, messaging and professional networking mini-app.</small></a>
            <a className="mea-hub-card is-planned" href="#app-hub" aria-label="Mining mini-app preview coming soon"><span className="mea-hub-icon">⛏️</span><b>MEA BOKO Mining</b><small>Planned gems, minerals and industrial mining marketplace.</small></a>
            <a className="mea-hub-card" href="#admin"><span className="mea-hub-icon">🧠</span><b>Unified AI Admin</b><small>Open the existing administration dashboard area; access requires authorization.</small></a>
          </div>
          <p className="mea-hub-foot">Preview status: links open existing pages or sections where available. Planned mini-apps are clearly marked and are not represented as live services.</p>
        </div>
      </section>
      <div className="announcement">ETHIOPIAN COFFEE · DOMESTIC & INTERNATIONAL MARKET</div>
      {isTelegramApp && <div className="announcement" role="status">TELEGRAM MINI APP · MEA BOKO MARKETPLACE</div>}
      <header className="topbar">
        <a className="brand" href="#home" aria-label="MEA BOKO home"><img className="brand-mark-image" src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width="44" height="44" /><span><b>MEA BOKO</b><small>COFFEE ETHIOPIA</small></span></a>
        <nav><a href="#about">About us</a><a href="#marketplace">Products</a><a href="#marketplace">Marketplace</a><a href="#customer-inquiry">Contact</a><a href="#exporters">Exporters</a><a href="#world-product-finder">World Finder</a><a href="#world-coffee-buyers">Global Buyers</a><a href="#showroom">Showroom</a><a href="#suppliers">For suppliers</a><a href="#verification">Verification</a><a href="#job-finder">Job Finder</a></nav>
        <a className="nav-cta" href="#suppliers">Join the market <span>↗</span></a>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <p className="eyebrow">FROM ETHIOPIA, TO THE WORLD</p>
          <h1>Great coffee.<br /><em>Closer connections.</em></h1>
          <p className="hero-intro">MEA BOKO connects Ethiopian coffee farmers, producers, suppliers, brokers, exporters and buyers — serving domestic trade and international markets across Ethiopia’s diverse coffee-growing regions.</p>
          <div className="hero-actions"><a className="button button-gold" href="#marketplace">Explore coffee <span>↓</span></a><a className="text-link" href="#suppliers">Become a supplier <span>↗</span></a><a className="text-link" href="https://t.me/B44_40163659_E190D385_BOT" target="_blank" rel="noreferrer">Open MEA BOKO Telegram Bot ↗</a></div>
          <div className="hero-proof"><span>OROMIA</span><i /> <span>SIDAMA</span><i /> <span>GEDEO</span><i /> <span>AND MORE</span></div>
        </div>
        <div className="hero-art" aria-label="Ethiopian coffee beans and coffee leaves">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="coffee-stamp"><span>MB</span><small>ETHIOPIAN<br />COFFEE</small></div>
          <div className="bean bean-one" /><div className="bean bean-two" /><div className="bean bean-three" />
          <div className="art-caption">ORIGIN<br /><b>ETHIOPIA</b></div>
        </div>
      </section>

      <section className="market-strip">
        <div><strong>01</strong><span>Green coffee<br />& roasted coffee</span></div>
        <div><strong>02</strong><span>Domestic<br />& export market</span></div>
        <div><strong>03</strong><span>Origin-led<br />coffee discovery</span></div>
        <div><strong>04</strong><span>Direct trade<br />connections</span></div>
      </section>

      <section className="about-section section-wrap" id="about">
        <div className="section-head"><div><p className="eyebrow">WHO WE ARE</p><h2>One Ethiopian coffee marketplace. Many origins.</h2><p>MEA BOKO Coffee Ethiopia is a marketplace and trade-connection platform built to connect coffee-growing communities with buyers in Ethiopia and around the world.</p></div></div>
        <div className="about-copy">
          <p>We support coffee discovery, sourcing, buying and selling, supplier connections, brokering and commercial intermediation. Our aim is to make it easier for farmers, cooperatives, suppliers, exporters, roasters and buyers to find one another and discuss trade opportunities.</p>
          <p>Our sourcing network is open to coffee-producing areas across Ethiopia, including Oromia, Sidama, South Ethiopia, Southwest Ethiopia Peoples’ Region and other producing regions. Specific coffee origins and lots are identified by their actual production area, processing method, grade and available documentation.</p>
          <div className="about-region-grid">
            <article><b>OROMIA</b><span>Guji, Jimma, Limu, Illubabor and other producing areas</span></article>
            <article><b>SIDAMA</b><span>Sidama coffee-growing communities and washing stations</span></article>
            <article><b>SOUTH ETHIOPIA</b><span>Gedeo, including Yirgacheffe and nearby coffee areas</span></article>
            <article><b>SOUTHWEST & OTHER REGIONS</b><span>Kaffa, Bench Sheko and other Ethiopian coffee-producing areas</span></article>
          </div>
          <p className="about-note">Region names describe broad sourcing coverage. Availability, origin, grade, process, quantity and export readiness are confirmed for each individual coffee listing.</p>
        </div>
      </section>

      <GujiCulturalPromo />

      <section className="featured-coffee section-wrap" id="featured-coffee">
        <div className="section-head">
          <div><p className="eyebrow">A TASTE OF ETHIOPIA</p><h2>Featured coffee origins</h2><p>Explore the places behind Ethiopia’s celebrated coffee character. These are origin highlights, not live stock offers.</p></div>
          <a className="text-link" href="#marketplace">View available listings <span>↗</span></a>
        </div>
        <div className="featured-coffee-grid">
          <article className="featured-coffee-card">
            <img src="https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1000&q=85" alt="Freshly roasted coffee beans" loading="lazy" />
            <div className="featured-coffee-shade"></div><span className="featured-origin-tag">OROMIA</span>
            <div className="featured-coffee-copy"><p>HIGHLAND CHARACTER</p><h3>Guji</h3><span>Explore coffees from Guji’s distinctive growing communities.</span><a href="#marketplace">Explore listings ↗</a></div>
          </article>
          <article className="featured-coffee-card">
            <img src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=85" alt="Coffee being prepared in a cup" loading="lazy" />
            <div className="featured-coffee-shade"></div><span className="featured-origin-tag">SIDAMA</span>
            <div className="featured-coffee-copy"><p>ORIGIN & PROCESS</p><h3>Sidama</h3><span>Discover coffee from Sidama’s producing communities.</span><a href="#marketplace">Explore listings ↗</a></div>
          </article>
          <article className="featured-coffee-card">
            <img src="https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=1000&q=85" alt="Coffee cherries and coffee beans" loading="lazy" />
            <div className="featured-coffee-shade"></div><span className="featured-origin-tag">GEDEO</span>
            <div className="featured-coffee-copy"><p>COFFEE HERITAGE</p><h3>Yirgacheffe</h3><span>Explore Yirgacheffe and nearby Gedeo coffee areas.</span><a href="#marketplace">Explore listings ↗</a></div>
          </article>
        </div>
        <p className="featured-coffee-note">Actual availability, processing method, grade, quantity and price are shown on individual marketplace listings.</p>
      </section>

      <TradeNetworkDirectory />

      <WorldProductFinder />

      <CoffeeShowroom />

      <section className="marketplace section-wrap" id="marketplace">
        <div className="section-head">
          <div><p className="eyebrow">THE COFFEE MARKET</p><h2>Explore available coffee</h2><p>Find products by type, market and Ethiopian origin.</p></div>
          <div className="market-status"><span className={dbMessage.startsWith('Connected') ? 'status-dot live' : 'status-dot'} />{dbMessage}</div>
        </div>
        <style>{`
          .market-search-controls{margin:22px 0 18px;display:grid;gap:12px}
          .market-search-controls .search-box{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:14px 16px;border:1px solid #d9e0e8;border-radius:14px;background:#fff;box-shadow:0 5px 18px rgba(7,27,73,.06)}
          .market-search-controls .search-box input{width:100%;min-width:0;border:0;outline:0;background:transparent;font:inherit;color:#172b45}
          .market-filter-details{border:1px solid #dce3e9;border-radius:14px;background:#fff;overflow:hidden}
          .market-filter-details>summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 16px;cursor:pointer;font-weight:750;color:#123c32}
          .market-filter-details>summary::-webkit-details-marker{display:none}
          .market-filter-details>summary:after{content:'＋';font-size:20px;color:#b58a13}
          .market-filter-details[open]>summary:after{content:'−'}
          .market-filter-details .filters{padding:0 14px 14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}
          .market-filter-details .filters select{width:100%;min-width:0}
          .market-filter-count{font-size:12px;color:#64748b;font-weight:500}
        `}</style>
        <div className="market-search-controls">
          <label className="search-box"><span aria-hidden="true">⌕</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search coffee, origin, process…" aria-label="Search coffee listings" /></label>
          <details className="market-filter-details">
            <summary><span>Categories & filters</span><span className="market-filter-count">{[productType !== 'all', processFilter !== 'all', market !== 'all', origin !== 'all'].filter(Boolean).length} filters active</span></summary>
            <div className="filters">
              <select aria-label="Product category" value={productType} onChange={(event) => setProductType(event.target.value)}><option value="all">All product categories</option><option value="green_beans">Green coffee beans</option><option value="washed_green_beans">Washed green coffee</option><option value="natural_green_beans">Natural green coffee</option><option value="new_crop">New-crop coffee</option><option value="roasted_beans">Roasted coffee beans</option><option value="ground_coffee">Ground coffee</option><option value="specialty_lots">Specialty coffee lots</option><option value="organic_coffee">Organic coffee</option><option value="coffee_samples">Coffee samples</option></select>
              <select aria-label="Processing method" value={processFilter} onChange={(event) => setProcessFilter(event.target.value)}><option value="all">All processing methods</option><option value="washed">Washed</option><option value="natural">Natural</option><option value="honey">Honey</option><option value="other">Other</option></select>
              <select aria-label="Market" value={market} onChange={(event) => setMarket(event.target.value)}><option value="all">All markets</option><option value="domestic">Domestic</option><option value="export">International export</option></select>
              <select aria-label="Coffee origin" value={origin} onChange={(event) => setOrigin(event.target.value)}><option value="all">All origins</option>{origins.filter((item) => item.origin_level === 'origin').map((item) => <option value={item.id} key={item.id}>{[origins.find((parent) => parent.id === item.parent_id)?.name, item.name].filter(Boolean).join(' / ')}</option>)}</select>
              <button type="button" className="button button-dark" onClick={() => { setProductType('all'); setProcessFilter('all'); setMarket('all'); setOrigin('all'); setSearch(''); }}>Clear all filters</button>
            </div>
          </details>
        </div>
        {error && <div className="notice error-notice">{error}</div>}
        {loading ? <div className="empty-market">Loading coffee listings…</div> : filteredListings.length ? (
          <div className="product-grid">{filteredListings.map((item) => (
            <article className="product-card" key={item.id}>
              <div className="product-visual"><img className="product-photo" src={item.photo_url || getOriginImage(item.origins?.name)} alt={`${item.name} from ${item.origins?.name || "Ethiopia"} coffee product`} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = getOriginImage(item.origins?.name); }} /><span className="product-chip">{productLabels[item.product_type] || item.product_type}</span><span className="product-origin">{item.origins?.name || 'Ethiopia'}</span></div>
              <div className="product-info"><div className="product-meta"><span>{item.origins?.region || 'Ethiopia'}</span><span>{item.market === 'both' ? 'Domestic + Export' : item.market}</span>{item.supplierVerified && <span className="verified-badge">✓ Business verified</span>}</div><h3>{item.name}</h3><p>{[item.process, item.grade].filter(Boolean).join(' · ') || 'Ethiopian coffee'}</p>{item.tasting_notes && <p className="tasting-notes">{item.tasting_notes}</p>}<div className="product-bottom"><div><strong>{money(item.price, item.currency)}</strong>{item.available_quantity_kg !== null && <small>{Number(item.available_quantity_kg).toLocaleString()} kg available</small>}</div><div className="product-actions"><button className="button button-dark" onClick={() => { setSelectedListing(item); setModalMode('inquiry'); setInquirySent(false); setOrderSent(false); setInquiryMessage(''); setError(''); }}>Inquire <span>↗</span></button><button className="button button-gold" onClick={() => { setSelectedListing(item); setModalMode('order'); setOrderSent(false); setInquirySent(false); setError(''); }}>Request order <span>↗</span></button></div></div></div>
            </article>
          ))}</div>
        ) : <div className="empty-market"><span className="empty-icon">✳</span><h3>{listings.length ? 'No matching coffee found' : 'New coffee listings are coming soon'}</h3><p>{listings.length ? 'Try changing your search or filters.' : 'Approved supplier listings will appear here. Suppliers can apply to join the marketplace below.'}</p><a href="#suppliers" className="text-link">Become a supplier <span>↗</span></a></div>}
      </section>

      <section className="origins-section section-wrap" id="origins">
        <div className="section-head"><div><p className="eyebrow">THE PLACES BEHIND THE FLAVOR</p><h2>Explore Ethiopian origins</h2><p>Discover the coffee-growing regions represented in our marketplace.</p></div></div>
        <div className="origin-grid">{origins.filter((item) => item.origin_level === 'origin').map((item, index) => <article className={`origin-card origin-${index % 3}`} key={item.id}><span className="origin-number">{String(index + 1).padStart(2, '0')}</span><div><h3>{item.name}</h3><p>{[origins.find((parent) => parent.id === item.parent_id)?.name, item.region].filter(Boolean).join(' · ')}</p>{item.description && <small>{item.description}</small>}</div><span className="origin-arrow">↗</span></article>)}</div>
      </section>

      <WorldCoffeeBuyers />

      <section className="customer-inquiry-section section-wrap" id="customer-inquiry">
        <div className="section-head">
          <div><p className="eyebrow">WE ARE HERE TO HELP</p><h2>Customer inquiry</h2><p>Ask about sourcing, coffee availability, partnerships, domestic trade or export opportunities.</p></div>
          <div className="market-status"><span className="status-dot live" />MEA BOKO customer support</div>
        </div>
        <div className="customer-inquiry-layout">
          <div className="customer-inquiry-copy">
            <h3>Let’s connect over coffee.</h3>
            <p>Send your question to our team. Include your preferred coffee origin, product type, approximate quantity and destination market when relevant. We will review your message and follow up using the contact details you provide.</p>
            <ul><li>Buyer and sourcing inquiries</li><li>Supplier and exporter partnerships</li><li>Domestic and international market questions</li></ul>
            <p className="customer-inquiry-note">Please do not submit passwords, payment card details or identity document numbers through this form.</p>
          </div>
          <div className="customer-inquiry-card">
            {inquirySent ? <div className="success-panel" role="status"><span>✓</span><b>Inquiry received</b><p>{inquiryMessage}</p><button type="button" className="text-link" onClick={() => setInquirySent(false)}>Send another inquiry</button></div> : !isSupabaseConfigured ? <div className="notice">Customer inquiries are temporarily unavailable because the database is not configured.</div> : <form onSubmit={submitCustomerInquiry}>
              {error && <div className="notice error-notice" role="alert">{error}</div>}
              <div className="form-row"><label>Your name<input name="name" autoComplete="name" required maxLength="120" placeholder="Your full name" /></label><label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="name@example.com" /></label></div>
              <div className="form-row"><label>Phone / WhatsApp (optional)<input name="phone" type="tel" autoComplete="tel" maxLength="40" placeholder="+251…" /></label><label>Inquiry topic<select name="inquiry_type" defaultValue="Buying coffee"><option>Buying coffee</option><option>Supplier partnership</option><option>Export inquiry</option><option>Domestic market</option><option>General question</option></select></label></div>
              <label>Your message<textarea name="message" rows="5" required minLength="10" maxLength="3000" placeholder="How can MEA BOKO help you?" /></label>
              <button className="button button-dark form-submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit customer inquiry'} <span>↗</span></button>
              <p className="customer-inquiry-privacy">Your details are used to respond to this inquiry. Do not include sensitive personal or payment information.</p>
            </form>}
          </div>
        </div>
      </section>

      <JobFinder />
      <AccountPanel />
      <PaymentAvailability />
      <PaymentMethodsPanel />
      <SmartPhotoStudio />
      <SupplierListingPanel origins={origins} />
      <ExecutiveDashboard />
      <div id="admin"><AdminPanel /></div>

      <section className="supplier-section" id="suppliers">
        <div className="supplier-copy"><p className="eyebrow">GROW WITH MEA BOKO</p><h2>Bring your coffee<br />to a wider market.</h2><p>Are you a farmer, producer, cooperative, supplier, broker, exporter, roaster or coffee business in any Ethiopian coffee-producing region? Apply to connect with domestic and international buyers.</p><div className="supplier-points"><span>✓ Domestic & export interest</span><span>✓ Green and roasted coffee</span><span>✓ Ethiopian coffee origins</span></div></div>
        <form className="supplier-form" onSubmit={submitSupplier}>
          <h3>Supplier registration</h3><p>Send your business details for review.</p>
          {error && <div className="notice error-notice" role="alert">{error}</div>}
          {supplierSent ? <div className="success-panel"><span>✓</span><b>Application received</b><p>Thank you. Your supplier application has been submitted for review.</p><button type="button" className="text-link" onClick={() => setSupplierSent(false)}>Submit another application</button></div> : !isSupabaseConfigured ? <div className="notice">Connect the Supabase project to submit an application.</div> : <>
            <div className="form-row"><label>Contact person<input name="contact_person" required placeholder="Your full name" /></label><label>Business name<input name="business_name" required placeholder="Company or farm name" /></label></div>
            <div className="form-row"><label>Email address<input name="email" type="email" required placeholder="name@example.com" /></label><label>Phone / WhatsApp<input name="phone" required placeholder="+251…" /></label></div>
            <div className="form-row"><label>Business role<select name="business_role" required defaultValue=""><option value="" disabled>Select role</option><option>Producer / Farmer</option><option>Supplier / Cooperative</option><option>Exporter</option><option>Roaster</option><option>Importer / Buyer</option><option>Other</option></select></label><label>Market interest<select name="market_interest" required defaultValue=""><option value="" disabled>Select market</option><option>Domestic</option><option>International export</option><option>Both domestic and export</option></select></label></div>
            <label>Coffee details<textarea name="coffee_details" rows="3" placeholder="Origin, coffee type, process, grade and estimated quantity…" /></label>
            <button className="button button-gold form-submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit supplier application'} <span>↗</span></button>
          </>}
        </form>
      </section>

      <CustomerVerificationPanel />

      <MarketAssistant />

      <footer className="footer"><a className="brand footer-brand" href="#home"><span className="brand-mark">MB</span><span><b>MEA BOKO</b><small>COFFEE ETHIOPIA</small></span></a><p>Connecting coffee farmers, suppliers and buyers across Oromia, Sidama, Gedeo and coffee-producing regions throughout Ethiopia.</p><a className="text-link" href="/COFDEE-MARKET-ETHIOPIA-/b2b.html">MEA BOKO B2B HOME ↗</a><a className="text-link" href="/COFDEE-MARKET-ETHIOPIA-/sell-rent.html">SELL & RENT MARKETPLACE ↗</a><a className="text-link" href="/COFDEE-MARKET-ETHIOPIA-/mea-pay.html">MEA PAY ↗</a><span>© {new Date().getFullYear()} MEA BOKO</span></footer>

      {selectedListing && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedListing(null); }}><section className="inquiry-modal" role="dialog" aria-modal="true" aria-labelledby="inquiry-title"><button className="modal-close" onClick={() => setSelectedListing(null)} aria-label="Close">×</button>{orderSent ? <div className="success-panel"><span>✓</span><h2>Order request received</h2><p>{orderMessage}</p><button className="button button-dark" onClick={() => setSelectedListing(null)}>Close</button></div> : inquirySent ? <div className="success-panel"><span>✓</span><h2>Inquiry sent</h2><p>{inquiryMessage}</p><button className="button button-dark" onClick={() => setSelectedListing(null)}>Close</button></div> : <><p className="eyebrow">CONNECT WITH THE MARKET</p><h2 id="inquiry-title">{modalMode === 'order' ? 'Request ' + selectedListing.name : 'Ask about ' + selectedListing.name}</h2><p className="modal-subtitle">{selectedListing.origins?.name || 'Ethiopia'} · {money(selectedListing.price, selectedListing.currency)}</p>{error && <div className="notice error-notice">{error}</div>}{!isSupabaseConfigured ? <div className="notice">Connect Supabase to continue.</div> : modalMode === 'order' ? <form onSubmit={submitOrder}><p className="modal-subtitle">Sign in first. Your request will be sent to the MEA BOKO team; payment is not collected here.</p><label>Requested quantity (kg)<input name="quantity_kg" type="number" min="0.01" step="0.01" max={selectedListing.available_quantity_kg ?? undefined} required placeholder="Enter requested kilograms" /></label>{selectedListing.available_quantity_kg !== null && <p className="account-hint">Currently available: {Number(selectedListing.available_quantity_kg).toLocaleString()} kg. Stock is reserved only after the price proposal is accepted.</p>}<label>Currency<select name="currency" defaultValue={selectedListing.currency || 'ETB'}><option value="ETB">ETB</option><option value="USD">USD</option></select></label><button className="button button-dark form-submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit order request'} <span>↗</span></button></form> : <form onSubmit={submitInquiry}><label>Your name<input name="name" required placeholder="Full name" /></label><label>Email address<input name="email" type="email" required placeholder="name@example.com" /></label><label>Phone / WhatsApp<input name="phone" placeholder="+251…" /></label><label>Your message<textarea name="message" rows="4" required placeholder="Tell us what quantity you are interested in and your destination market…" /></label><button className="button button-dark form-submit" disabled={busy}>{busy ? 'Sending…' : 'Send inquiry'} <span>↗</span></button></form>}</>}</section></div>}
    </main>
  );
}
