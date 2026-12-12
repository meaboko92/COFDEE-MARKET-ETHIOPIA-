import {useEffect,useState} from 'react';
import {supabase} from './lib/supabase';
const TYPES=[['fayda_national_id','Ethiopia Fayda National ID'],['passport','Passport'],['business_license','Business licence'],['tax_id','Tax ID / TIN certificate']];
const MIME=['application/pdf','image/jpeg','image/png'];
export default function CustomerVerificationPanel(){
 const [user,setUser]=useState(null),[admin,setAdmin]=useState(false),[businesses,setBusinesses]=useState([]),[docs,setDocs]=useState([]),[name,setName]=useState(''),[kind,setKind]=useState('supplier'),[phone,setPhone]=useState(''),[email,setEmail]=useState(''),[files,setFiles]=useState({}),[adultConfirm,setAdultConfirm]=useState(false),[busy,setBusy]=useState(false),[msg,setMsg]=useState(''),[err,setErr]=useState('');
 async function refresh(u){
  const a=await supabase.from('businesses').select('id,business_name,verification_status').eq('owner_id',u.id).order('created_at',{ascending:false});setBusinesses(a.data||[]);
  const d=await supabase.from('business_documents').select('id,business_id,document_type,file_name,storage_path,verification_status,businesses(business_name)').order('uploaded_at',{ascending:false});setDocs(d.data||[]);
 }
 useEffect(()=>{let live=true;(async()=>{const {data:{user:u}}=await supabase.auth.getUser();if(!live)return;setUser(u||null);if(!u)return;const p=await supabase.from('profiles').select('role').eq('id',u.id).maybeSingle();if(!live)return;setAdmin(p.data?.role==='admin');await refresh(u)})();return()=>{live=false}},[]);
 async function submit(e){
  e.preventDefault();const form=e.currentTarget;setErr('');setMsg('');if(!user){setErr('Sign in first.');return}
  const chosen=Object.entries(files).filter(([,f])=>f);if(!adultConfirm){setErr('An adult account holder or authorized adult representative must submit identity documents.');return}if(!name.trim()||!chosen.length){setErr('Enter your business/customer name and select at least one document.');return}
  const fileKeys=chosen.map(([,f])=>`${f.name}:${f.size}:${f.lastModified}`);if(new Set(fileKeys).size!==fileKeys.length){setErr('The same file appears to be selected for more than one document type. Choose the correct separate file for each field.');return}
  for(const [,f] of chosen){if(!MIME.includes(f.type)){setErr('PDF, JPG or PNG files only.');return}if(f.size>10*1024*1024){setErr('Each file must be 10 MB or smaller.');return}}
  setBusy(true);let bid=null;const paths=[];
  try{
   const b=await supabase.from('businesses').insert({owner_id:user.id,business_name:name.trim(),business_type:kind,country:'Ethiopia',phone:phone.trim()||null,email:email.trim()||user.email||null,verification_status:'pending'}).select('id').single();if(b.error)throw b.error;bid=b.data.id;
   for(const [type,f] of chosen){const safe=f.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-100),path=user.id+'/'+bid+'/'+crypto.randomUUID()+'-'+safe;
    const up=await supabase.storage.from('supplier-verification').upload(path,f,{contentType:f.type,upsert:false});if(up.error)throw up.error;paths.push(path);
    const ins=await supabase.from('business_documents').insert({business_id:bid,owner_id:user.id,document_type:type,file_name:f.name,storage_path:path,verification_status:'pending'});if(ins.error)throw ins.error;
   }
   setMsg('Documents uploaded securely. Status: Pending review.');setName('');setPhone('');setEmail('');setFiles({});form.reset();await refresh(user);
  }catch(x){if(paths.length)await supabase.storage.from('supplier-verification').remove(paths);if(bid)await supabase.from('businesses').delete().eq('id',bid).eq('owner_id',user.id);setErr(x.message||'Submission failed.')}
  finally{setBusy(false)}
 }
 async function review(d,status){
  setErr('');const u=await supabase.from('business_documents').update({verification_status:status}).eq('id',d.id);if(u.error){setErr(u.error.message);return}
  const all=await supabase.from('business_documents').select('verification_status').eq('business_id',d.business_id);if(all.error){setErr(all.error.message);return}
  const state=all.data?.length&&all.data.every(x=>x.verification_status==='verified')?'verified':all.data?.some(x=>x.verification_status==='rejected')?'rejected':'pending';
  const b=await supabase.from('businesses').update({verification_status:state}).eq('id',d.business_id);if(b.error)setErr(b.error.message);else{setMsg('Review status updated.');await refresh(user)}
 }
 async function view(path){const r=await supabase.storage.from('supplier-verification').createSignedUrl(path,60);if(r.error)setErr(r.error.message);else window.open(r.data.signedUrl,'_blank','noopener,noreferrer')}
 if(!supabase)return <section className="verify-section" id="verification">Database connection required.</section>;
 return <section className="verify-section" id="verification"><div className="verify-heading"><p className="eyebrow">SECURE CUSTOMER ONBOARDING</p><h2>Customer documents & identity verification</h2><p>Submit Fayda ID, passport, business licence or Tax ID certificate for manual review.</p></div>
 {!user?<div className="verify-card"><b>Sign in required</b><p>Sign in to your MEA BOKO account to submit documents and track your status.</p></div>:<>
 <form className="verify-card verify-form" onSubmit={submit}><h3>Submit your documents</h3><p className="verify-note">Do not enter your national ID number here. Upload only documents needed for business onboarding.</p>
 <label>Customer / business name<input value={name} onChange={e=>setName(e.target.value)} maxLength={120} required placeholder="Registered business or customer name"/></label>
 <div className="form-row"><label>Business category<select value={kind} onChange={e=>setKind(e.target.value)}><option value="supplier">Supplier</option><option value="buyer">Buyer</option><option value="exporter">Exporter</option><option value="broker">Broker / intermediary</option><option value="other">Other</option></select></label><label>Phone / WhatsApp<input value={phone} onChange={e=>setPhone(e.target.value)} maxLength={30} placeholder="+251…"/></label></div>
 <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} maxLength={254} placeholder={user.email||'Email address'}/></label>
 <label className="verify-adult-confirm"><input type="checkbox" checked={adultConfirm} onChange={e=>setAdultConfirm(e.target.checked)}/> I am 18 or older, or I am an authorized adult representative submitting these documents for the business.</label><div className="verify-file-grid">{TYPES.map(([k,label])=><label className="verify-file" key={k}><span>{label}</span><input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={e=>setFiles(v=>({...v,[k]:e.target.files?.[0]||null}))}/><small>{files[k]?.name||'PDF / JPG / PNG · Max 10 MB'}</small></label>)}</div>
 {err&&<p className="notice error-notice" role="alert">{err}</p>}{msg&&<p className="notice success-notice" role="status">{msg}</p>}<button className="button button-gold form-submit" disabled={busy}>{busy?'Uploading securely…':'Submit for verification'} ↗</button></form>
 <div className="verify-card"><h3>Your verification status</h3>{businesses.length?businesses.map(b=><div className="verify-business" key={b.id}><b>{b.business_name}</b><span className={'verify-status status-'+b.verification_status}>{b.verification_status}</span></div>):<p>No applications yet.</p>}</div>
 </>}
 {admin&&<div className="verify-card verify-admin"><h3>Admin review queue</h3><p>Only administrators can view submitted files and decide verification status.</p>{docs.map(d=><div className="verify-doc-row" key={d.id}><div><b>{d.businesses?.business_name||'Customer'}</b><small>{TYPES.find(x=>x[0]===d.document_type)?.[1]||d.document_type} · {d.file_name}</small><span className={'verify-status status-'+d.verification_status}>{d.verification_status}</span></div><div className="verify-actions"><button type="button" onClick={()=>view(d.storage_path)}>View file</button><button type="button" onClick={()=>review(d,'verified')}>Approve</button><button type="button" onClick={()=>review(d,'rejected')}>Reject</button></div></div>)}{!docs.length&&<p>No documents submitted.</p>}</div>}
 </section>
}