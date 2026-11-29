import { useCallback, useEffect, useState } from 'react';
import { supabase } from './lib/supabase';

const emptyForm = { company_name:'', country:'', contact_person:'', email:'', phone:'', website:'', buyer_type:'Importer / roaster', coffee_origin_interest:'', product_interest:'Green coffee', estimated_volume:'', source_url:'', notes:'', status:'research' };

export default function PrivateBuyerLeads() {
  const [rows,setRows] = useState([]);
  const [form,setForm] = useState(emptyForm);
  const [search,setSearch] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');

  const load = useCallback(async () => {
    if (!supabase) return;
    const { data, error: loadError } = await supabase.from('international_buyer_leads')
      .select('id,company_name,country,contact_person,email,phone,website,buyer_type,coffee_origin_interest,product_interest,estimated_volume,source_url,notes,status,created_at')
      .order('created_at',{ascending:false}).limit(500);
    if (loadError) setError(loadError.message);
    else { setRows(data || []); setError(''); }
  },[]);

  useEffect(() => { load(); },[load]);

  async function addLead(event) {
    event.preventDefault();
    if (!form.company_name.trim()) { setError('Company name is required.'); return; }
    setBusy(true); setError(''); setNotice('');
    const { data: authData } = await supabase.auth.getUser();
    const { error: insertError } = await supabase.from('international_buyer_leads').insert({
      ...form,
      company_name:form.company_name.trim(),
      created_by:authData.user?.id || null,
    });
    setBusy(false);
    if (insertError) { setError(insertError.message); return; }
    setForm(emptyForm); setNotice('Buyer lead saved privately in the MEA BOKO admin database.'); await load();
  }

  async function updateStatus(id,status) {
    const { error: updateError } = await supabase.from('international_buyer_leads').update({status,updated_at:new Date().toISOString()}).eq('id',id);
    if (updateError) setError(updateError.message); else { setNotice('Buyer lead status updated.'); await load(); }
  }

  const filtered = rows.filter((row) => [row.company_name,row.country,row.contact_person,row.email,row.coffee_origin_interest].some((value) => String(value || '').toLowerCase().includes(search.toLowerCase())));

  return <div className="admin-block private-buyer-crm">
    <div className="admin-block-head"><div><h3>International coffee buyers · private CRM</h3><small>Administrator-only records · not displayed on the public website</small></div><span>{rows.length} private leads</span></div>
    <div className="notice">Confidential: buyer contacts and notes are stored in Supabase with administrator-only Row Level Security. Do not enter sensitive payment credentials or passwords.</div>
    {error && <div className="notice error-notice">{error}</div>}
    {notice && <div className="notice account-message">{notice}</div>}
    <form className="private-buyer-form" onSubmit={addLead}>
      <label>Buyer / company name *<input required value={form.company_name} onChange={e=>setForm({...form,company_name:e.target.value})} placeholder="Company name" /></label>
      <label>Country<input value={form.country} onChange={e=>setForm({...form,country:e.target.value})} placeholder="Country" /></label>
      <label>Contact person<input value={form.contact_person} onChange={e=>setForm({...form,contact_person:e.target.value})} placeholder="Name" /></label>
      <label>Email<input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="Business email" /></label>
      <label>Phone<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Business phone" /></label>
      <label>Website<input type="url" value={form.website} onChange={e=>setForm({...form,website:e.target.value})} placeholder="https://" /></label>
      <label>Buyer type<select value={form.buyer_type} onChange={e=>setForm({...form,buyer_type:e.target.value})}><option>Importer / roaster</option><option>Green coffee trader</option><option>Wholesale buyer</option><option>Retail / brand</option><option>Distributor</option><option>Other</option></select></label>
      <label>Interested Ethiopian origins<input value={form.coffee_origin_interest} onChange={e=>setForm({...form,coffee_origin_interest:e.target.value})} placeholder="Guji, Sidama, Yirgacheffe…" /></label>
      <label>Product interest<input value={form.product_interest} onChange={e=>setForm({...form,product_interest:e.target.value})} placeholder="Washed green coffee, natural…" /></label>
      <label>Estimated volume<input value={form.estimated_volume} onChange={e=>setForm({...form,estimated_volume:e.target.value})} placeholder="e.g. 1 container / month" /></label>
      <label>Source URL<input type="url" value={form.source_url} onChange={e=>setForm({...form,source_url:e.target.value})} placeholder="Public company/source page" /></label>
      <label>Internal notes<textarea rows="3" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Private qualification notes" /></label>
      <button className="button button-gold" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save private buyer lead'}</button>
    </form>
    <div className="private-buyer-list-head"><h4>Private buyer pipeline</h4><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search private leads…" /></div>
    {filtered.length ? filtered.map(row=><article className="admin-record" key={row.id}>
      <div className="admin-record-main"><div><h4>{row.company_name}</h4><span className={'listing-status status-'+row.status}>{row.status.replaceAll('_',' ')}</span></div>
      <p>{[row.country,row.buyer_type,row.contact_person].filter(Boolean).join(' · ') || 'Buyer profile details pending'}</p>
      <p>{[row.email,row.phone,row.website].filter(Boolean).join(' · ') || 'No contact details recorded'}</p>
      <p>Origins: {row.coffee_origin_interest || 'Not recorded'} · Products: {row.product_interest || 'Not recorded'} · Volume: {row.estimated_volume || 'Not recorded'}</p>
      {row.notes && <p>Private notes: {row.notes}</p>}
      {row.source_url && <p><a href={row.source_url} target="_blank" rel="noreferrer">Source ↗</a></p>}
      <small>Added {new Date(row.created_at).toLocaleString()}</small></div>
      <div className="admin-actions"><select aria-label={'Update status for '+row.company_name} value={row.status} onChange={e=>updateStatus(row.id,e.target.value)}>{['research','not_contacted','contacted','responded','qualified','inactive'].map(status=><option key={status} value={status}>{status.replaceAll('_',' ')}</option>)}</select></div>
    </article>) : <p className="admin-empty">No private buyer leads yet. Add a buyer above to begin your pipeline.</p>}
  </div>;
}
