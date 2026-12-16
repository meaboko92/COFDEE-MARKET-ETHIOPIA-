import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import PrivateBuyerLeads from './PrivateBuyerLeads';
import BusinessDirectoryAdmin from './BusinessDirectoryAdmin';

export default function AdminPanel() {
  const [admin, setAdmin] = useState(false);
  const [adminUserId, setAdminUserId] = useState('');
  const [checking, setChecking] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [applications, setApplications] = useState([]);
  const [listings, setListings] = useState([]);
  const [telegramCoffeeOffers, setTelegramCoffeeOffers] = useState([]);
  const [coffeeOfferNotes, setCoffeeOfferNotes] = useState({});
  const [inquiries, setInquiries] = useState([]);
  const [orders, setOrders] = useState([]);
  const [shipments, setShipments] = useState([]);
  const [deliveryConfirmations, setDeliveryConfirmations] = useState([]);
  const [tradeDocuments, setTradeDocuments] = useState([]);
  const [exportDetails, setExportDetails] = useState([]);
  const [buyerProfiles, setBuyerProfiles] = useState([]);
  const [paymentRecords, setPaymentRecords] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [roleAudit, setRoleAudit] = useState([]);
  const [supplierAudit, setSupplierAudit] = useState([]);
  const [verificationDocuments, setVerificationDocuments] = useState([]);
  const [verificationAudit, setVerificationAudit] = useState([]);
  const [documentNotes, setDocumentNotes] = useState({});
  const [applicationNotes, setApplicationNotes] = useState({});
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(null);

  const loadDashboard = useCallback(async () => {
    if (!supabase) return;
    setDashboardLoading(true);
    setError('');
    const [appsResult, listingsResult, telegramOffersResult, inquiriesResult, ordersResult, shipmentsResult, deliveryConfirmationsResult, tradeDocumentsResult, exportDetailsResult, buyerProfilesResult, paymentsResult, profilesResult, roleAuditResult, supplierAuditResult, verificationDocumentsResult, verificationAuditResult] = await Promise.all([
      supabase.from('supplier_applications')
        .select('id,user_id,contact_person,business_name,email,phone,business_role,market_interest,coffee_details,status,review_note,reviewed_by,reviewed_at,created_at')
        .order('created_at', { ascending: false }).limit(100),
      supabase.from('coffee_listings')
        .select('id,supplier_id,name,product_type,market,process,grade,quantity_kg,reserved_quantity_kg,available_quantity_kg,low_stock_threshold_kg,price,currency,status,created_at,photo_url,origins(name,region)')
        .order('created_at', { ascending: false }).limit(100),
      supabase.from('telegram_coffee_offers')
        .select('id,contact_name,contact_phone,business_name,coffee_name,origin,process,grade,quantity_kg,market,asking_price,currency,status,review_note,reviewed_by,reviewed_at,created_at')
        .order('created_at', { ascending: false }).limit(100),
      supabase.from('inquiries')
        .select('id,listing_id,name,email,phone,message,status,created_at')
        .order('created_at', { ascending: false }).limit(100),
      supabase.from('orders')
        .select('id,buyer_id,listing_id,quantity_kg,agreed_price,currency,status,created_at')
        .order('created_at', { ascending: false }).limit(100),
      supabase.from('order_shipments')
        .select('id,order_id,status,carrier,tracking_reference,dispatch_date,estimated_delivery_date,delivery_notes,created_at,updated_at')
        .order('updated_at', { ascending: false }).limit(100),
      supabase.from('order_delivery_confirmations')
        .select('id,shipment_id,order_id,buyer_id,confirmed_at')
        .order('confirmed_at', { ascending: false }).limit(100),
      supabase.from('order_trade_documents')
        .select('id,order_id,uploaded_by,document_type,original_filename,file_path,status,review_note,reviewed_at,created_at')
        .order('created_at', { ascending: false }).limit(200),
      supabase.from('order_export_details')
        .select('id,order_id,destination_country,destination_port,importer_company,buyer_reference,coffee_variety,grade,process,moisture_percent,crop_year,lot_reference,bag_count,bag_weight_kg,packaging,export_notes,updated_at')
        .order('updated_at', { ascending: false }).limit(200),
      supabase.from('buyer_business_profiles').select('buyer_id,company_name,country,city,business_type,website,preferred_origins,buyer_notes,updated_at').order('updated_at', { ascending: false }).limit(200),
      supabase.from('order_payment_records').select('id,order_id,submitted_by,amount,currency,payment_stage,payment_method,payment_reference,payment_date,notes,status,review_note,created_at,reviewed_at').order('created_at', { ascending: false }).limit(300),
      supabase.from('profiles').select('id,full_name,phone,role,created_at,updated_at').order('created_at', { ascending: false }).limit(200),
      supabase.from('admin_role_audit').select('id,actor_user_id,target_user_id,old_role,new_role,created_at').order('created_at', { ascending: false }).limit(50),
      supabase.from('supplier_application_audit').select('id,application_id,actor_user_id,old_status,new_status,review_note,created_at').order('created_at', { ascending: false }).limit(100),
      supabase.from('supplier_verification_documents').select('id,user_id,application_id,document_type,file_path,original_file_name,mime_type,file_size_bytes,status,review_note,reviewed_at,created_at').order('created_at', { ascending: false }).limit(200),
      supabase.from('supplier_verification_document_audit').select('id,document_id,actor_user_id,old_status,new_status,review_note,created_at').order('created_at', { ascending: false }).limit(100),
    ]);
    const firstError = appsResult.error || listingsResult.error || telegramOffersResult.error || inquiriesResult.error || ordersResult.error || shipmentsResult.error || deliveryConfirmationsResult.error || tradeDocumentsResult.error || exportDetailsResult.error || buyerProfilesResult.error || paymentsResult.error || profilesResult.error || roleAuditResult.error || supplierAuditResult.error || verificationDocumentsResult.error || verificationAuditResult.error;
    if (firstError) setError(firstError.message);
    setApplications(appsResult.data || []);
    setListings(listingsResult.data || []);
    setTelegramCoffeeOffers(telegramOffersResult.data || []);
    setInquiries(inquiriesResult.data || []);
    setOrders(ordersResult.data || []);
    setBuyerProfiles(buyerProfilesResult.data || []);
    setPaymentRecords(paymentsResult.data || []);
    setProfiles(profilesResult.data || []);
    setRoleAudit(roleAuditResult.data || []);
    setSupplierAudit(supplierAuditResult.data || []);
    setVerificationDocuments(verificationDocumentsResult.data || []);
    setVerificationAudit(verificationAuditResult.data || []);
    setShipments(shipmentsResult.data || []);
    setDeliveryConfirmations(deliveryConfirmationsResult.data || []);
    setTradeDocuments(tradeDocumentsResult.data || []);
    setExportDetails(exportDetailsResult.data || []);
    setLastRefreshed(new Date());
    setDashboardLoading(false);
  }, []);

  const checkAdmin = useCallback(async (currentUser) => {
    if (!currentUser || !supabase) {
      setAdmin(false);
      setChecking(false);
      return;
    }
    const { data, error: profileError } = await supabase.from('profiles')
      .select('role').eq('id', currentUser.id).maybeSingle();
    setAdmin(!profileError && data?.role === 'admin');
    setAdminUserId(!profileError && data?.role === 'admin' ? currentUser.id : '');
    setChecking(false);
  }, []);

  useEffect(() => {
    if (!supabase) { setChecking(false); return; }
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session?.user) checkAdmin(data.session.user);
      else setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      setChecking(true);
      if (session?.user) checkAdmin(session.user);
      else { setAdmin(false); setChecking(false); }
    });
    return () => { mounted = false; listener.subscription.unsubscribe(); };
  }, [checkAdmin]);

  useEffect(() => {
    if (admin) loadDashboard();
  }, [admin, loadDashboard]);

  async function changeProfileRole(profile, nextRole) {
    if (!profile || profile.id === adminUserId || !['buyer','admin'].includes(nextRole)) return;
    setBusyId(profile.id); setError(''); setNotice('');
    const { error: roleError } = await supabase.rpc('set_profile_role', {
      target_user_id: profile.id,
      target_role: nextRole,
    });
    setBusyId('');
    if (roleError) { setError(roleError.message); return; }
    setNotice('Account role updated. The change is recorded in the administrator audit log.');    await loadDashboard();
  }

  function downloadFinancialReport() {
    const rows = [['Order ID','Order status','Quantity kg','Agreed price per kg','Currency','Order value','Verified payments','Outstanding balance','Payment record status','Payment amount','Payment date','Payment reference']];
    orders.forEach((order) => {
      const orderPayments = paymentRecords.filter((record) => record.order_id === order.id);
      const verifiedTotal = orderPayments.filter((record) => record.status === 'verified').reduce((sum, record) => sum + Number(record.amount || 0), 0);
      const orderValue = order.agreed_price == null ? null : Number(order.agreed_price) * Number(order.quantity_kg || 0);
      const balance = orderValue == null ? null : Math.max(0, orderValue - verifiedTotal);
      if (!orderPayments.length) {
        rows.push([order.id,order.status,order.quantity_kg,order.agreed_price ?? '',order.currency,orderValue ?? '',verifiedTotal,balance ?? '','','','','']);
      } else {
        orderPayments.forEach((record) => rows.push([
          order.id,order.status,order.quantity_kg,order.agreed_price ?? '',order.currency,orderValue ?? '',verifiedTotal,balance ?? '',
          record.status,record.amount,record.payment_date || '',record.payment_reference || '',
        ]));
      }
    });
    const csv = rows.map((row) => row.map((value) => '"' + String(value ?? '').replaceAll('"','""') + '"').join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'mea-boko-trade-financial-report.csv';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  async function reviewPaymentRecord(record, status) {
    setBusyId(record.id); setError(''); setNotice('');
    const { data: authData } = await supabase.auth.getUser();
    const { error: updateError } = await supabase.from('order_payment_records')
      .update({ status, reviewed_by: authData.user?.id || null, reviewed_at: new Date().toISOString(), review_note: null })
      .eq('id', record.id).eq('status', 'pending');
    setBusyId('');
    if (updateError) { setError(updateError.message); return; }
    setNotice(status === 'verified' ? 'Payment record marked verified. Confirm funds independently before verification.' : 'Payment record rejected.');
    await loadDashboard();
  }

  async function reviewTradeDocument(document, status) {
    setBusyId(document.id); setError(''); setNotice('');
    const response = {
      status,
      reviewed_by: status === 'approved' || status === 'rejected' ? (await supabase.auth.getUser()).data.user?.id : null,
      reviewed_at: status === 'approved' || status === 'rejected' ? new Date().toISOString() : null,
    };
    const { error: updateError } = await supabase.from('order_trade_documents')
      .update(response).eq('id', document.id);
    setBusyId('');
    if (updateError) { setError(updateError.message); return; }
    setNotice('Trade document review updated.');
    await loadDashboard();
  }

  async function openTradeDocument(document) {
    const { data, error: urlError } = await supabase.storage.from('trade-documents').createSignedUrl(document.file_path, 60);
    if (urlError) { setError(urlError.message); return; }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  }

  async function openSupplierVerificationDocument(document) {
    const { data, error: urlError } = await supabase.storage.from('supplier-verification').createSignedUrl(document.file_path, 60);
    if (urlError) { setError(urlError.message); return; }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  }

  async function reviewSupplierVerificationDocument(document, status) {
    setBusyId(document.id); setError(''); setNotice('');
    const { error: updateError } = await supabase.from('supplier_verification_documents')
      .update({ status, review_note: (documentNotes[document.id] || '').trim() || null })
      .eq('id', document.id);
    setBusyId('');
    if (updateError) { setError(updateError.message); return; }
    setNotice(status === 'approved' ? 'Business document approved. The business verification badge is now active when no other approved document is revoked.' : 'Business document review updated.');
    setDocumentNotes((current) => ({ ...current, [document.id]: '' }));
    await loadDashboard();
  }

  async function reviewSupplierApplication(application, status) {
    setBusyId(application.id); setError(''); setNotice('');
    const { error: updateError } = await supabase.from('supplier_applications')
      .update({ status, review_note: (applicationNotes[application.id] || '').trim() || null })
      .eq('id', application.id);
    setBusyId('');
    if (updateError) { setError(updateError.message); return; }
    setNotice('Supplier application reviewed. The decision and administrator are recorded in the audit history.');
    setApplicationNotes((current) => ({ ...current, [application.id]: '' }));
    await loadDashboard();
  }

  async function reviewTelegramCoffeeOffer(offer, status) {
    setBusyId(offer.id); setError(''); setNotice('');
    const { data: authData } = await supabase.auth.getUser();
    const { error: updateError } = await supabase.from('telegram_coffee_offers')
      .update({
        status,
        review_note: (coffeeOfferNotes[offer.id] || '').trim() || null,
        reviewed_by: authData.user?.id || null,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', offer.id);
    setBusyId('');
    if (updateError) { setError(updateError.message); return; }
    setNotice(status === 'approved' ? 'Coffee offer approved and now visible to exporters in Telegram.' : status === 'rejected' ? 'Coffee offer rejected.' : 'Coffee offer closed.');
    setCoffeeOfferNotes((current) => ({ ...current, [offer.id]: '' }));
    await loadDashboard();
  }

  async function saveListingInventory(event, listing) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const totalKg = Number(form.get('quantity_kg'));
    const thresholdKg = Number(form.get('low_stock_threshold_kg'));
    const priceValue = String(form.get('price') ?? '').trim();
    const price = priceValue === '' ? null : Number(priceValue);
    const reservedKg = Number(listing.reserved_quantity_kg || 0);
    if (!Number.isFinite(totalKg) || totalKg < reservedKg || !Number.isFinite(thresholdKg) || thresholdKg < 0 ||
        (price !== null && (!Number.isFinite(price) || price < 0))) {
      setError('Check the inventory values. Total stock cannot be lower than already reserved stock, and price and alert threshold must be zero or higher.');
      return;
    }
    setBusyId(listing.id); setError(''); setNotice('');
    const { error: updateError } = await supabase.from('coffee_listings').update({
      quantity_kg: totalKg,
      available_quantity_kg: Math.max(0, totalKg - reservedKg),
      low_stock_threshold_kg: thresholdKg,
      price,
      currency: String(form.get('currency') || listing.currency || 'ETB'),
      updated_at: new Date().toISOString(),
    }).eq('id', listing.id);
    setBusyId('');
    if (updateError) { setError(updateError.message); return; }
    setNotice('Inventory, price and low-stock alert updated. Existing reserved quantities were preserved.');
    await loadDashboard();
  }
  async function changeStatus(table, id, status) {
    setBusyId(id); setError(''); setNotice('');
    const { error: updateError } = await supabase.from(table).update({ status }).eq('id', id);
    setBusyId('');
    if (updateError) { setError(updateError.message); return; }
    setNotice('Record updated successfully.');
    await loadDashboard();
  }

  if (!isSupabaseConfigured || !supabase) {
    return (
      <section className="admin-panel admin-access-state" role="status" aria-live="polite">
        <h2>Administrator panel unavailable</h2>
        <p>The Coffee app database connection is not configured. Please contact the app administrator to check the Coffee app environment settings.</p>
      </section>
    );
  }

  if (checking) {
    return (
      <section className="admin-panel admin-access-state" role="status" aria-live="polite">
        <h2>Checking administrator access…</h2>
        <p>Please wait while the Coffee app verifies your account.</p>
      </section>
    );
  }

  if (!admin) {
    return (
      <section className="admin-panel admin-access-state" role="status" aria-live="polite">
        <h2>Administrator access required</h2>
        <p>Sign in to the MEA BOKO Coffee app with an account that has the administrator role, then reload this section.</p>
        <p>Access is managed separately from the MEA BOKO Super App account.</p>
      </section>
    );
  }

  const pendingApplications = applications.filter((item) => !['approved', 'rejected'].includes(String(item.status || '').toLowerCase()));
  const pendingListings = listings.filter((item) => item.status === 'pending');
  const pendingTelegramCoffeeOffers = telegramCoffeeOffers.filter((item) => item.status === 'pending');
  const openInquiries = inquiries.filter((item) => item.status !== 'closed');
  const activeOrders = orders.filter((item) => !['fulfilled','cancelled'].includes(item.status));

  const financialSummary = ['ETB','USD','EUR'].map((currency) => {
    const currencyOrders = orders.filter((order) => order.currency === currency);
    const orderValue = currencyOrders.reduce((sum, order) => sum + (order.agreed_price == null ? 0 : Number(order.agreed_price) * Number(order.quantity_kg || 0)), 0);
    const verifiedPayments = paymentRecords.filter((record) => record.currency === currency && record.status === 'verified').reduce((sum, record) => sum + Number(record.amount || 0), 0);
    const pendingPayments = paymentRecords.filter((record) => record.currency === currency && record.status === 'pending').reduce((sum, record) => sum + Number(record.amount || 0), 0);
    const pricedOrderCount = currencyOrders.filter((order) => order.agreed_price != null).length;
    return { currency, orderValue, verifiedPayments, pendingPayments, outstanding: Math.max(0, orderValue - verifiedPayments), pricedOrderCount, orderCount: currencyOrders.length };
  });

  const lowStockListings = listings.filter((listing) => listing.status === 'approved' && listing.available_quantity_kg != null && Number(listing.available_quantity_kg) <= Number(listing.low_stock_threshold_kg || 0));
  const supplierPerformance = applications.map((supplier) => {
    const supplierListings = listings.filter((listing) => listing.supplier_id === supplier.user_id);
    const listingIds = new Set(supplierListings.map((listing) => listing.id));
    const supplierOrders = orders.filter((order) => listingIds.has(order.listing_id));
    const confirmedOrders = supplierOrders.filter((order) => ['confirmed','fulfilled'].includes(order.status));
    const quantitySold = confirmedOrders.reduce((sum, order) => sum + Number(order.quantity_kg || 0), 0);
    const orderValueByCurrency = ['ETB','USD','EUR'].map((currency) => ({
      currency,
      value: confirmedOrders.filter((order) => order.currency === currency && order.agreed_price != null)
        .reduce((sum, order) => sum + Number(order.quantity_kg || 0) * Number(order.agreed_price || 0), 0),
    })).filter((item) => item.value > 0);
    const approvedInventoryKg = supplierListings.filter((listing) => listing.status === 'approved')
      .reduce((sum, listing) => sum + Number(listing.available_quantity_kg || 0), 0);
    return { ...supplier, supplierListings, supplierOrders, confirmedOrders, quantitySold, orderValueByCurrency, approvedInventoryKg };
  }).filter((supplier) => supplier.supplierListings.length || supplier.supplierOrders.length);
  const inventorySummary = ['approved','pending','sold_out','rejected'].map((status) => ({
    status,
    count: listings.filter((listing) => listing.status === status).length,
    quantity: listings.filter((listing) => listing.status === status).reduce((sum, listing) => sum + Number(listing.available_quantity_kg || 0), 0),
    reserved: listings.filter((listing) => listing.status === status).reduce((sum, listing) => sum + Number(listing.reserved_quantity_kg || 0), 0),
  }));
  const salesSummary = ['ETB','USD','EUR'].map((currency) => ({
    currency,
    quantity: orders.filter((order) => ['confirmed','fulfilled'].includes(order.status) && order.currency === currency)
      .reduce((sum, order) => sum + Number(order.quantity_kg || 0), 0),
    value: orders.filter((order) => ['confirmed','fulfilled'].includes(order.status) && order.currency === currency && order.agreed_price != null)
      .reduce((sum, order) => sum + Number(order.quantity_kg || 0) * Number(order.agreed_price || 0), 0),
  })).filter((item) => item.quantity || item.value);

  return <section className="admin-section" id="admin">\n    <PrivateBuyerLeads />
    <BusinessDirectoryAdmin />
    <div className="admin-heading"><div><p className="eyebrow">PRIVATE MANAGEMENT</p><h2>MEA BOKO Admin Dashboard</h2><p>Manage marketplace operations, customer relationships, trade and compliance from one workspace.</p>{lastRefreshed && <small className="admin-refresh-time">Last refreshed: {lastRefreshed.toLocaleString()}</small>}</div><button className="button button-dark" onClick={loadDashboard} disabled={dashboardLoading}>{dashboardLoading ? 'Refreshing…' : 'Refresh dashboard ↻'}</button></div>
    <nav className="admin-quick-nav" aria-label="Admin module shortcuts"><a href="#admin-accounts">Accounts</a><a href="#admin-business-directory">Business Directory</a><a href="#admin-inventory">Inventory</a><a href="#admin-finance">Finance</a><a href="#admin-buyers">Buyers</a><a href="#admin-suppliers">Suppliers</a><a href="#admin-verification">Verification</a><a href="#admin-listings">Listings</a><a href="#admin-inquiries">Inquiries</a><a href="#admin-logistics">Logistics</a><a href="#admin-exports">Exports</a><a href="#admin-documents">Documents</a><a href="#admin-orders">Orders</a></nav>
    {error && <div className="notice error-notice">{error}</div>}
    {notice && <div className="notice account-message">{notice}</div>}
    <div className="admin-stats">
      <div><strong>{applications.length}</strong><span>Supplier applications</span><small>{pendingApplications.length} awaiting review</small></div>
      <div><strong>{listings.length}</strong><span>Coffee listings</span><small>{pendingListings.length} awaiting approval</small></div>
      <div><strong>{inquiries.length}</strong><span>Buyer inquiries</span><small>{openInquiries.length} open</small></div>
      <div><strong>{orders.length}</strong><span>Trade orders</span><small>{activeOrders.length} active</small></div>
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3 id="admin-accounts">Account roles & permissions</h3><span>{profiles.length} accounts loaded · latest 200</span></div>
      <p className="account-hint">Only administrators can change account roles. Buyer accounts can trade as buyers; supplier tools remain controlled by supplier application approval. You cannot change your own administrator role, and the last administrator is protected.</p>
      {profiles.length ? profiles.map((profile) => <article className="admin-record" key={profile.id}>
        <div className="admin-record-main">
          <div><h4>{profile.full_name || 'Name not provided'}</h4><span className={'listing-status status-'+profile.role}>{profile.role}</span></div>
          <p>{profile.phone || 'Phone not provided'}</p>
          <small>Account ID: {profile.id.slice(0,8).toUpperCase()} · Created {new Date(profile.created_at).toLocaleDateString()}</small>
        </div>
        <div className="admin-actions">
          <label className="admin-role-label">Account role
            <select aria-label={'Role for '+(profile.full_name || profile.id)} value={profile.role} disabled={profile.id === adminUserId || busyId === profile.id} onChange={(event) => changeProfileRole(profile,event.target.value)}>
              <option value="buyer">Buyer</option><option value="admin">Administrator</option>
            </select>
          </label>
          {profile.id === adminUserId && <small>Your own role is locked here.</small>}
        </div>
      </article>) : <p className="admin-empty">No account profiles are available.</p>}
      <h4>Recent role changes</h4>
      {roleAudit.length ? roleAudit.slice(0,10).map((entry) => <article className="admin-record" key={entry.id}>
        <div className="admin-record-main"><p>Account {entry.target_user_id.slice(0,8).toUpperCase()}: {entry.old_role} → {entry.new_role}</p><small>Changed by {entry.actor_user_id.slice(0,8).toUpperCase()} · {new Date(entry.created_at).toLocaleString()}</small></div>
      </article>) : <p className="admin-empty">No role changes have been recorded.</p>}
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3 id="admin-inventory">Low-stock alerts</h3><span>{lowStockListings.length} listings need attention</span></div>
      {lowStockListings.length ? lowStockListings.map((listing) => <article className="admin-record" key={listing.id}>
        <div className="admin-record-main"><h4>{listing.name}</h4>
          <p>{Number(listing.available_quantity_kg).toLocaleString()} kg available · {Number(listing.reserved_quantity_kg || 0).toLocaleString()} kg reserved · alert threshold {Number(listing.low_stock_threshold_kg || 0).toLocaleString()} kg</p>
          <p>{listing.origins?.name || 'Origin not set'} · {listing.market}</p>
        </div>
      </article>) : <p className="admin-empty">No approved listings are currently below their supplier-set stock thresholds.</p>}
      <p className="account-hint">Alerts are based on each supplier's threshold and the available quantity after reservations. Dashboard shows the latest 100 listings.</p>
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3>Supplier performance & coffee inventory</h3><span>{supplierPerformance.length} suppliers with marketplace activity</span></div>
      <div className="export-report-stats">
        {inventorySummary.map((item) => <div key={item.status}><b>{item.count}</b><small>{item.status.replace('_',' ')} listings · {item.quantity.toLocaleString()} kg available · {item.reserved.toLocaleString()} kg reserved</small></div>)}
      </div>
      <h4>Confirmed trade activity</h4>
      <div className="export-report-stats">
        {salesSummary.map((item) => <div key={item.currency}><b>{item.quantity.toLocaleString()} kg</b><small>{item.currency} {item.value.toLocaleString(undefined,{maximumFractionDigits:2})} agreed value</small></div>)}
      </div>
      {supplierPerformance.length ? supplierPerformance.map((supplier) => <article className="admin-record" key={supplier.user_id}>
        <div className="admin-record-main">
          <div><h4>{supplier.business_name}</h4><span className={'listing-status status-'+supplier.status}>{supplier.status.replace('_',' ')}</span></div>
          <p>{supplier.contact_person} · {supplier.business_role}</p>
          <p>{supplier.supplierListings.length} listings · {supplier.approvedInventoryKg.toLocaleString()} kg in approved listings</p>
          <p>{supplier.supplierOrders.length} orders · {supplier.confirmedOrders.length} confirmed/fulfilled · {supplier.quantitySold.toLocaleString()} kg ordered in confirmed/fulfilled trades</p>
          {supplier.orderValueByCurrency.length > 0 && <p>Agreed order value: {supplier.orderValueByCurrency.map((item) => item.currency+' '+item.value.toLocaleString(undefined,{maximumFractionDigits:2})).join(' · ')}</p>}
        </div>
      </article>) : <p className="admin-empty">Supplier performance will appear when suppliers have active listings or orders.</p>}
      <p className="account-hint">Inventory is the quantity entered on approved listings; it is not automatically reduced when orders are placed. Sales figures include confirmed and fulfilled orders only, and are based on agreed prices where available. Dashboard data is limited to the latest 100 listings, 100 supplier applications and 100 orders.</p>
    </div>
    <div className="admin-block financial-report-block">
      <div className="admin-block-head"><h3 id="admin-finance">Financial reports & trade accounting</h3><button className="button button-dark" type="button" onClick={downloadFinancialReport}>Export CSV report ↓</button></div>
      <p className="account-hint">Summary covers the latest 100 orders and up to 300 payment records loaded by this dashboard. Order value is quantity × agreed price per kg. Only records marked verified are deducted; pending entries are shown separately.</p>
      <div className="admin-stats">
        {financialSummary.filter((item) => item.orderCount || item.pendingPayments || item.verifiedPayments).map((item) => <div key={item.currency}>
          <strong>{item.currency} {item.orderValue.toLocaleString(undefined,{maximumFractionDigits:2})}</strong>
          <span>Agreed order value · {item.pricedOrderCount}/{item.orderCount} priced orders</span>
          <small>Verified: {item.verifiedPayments.toLocaleString(undefined,{maximumFractionDigits:2})} · Pending: {item.pendingPayments.toLocaleString(undefined,{maximumFractionDigits:2})}</small>
          <small>Estimated outstanding: {item.outstanding.toLocaleString(undefined,{maximumFractionDigits:2})}</small>
        </div>)}
      </div>
      <p className="account-hint">Outstanding is an estimate based on recorded, verified payments. It does not include unrecorded payments, fees, taxes, freight adjustments, or disputed amounts. Balances are kept separate by currency.</p>
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3>Trade payment records</h3><span>{paymentRecords.length} entries · {paymentRecords.filter((record) => record.status === 'pending').length} pending review</span></div>
      {paymentRecords.length ? paymentRecords.map((record) => {
        const order = orders.find((item) => item.id === record.order_id);
        return <article className="admin-record" key={record.id}>          <div className="admin-record-main"><div><h4>{Number(record.amount).toLocaleString()} {record.currency}</h4><span className={'listing-status status-'+record.status}>{record.status}</span></div>
            <p>Order {record.order_id.slice(0,8).toUpperCase()} · {order ? Number(order.quantity_kg).toLocaleString()+' kg' : 'Order details unavailable'}</p>
            <p>{record.payment_stage.replaceAll('_',' ')} · {record.payment_method.replaceAll('_',' ')} · {record.payment_date || 'Date not supplied'}</p>
            {record.payment_reference && <p>Reference: {record.payment_reference}</p>}
            {record.notes && <p>{record.notes}</p>}
            <small>Submitted {new Date(record.created_at).toLocaleString()} · Account {record.submitted_by.slice(0,8).toUpperCase()}</small>
            {record.review_note && <p>Review note: {record.review_note}</p>}
          </div>
          {record.status === 'pending' && <div className="admin-actions">
            <button className="button button-gold" disabled={busyId===record.id} onClick={() => reviewPaymentRecord(record,'verified')}>Mark verified</button>
            <button className="admin-danger" disabled={busyId===record.id} onClick={() => reviewPaymentRecord(record,'rejected')}>Reject record</button>
          </div>}
        </article>;
      }) : <p className="admin-empty">No payment records have been submitted yet.</p>}
      <p className="account-hint">Verification is an internal record status only. Confirm funds with the relevant payment provider or bank before marking a record verified. MEA BOKO does not process these payments.</p>
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3 id="admin-buyers">International buyer directory</h3><span>{buyerProfiles.length} profiles</span></div>
      {buyerProfiles.length ? buyerProfiles.map((buyer) => <article className="admin-record" key={buyer.buyer_id}>
        <div className="admin-record-main"><div><h4>{buyer.company_name || 'Buyer company not provided'}</h4><span className="listing-status status-approved">{buyer.business_type.replaceAll('_',' ')}</span></div>
          <p>{[buyer.city,buyer.country].filter(Boolean).join(', ') || 'Location not provided'}</p>
          {buyer.preferred_origins?.length > 0 && <p>Preferred origins: {buyer.preferred_origins.join(', ')}</p>}
          {buyer.website && <p><a href={buyer.website} target="_blank" rel="noreferrer">{buyer.website}</a></p>}
          {buyer.buyer_notes && <p>{buyer.buyer_notes}</p>}
          <small>Updated {new Date(buyer.updated_at).toLocaleString()}</small>
        </div>
      </article>) : <p className="admin-empty">No buyer business profiles have been added yet.</p>}
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3 id="admin-suppliers">Supplier applications</h3><span>{pendingApplications.length} to review</span></div>
      {applications.length ? applications.map((item) => <article className="admin-record" key={item.id}>
        <div className="admin-record-main"><div><h4>{item.business_name}</h4><span className={'listing-status status-'+item.status}>{item.status.replace('_',' ')}</span></div><p>{item.contact_person} · {item.business_role}</p><p><a href={'mailto:'+item.email}>{item.email}</a> · {item.phone}</p><p>Market: {item.market_interest}</p>{item.coffee_details && <p>{item.coffee_details}</p>}<small>{new Date(item.created_at).toLocaleString()}</small></div>
        <div className="admin-actions"><label className="application-review-note">Administrator review note<textarea rows="2" maxLength="1000" value={applicationNotes[item.id] ?? item.review_note ?? ''} onChange={(event) => setApplicationNotes((current) => ({ ...current, [item.id]: event.target.value }))} placeholder="Optional reason or verification note" /></label>{item.status !== 'approved' && <button className="button button-gold" disabled={busyId===item.id} onClick={() => reviewSupplierApplication(item,'approved')}>Approve & verify supplier</button>}{item.status !== 'under_review' && item.status !== 'approved' && <button className="admin-secondary" disabled={busyId===item.id} onClick={() => reviewSupplierApplication(item,'under_review')}>Mark under review</button>}{item.status !== 'rejected' && <button className="admin-danger" disabled={busyId===item.id} onClick={() => reviewSupplierApplication(item,'rejected')}>Reject application</button>}{item.reviewed_at && <small>Last reviewed {new Date(item.reviewed_at).toLocaleString()}</small>}</div>
      </article>) : <p className="admin-empty">No supplier applications yet.</p>}
      <h4>Supplier approval history</h4>
      {supplierAudit.length ? supplierAudit.map((entry) => {
        const application = applications.find((item) => item.id === entry.application_id);
        return <article className="admin-record" key={entry.id}><div className="admin-record-main"><b>{application?.business_name || 'Supplier application'}</b><p>{entry.old_status || 'new'} → {entry.new_status}</p>{entry.review_note && <p>Note: {entry.review_note}</p>}<small>Administrator {entry.actor_user_id?.slice(0,8).toUpperCase() || 'unknown'} · {new Date(entry.created_at).toLocaleString()}</small></div></article>;
      }) : <p className="admin-empty">No supplier decisions have been recorded yet.</p>}
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3 id="admin-verification">Supplier business document verification</h3><span>{verificationDocuments.filter((item) => item.status === 'pending').length} awaiting review</span></div>
      <p className="account-hint">Review business registration, trade and cooperative documents. Files are private and open through short-lived administrator links.</p>
      {verificationDocuments.length ? verificationDocuments.map((document) => {
        const application = applications.find((item) => item.id === document.application_id);
        return <article className="admin-record" key={document.id}>
          <div className="admin-record-main"><div><h4>{application?.business_name || 'Supplier business document'}</h4><span className={'listing-status status-'+document.status}>{document.status}</span></div><p>{document.document_type.replaceAll('_',' ')} · {document.original_file_name}</p><p>{(document.file_size_bytes / 1024 / 1024).toFixed(2)} MB · {document.mime_type}</p><small>Supplier account {document.user_id.slice(0,8).toUpperCase()} · Submitted {new Date(document.created_at).toLocaleString()}</small>{document.reviewed_at && <small>Reviewed {new Date(document.reviewed_at).toLocaleString()}</small>}</div>
          <div className="admin-actions"><button className="admin-secondary" disabled={busyId===document.id} onClick={() => openSupplierVerificationDocument(document)}>Open private file</button><label className="application-review-note">Review note<textarea rows="2" maxLength="1000" value={documentNotes[document.id] ?? document.review_note ?? ''} onChange={(event) => setDocumentNotes((current) => ({ ...current, [document.id]: event.target.value }))} placeholder="Optional reason or verification note" /></label>{document.status !== 'approved' && <button className="button button-gold" disabled={busyId===document.id} onClick={() => reviewSupplierVerificationDocument(document,'approved')}>Approve business document</button>}{document.status !== 'rejected' && <button className="admin-danger" disabled={busyId===document.id} onClick={() => reviewSupplierVerificationDocument(document,'rejected')}>Reject document</button>}</div>
        </article>;
      }) : <p className="admin-empty">No supplier business documents have been uploaded.</p>}
      <h4>Business document review history</h4>
      {verificationAudit.length ? verificationAudit.map((entry) => {
        const document = verificationDocuments.find((item) => item.id === entry.document_id);
        const application = applications.find((item) => item.id === document?.application_id);
        return <article className="admin-record" key={entry.id}><div className="admin-record-main"><b>{application?.business_name || 'Supplier document'}</b><p>{entry.old_status || 'pending'} → {entry.new_status}</p>{entry.review_note && <p>Note: {entry.review_note}</p>}<small>Administrator {entry.actor_user_id?.slice(0,8).toUpperCase() || 'unknown'} · {new Date(entry.created_at).toLocaleString()}</small></div></article>;
      }) : <p className="admin-empty">No business document review actions recorded yet.</p>}
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3>Telegram local coffee offers for exporters</h3><span>{pendingTelegramCoffeeOffers.length} awaiting review · {telegramCoffeeOffers.length} total</span></div>
      <p className="account-hint">Offers submitted through the MEA BOKO Telegram bot stay private until approved. Approving an offer publishes it in the bot's exporter browse results. Contact details are shown only in this administrator dashboard.</p>
      {telegramCoffeeOffers.length ? telegramCoffeeOffers.map((offer) => <article className="admin-record" key={offer.id}>
        <div className="admin-record-main">
          <div><h4>{offer.coffee_name}</h4><span className={'listing-status status-'+offer.status}>{offer.status.replaceAll('_',' ')}</span></div>
          <p><strong>Origin:</strong> {offer.origin} · <strong>Process:</strong> {offer.process} · <strong>Grade:</strong> {offer.grade || 'Not specified'}</p>
          <p><strong>Quantity:</strong> {Number(offer.quantity_kg).toLocaleString()} kg · <strong>Market:</strong> {offer.market} · <strong>Asking:</strong> {offer.asking_price == null ? 'Negotiable' : Number(offer.asking_price).toLocaleString()+' '+offer.currency+'/kg'}</p>
          <p><strong>Supplier:</strong> {offer.business_name || 'Not provided'} · <strong>Contact:</strong> {offer.contact_name}{offer.contact_phone ? ' · '+offer.contact_phone : ''}</p>
          <small>Offer ID: {offer.id} · Submitted {new Date(offer.created_at).toLocaleString()}</small>
          {offer.reviewed_at && <small>Reviewed {new Date(offer.reviewed_at).toLocaleString()}{offer.review_note ? ' · Note: '+offer.review_note : ''}</small>}
        </div>
        <div className="admin-actions">
          <label className="application-review-note">Administrator review note<textarea rows="2" maxLength="1000" value={coffeeOfferNotes[offer.id] ?? offer.review_note ?? ''} onChange={(event) => setCoffeeOfferNotes((current) => ({ ...current, [offer.id]: event.target.value }))} placeholder="Optional verification or quality note" /></label>
          {offer.status !== 'approved' && offer.status !== 'closed' && <button className="button button-gold" disabled={busyId===offer.id} onClick={() => reviewTelegramCoffeeOffer(offer,'approved')}>Approve for exporters</button>}
          {offer.status !== 'rejected' && offer.status !== 'closed' && <button className="admin-danger" disabled={busyId===offer.id} onClick={() => reviewTelegramCoffeeOffer(offer,'rejected')}>Reject offer</button>}
          {offer.status === 'approved' && <button className="admin-secondary" disabled={busyId===offer.id} onClick={() => reviewTelegramCoffeeOffer(offer,'closed')}>Close offer</button>}
        </div>
      </article>) : <p className="admin-empty">No Telegram coffee offers have been submitted yet.</p>}
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3 id="admin-listings">Coffee listing moderation</h3><span>{pendingListings.length} to review</span></div>
      {listings.length ? listings.map((item) => <article className="admin-record" key={item.id}>
        <div className="admin-record-main">{item.photo_url && <img className="admin-coffee-photo" src={item.photo_url} alt={item.name + " product"} loading="lazy" />}<div><h4>{item.name}</h4><span className={'listing-status status-'+item.status}>{item.status.replace('_',' ')}</span></div><p>{item.origins?.name || 'Ethiopia'} · {item.product_type.replaceAll('_',' ')} · {item.market}</p><p>{item.process || 'Process not specified'} · {item.grade || 'Grade not specified'}</p><p>{item.quantity_kg ?? 'Quantity not specified'} kg · {item.price ?? 'Price on request'} {item.currency}</p><small>{new Date(item.created_at).toLocaleString()}</small></div>
        <div className="admin-actions">
          <form className="admin-inventory-edit" onSubmit={(event) => saveListingInventory(event,item)}>
            <label>Total stock (kg)<input name="quantity_kg" type="number" min={item.reserved_quantity_kg || 0} step="0.01" defaultValue={item.quantity_kg ?? 0} required /></label>
            <label>Low-stock alert (kg)<input name="low_stock_threshold_kg" type="number" min="0" step="0.01" defaultValue={item.low_stock_threshold_kg ?? 0} required /></label>
            <label>Price per kg<input name="price" type="number" min="0" step="0.01" defaultValue={item.price ?? ''} placeholder="On request" /></label>
            <label>Currency<select name="currency" defaultValue={item.currency || 'ETB'}><option>ETB</option><option>USD</option><option>EUR</option></select></label>
            <button className="admin-secondary" type="submit" disabled={busyId===item.id}>{busyId===item.id ? 'Saving…' : 'Save inventory & price'}</button>
          </form>
          {item.status !== 'approved' && <button className="button button-gold" disabled={busyId===item.id} onClick={() => changeStatus('coffee_listings',item.id,'approved')}>Approve listing</button>}
          {item.status !== 'rejected' && <button className="admin-danger" disabled={busyId===item.id} onClick={() => changeStatus('coffee_listings',item.id,'rejected')}>Reject</button>}
          {item.status === 'approved' && <button className="admin-secondary" disabled={busyId===item.id} onClick={() => changeStatus('coffee_listings',item.id,'sold_out')}>Mark sold out</button>}
          {item.status === 'sold_out' && <button className="admin-secondary" disabled={busyId===item.id} onClick={() => changeStatus('coffee_listings',item.id,'approved')}>Reopen listing</button>}
        </div>
      </article>) : <p className="admin-empty">No coffee listings submitted yet.</p>}
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3 id="admin-inquiries">Buyer inquiries</h3><span>{openInquiries.length} open</span></div>
      {inquiries.length ? inquiries.map((item) => <article className="admin-record" key={item.id}>
        <div className="admin-record-main"><div><h4>{item.name}</h4><span className={'listing-status status-'+item.status}>{item.status.replace('_',' ')}</span></div><p><a href={'mailto:'+item.email}>{item.email}</a>{item.phone ? ' · '+item.phone : ''}</p><p>{item.message}</p><small>Listing reference: {item.listing_id || 'General inquiry'} · {new Date(item.created_at).toLocaleString()}</small></div>
        <div className="admin-actions">{item.status !== 'in_progress' && item.status !== 'closed' && <button className="admin-secondary" disabled={busyId===item.id} onClick={() => changeStatus('inquiries',item.id,'in_progress')}>Mark in progress</button>}{item.status !== 'closed' && <button className="button button-gold" disabled={busyId===item.id} onClick={() => changeStatus('inquiries',item.id,'closed')}>Close inquiry</button>}</div>
      </article>) : <p className="admin-empty">No buyer inquiries yet.</p>}
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3 id="admin-logistics">Delivery tracking</h3><span>{shipments.length} shipments · {deliveryConfirmations.length} receipts confirmed</span></div>
      {shipments.length ? shipments.map((shipment) => {
        const order = orders.find((record) => record.id === shipment.order_id);
        const receipt = deliveryConfirmations.find((record) => record.shipment_id === shipment.id);
        return <article className="admin-record" key={shipment.id}>
          <div className="admin-record-main"><div><h4>Order {shipment.order_id.slice(0,8).toUpperCase()}</h4><span className={'listing-status status-'+shipment.status}>{shipment.status.replaceAll('_',' ')}</span></div>
            <p>Quantity: {order ? Number(order.quantity_kg).toLocaleString()+' kg' : 'Order details unavailable'}</p>
            <p>Carrier: {shipment.carrier || 'Not specified'} · Tracking: {shipment.tracking_reference || 'Not provided'}</p>
            <p>Dispatch: {shipment.dispatch_date || 'Not set'} · Estimated delivery: {shipment.estimated_delivery_date || 'Not set'}</p>
            {shipment.delivery_notes && <p>{shipment.delivery_notes}</p>}
            <small>{receipt ? 'Buyer confirmed receipt: '+new Date(receipt.confirmed_at).toLocaleString() : 'Awaiting buyer receipt confirmation'}</small>
          </div>
        </article>;
      }) : <p className="admin-empty">No shipments have been registered yet. Suppliers can add tracking details after an order is confirmed.</p>}
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3 id="admin-exports">Export operations report</h3><span>{exportDetails.length} shipment profiles</span></div>
      <div className="export-report-stats">
        <div><b>{exportDetails.length}</b><small>Profiles recorded</small></div>
        <div><b>{new Set(exportDetails.map((row) => row.destination_country.trim().toLowerCase())).size}</b><small>Destination countries</small></div>
        <div><b>{exportDetails.reduce((sum,row) => sum + (Number(orders.find((order) => order.id === row.order_id)?.quantity_kg) || 0),0).toLocaleString()} kg</b><small>Order quantity in profiles</small></div>
        <div><b>{tradeDocuments.filter((doc) => doc.status === 'uploaded' || doc.status === 'under_review').length}</b><small>Documents awaiting review</small></div>
      </div>
      {exportDetails.length ? exportDetails.map((row) => {
        const order = orders.find((item) => item.id === row.order_id);
        const shipment = shipments.find((item) => item.order_id === row.order_id);
        const docs = tradeDocuments.filter((doc) => doc.order_id === row.order_id);
        return <article className="admin-record" key={row.id}>
          <div className="admin-record-main"><div><h4>{row.destination_country}{row.destination_port ? ' · '+row.destination_port : ''}</h4><span className={'listing-status status-'+(shipment?.status || 'preparing')}>{shipment?.status?.replaceAll('_',' ') || 'shipment not created'}</span></div>
            <p>Order {row.order_id.slice(0,8).toUpperCase()} · {order ? Number(order.quantity_kg).toLocaleString()+' kg' : 'Order quantity unavailable'} · Buyer account {order?.buyer_id?.slice(0,8).toUpperCase() || '—'}</p>
            <p>Importer: {row.importer_company || 'Not recorded'}{row.buyer_reference ? ' · Buyer ref: '+row.buyer_reference : ''}</p>
            <p>Coffee: {[row.coffee_variety,row.grade,row.process].filter(Boolean).join(' · ') || 'Specification incomplete'}</p>
            <p>Quality: {row.moisture_percent != null ? row.moisture_percent+'% moisture' : 'Moisture not recorded'} · Crop: {row.crop_year || '—'} · Lot: {row.lot_reference || '—'}</p>
            <p>Packaging: {row.bag_count ?? '—'} bags{row.bag_weight_kg ? ' × '+row.bag_weight_kg+' kg' : ''} · {row.packaging || 'Packaging not recorded'} · Documents: {docs.length}</p>
            <small>Updated {new Date(row.updated_at).toLocaleString()}</small>
          </div>        </article>;
      }) : <p className="admin-empty">No export shipment profiles have been recorded yet.</p>}
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3 id="admin-documents">Export trade documents</h3><span>{tradeDocuments.length} files · {tradeDocuments.filter((doc) => doc.status === 'uploaded' || doc.status === 'under_review').length} awaiting review</span></div>
      {tradeDocuments.length ? tradeDocuments.map((doc) => <article className="admin-record" key={doc.id}>
        <div className="admin-record-main"><div><h4>{doc.original_filename}</h4><span className={'listing-status status-'+doc.status}>{doc.status.replaceAll('_',' ')}</span></div>
          <p>Order: {doc.order_id.slice(0,8).toUpperCase()} · Type: {doc.document_type.replaceAll('_',' ')}</p>
          <small>Uploaded {new Date(doc.created_at).toLocaleString()}</small>
          {doc.review_note && <p>Review note: {doc.review_note}</p>}
          <button type="button" className="text-link" onClick={() => openTradeDocument(doc)}>Open private file ↗</button>
        </div>
        <div className="admin-actions">
          {doc.status === 'uploaded' && <button className="admin-secondary" disabled={busyId===doc.id} onClick={() => reviewTradeDocument(doc,'under_review')}>Start review</button>}
          {doc.status !== 'approved' && <button className="button button-gold" disabled={busyId===doc.id} onClick={() => reviewTradeDocument(doc,'approved')}>Approve</button>}
          {doc.status !== 'rejected' && <button className="admin-danger" disabled={busyId===doc.id} onClick={() => reviewTradeDocument(doc,'rejected')}>Reject</button>}
        </div>
      </article>) : <p className="admin-empty">No export documents have been uploaded.</p>}
    </div>
    <div className="admin-block">
      <div className="admin-block-head"><h3 id="admin-orders">Trade order management</h3><span>{activeOrders.length} active</span></div>
      {orders.length ? orders.map((item) => <article className="admin-record" key={item.id}>
        <div className="admin-record-main"><div><h4>Order {item.id.slice(0,8).toUpperCase()}</h4><span className={'listing-status status-'+item.status}>{item.status}</span></div><p>Buyer account: {item.buyer_id}</p><p>Listing reference: {item.listing_id}</p><p>Quantity: {Number(item.quantity_kg).toLocaleString()} kg · Agreed price: {item.agreed_price ?? 'Not agreed'} {item.currency}</p><small>{new Date(item.created_at).toLocaleString()}</small></div>
        <div className="admin-actions">{item.status !== 'negotiating' && !['fulfilled','cancelled'].includes(item.status) && <button className="admin-secondary" disabled={busyId===item.id} onClick={() => changeStatus('orders',item.id,'negotiating')}>Negotiating</button>}{!['confirmed','fulfilled','cancelled'].includes(item.status) && <button className="button button-gold" disabled={busyId===item.id} onClick={() => changeStatus('orders',item.id,'confirmed')}>Confirm order</button>}{item.status === 'confirmed' && <button className="button button-gold" disabled={busyId===item.id} onClick={() => changeStatus('orders',item.id,'fulfilled')}>Mark fulfilled</button>}{!['fulfilled','cancelled'].includes(item.status) && <button className="admin-danger" disabled={busyId===item.id} onClick={() => changeStatus('orders',item.id,'cancelled')}>Cancel</button>}</div>
      </article>) : <p className="admin-empty">No trade orders yet.</p>}
    </div>
  </section>;
}