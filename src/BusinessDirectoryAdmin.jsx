import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabase';

const categories = [
  ['all', 'All categories'], ['importer', 'Importers'], ['exporter', 'Exporters'],
  ['supplier', 'Suppliers & Producers'], ['marketer', 'Marketers'],
  ['broker', 'Brokers & Agents'], ['roaster', 'Roasters & Processors'],
  ['logistics', 'Logistics & Warehousing'], ['other', 'Other Trade Services'],
];

export default function BusinessDirectoryAdmin() {
  const [rows, setRows] = useState([]);
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('pending');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!supabase) { setLoading(false); setError('Database connection unavailable.'); return; }
    setLoading(true); setError('');
    let request = supabase.from('businesses')
      .select('id,owner_id,business_name,business_type,registration_number,country,region,city,address,phone,email,verification_status,created_at')
      .order('created_at', { ascending: false }).limit(300);
    if (status !== 'all') request = request.eq('verification_status', status);
    if (category !== 'all') request = request.eq('business_type', category);
    const { data, error: queryError } = await request;
    if (queryError) { setError(queryError.message); setRows([]); }
    else setRows(data || []);
    setLoading(false);
  }, [category, status]);

  useEffect(() => { load(); }, [load]);

  const visibleRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((row) => [
      row.business_name, row.business_type, row.registration_number,
      row.country, row.region, row.city, row.email, row.phone,
    ].some((value) => String(value || '').toLowerCase().includes(term)));
  }, [rows, search]);

  async function updateStatus(row, nextStatus) {
    if (!supabase || !row?.id || !['verified', 'rejected', 'pending'].includes(nextStatus)) return;
    const label = nextStatus === 'verified' ? 'approve and publish' : nextStatus === 'rejected' ? 'reject' : 'return to pending';
    if (!window.confirm('Are you sure you want to ' + label + ' ' + row.business_name + '?')) return;
    setBusyId(row.id); setError(''); setNotice('');
    const { error: updateError } = await supabase.from('businesses')
      .update({ verification_status: nextStatus })
      .eq('id', row.id);
    setBusyId('');
    if (updateError) { setError(updateError.message); return; }
    setNotice(nextStatus === 'verified'
      ? 'Business approved. It can now appear in the public directory.'
      : nextStatus === 'rejected' ? 'Business application rejected.' : 'Business returned to pending review.');
    await load();
  }

  return <section className="admin-block business-directory-admin" id="admin-business-directory">
    <div className="admin-block-head">
      <div><h3>MEA BOKO Business Directory</h3><p className="account-hint">Review business applications and manage public directory publication.</p></div>
      <button className="button button-dark" type="button" onClick={load} disabled={loading}>{loading ? 'Loading…' : 'Refresh directory ↻'}</button>
    </div>
    <div className="business-admin-filters">
      <label>Application status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="pending">Pending review</option><option value="verified">Verified / published</option><option value="rejected">Rejected</option><option value="all">All statuses</option></select></label>
      <label>Business category<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="business-admin-search">Search businesses<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, country, city, email…" /></label>
    </div>
    {error && <p className="notice error-notice" role="alert">{error}</p>}
    {notice && <p className="notice account-message" role="status">{notice}</p>}
    <p className="account-hint">{visibleRows.length} businesses shown (up to 300 most recent for the selected filters).</p>
    {loading ? <p className="admin-empty">Loading business applications…</p> : visibleRows.length ? <div className="business-admin-list">
      {visibleRows.map((row) => <article className="business-admin-card" key={row.id}>
        <div className="business-admin-card-head"><div><h4>{row.business_name}</h4><p>{[row.city, row.region, row.country].filter(Boolean).join(', ') || 'Location not provided'}</p></div><span className={'business-admin-status status-' + row.verification_status}>{row.verification_status}</span></div>
        <dl>
          <div><dt>Category</dt><dd>{categories.find(([value]) => value === row.business_type)?.[1] || row.business_type}</dd></div>
          <div><dt>Registration no.</dt><dd>{row.registration_number || 'Not supplied'}</dd></div>
          <div><dt>Business email</dt><dd>{row.email || 'Not supplied'}</dd></div>
          <div><dt>Phone</dt><dd>{row.phone || 'Not supplied'}</dd></div>
          <div><dt>Submitted</dt><dd>{row.created_at ? new Date(row.created_at).toLocaleString() : '—'}</dd></div>
        </dl>
        <div className="business-admin-actions">
          {row.verification_status !== 'verified' && <button className="button button-gold" type="button" disabled={busyId === row.id} onClick={() => updateStatus(row, 'verified')}>Approve & publish</button>}
          {row.verification_status !== 'rejected' && <button className="admin-danger" type="button" disabled={busyId === row.id} onClick={() => updateStatus(row, 'rejected')}>Reject</button>}
          {row.verification_status !== 'pending' && <button className="admin-secondary" type="button" disabled={busyId === row.id} onClick={() => updateStatus(row, 'pending')}>Return to pending</button>}
        </div>
      </article>)}
    </div> : <p className="admin-empty">No business records match these filters.</p>}
    <style>{`
      .business-admin-filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:14px 0}
      .business-admin-filters label{display:grid;gap:6px;font-size:13px;font-weight:650}
      .business-admin-filters input,.business-admin-filters select{min-width:0;width:100%;box-sizing:border-box;padding:11px;border:1px solid #d9e0e8;border-radius:9px;background:#fff;font:inherit}
      .business-admin-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px}
      .business-admin-card{border:1px solid #e1e7e4;border-radius:12px;padding:14px;background:#fff;min-width:0}
      .business-admin-card-head{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
      .business-admin-card h4{margin:0 0 5px;overflow-wrap:anywhere}.business-admin-card p{margin:0;color:#64748b;font-size:13px}
      .business-admin-status{font-size:11px;text-transform:uppercase;font-weight:750;padding:5px 8px;border-radius:20px;background:#eef2f7;white-space:nowrap}
      .business-admin-status.status-verified{background:#e5f4e9;color:#17633c}.business-admin-status.status-rejected{background:#fff0ef;color:#a52a22}
      .business-admin-card dl{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:14px 0}
      .business-admin-card dl div{min-width:0}.business-admin-card dt{font-size:11px;color:#64748b}.business-admin-card dd{margin:2px 0 0;font-size:13px;overflow-wrap:anywhere}
      .business-admin-actions{display:flex;flex-wrap:wrap;gap:8px}
      @media(max-width:700px){.business-admin-filters{grid-template-columns:1fr}.business-admin-card dl{grid-template-columns:1fr 1fr}}
    `}</style>
  </section>;
}
