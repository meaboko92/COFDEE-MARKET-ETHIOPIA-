import { useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

const categories = ['All categories', 'Coffee & Agriculture', 'Export & Logistics', 'Sales & Marketing', 'Office & Administration', 'Technology', 'Hospitality', 'Other'];
const types = ['All job types', 'Full-time', 'Part-time', 'Contract', 'Temporary', 'Internship'];

export default function JobFinder() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All categories');
  const [jobType, setJobType] = useState('All job types');
  const [location, setLocation] = useState('');
  const [user, setUser] = useState(null);
  const [showEmployerForm, setShowEmployerForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadJobs() {
    if (!supabase) { setLoading(false); return; }
    setLoading(true);
    const [{ data, error: jobsError }, { data: authData }] = await Promise.all([
      supabase.from('job_listings').select('id,title,company_name,location,category,job_type,workplace_type,description,requirements,salary_range,application_deadline,created_at').eq('status', 'published').order('created_at', { ascending: false }).limit(100),
      supabase.auth.getUser(),
    ]);
    if (jobsError) setError(jobsError.message);
    else setJobs(data || []);
    setUser(authData?.user || null);
    setLoading(false);
  }

  useEffect(() => { loadJobs(); }, []);

  const filteredJobs = useMemo(() => {
    const term = query.trim().toLowerCase();
    return jobs.filter((job) => {
      const text = [job.title, job.company_name, job.location, job.category, job.description, job.requirements].join(' ').toLowerCase();
      return (!term || text.includes(term)) &&
        (category === 'All categories' || job.category === category) &&
        (jobType === 'All job types' || job.job_type === jobType) &&
        (!location.trim() || String(job.location || '').toLowerCase().includes(location.trim().toLowerCase()));
    });
  }, [jobs, query, category, jobType, location]);

  async function submitJob(event) {
    event.preventDefault();
    if (!supabase || !user) { setError('Sign in to your MEA BOKO account before posting a job.'); return; }
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const job = {
      employer_id: user.id,
      title: String(form.get('title') || '').trim(),
      company_name: String(form.get('company_name') || '').trim(),
      location: String(form.get('location') || '').trim(),
      category: String(form.get('category') || 'Other'),
      job_type: String(form.get('job_type') || 'Full-time'),
      workplace_type: String(form.get('workplace_type') || 'On-site'),
      description: String(form.get('description') || '').trim(),
      requirements: String(form.get('requirements') || '').trim() || null,
      salary_range: String(form.get('salary_range') || '').trim() || null,
      application_deadline: String(form.get('application_deadline') || '') || null,
      status: 'pending',
    };
    setBusy(true); setError(''); setNotice('');
    const { error: insertError } = await supabase.from('job_listings').insert(job);
    setBusy(false);
    if (insertError) { setError(insertError.message); return; }
    setNotice('Your job posting was submitted for review. It will appear publicly after approval.');
    setShowEmployerForm(false);
    formElement.reset();
  }

  async function applyForJob(event) {
    event.preventDefault();
    if (!supabase || !user) { setError('Sign in to your MEA BOKO account before applying.'); return; }
    const form = new FormData(event.currentTarget);
    const application = {
      job_id: selectedJob.id,
      applicant_id: user.id,
      applicant_name: String(form.get('applicant_name') || '').trim(),
      contact_email: String(form.get('contact_email') || '').trim(),
      contact_phone: String(form.get('contact_phone') || '').trim() || null,
      cover_note: String(form.get('cover_note') || '').trim() || null,
    };
    setBusy(true); setError('');
    const { error: insertError } = await supabase.from('job_applications').insert(application);
    setBusy(false);
    if (insertError) { setError(insertError.code === '23505' ? 'You have already applied for this job.' : insertError.message); return; }
    setNotice('Your application has been submitted successfully.');
    setSelectedJob(null);
  }

  return (
    <section className="job-finder-section section-wrap" id="job-finder">
      <div className="section-head">
        <div><p className="eyebrow">MEA BOKO CAREER CONNECTIONS</p><h2>Find your next opportunity.</h2><p>Discover opportunities in Ethiopia’s coffee value chain and related business sectors.</p></div>
        <button className="button button-dark" type="button" onClick={() => { setShowEmployerForm((value) => !value); setError(''); }}> {showEmployerForm ? 'Close form' : 'Post a job'} <span>↗</span></button>
      </div>
      <div className="job-finder-intro"><strong>For job seekers and employers</strong><span>Job postings are reviewed before publication. Never pay a recruiter to apply or share passwords, bank details or identity numbers through this page.</span></div>
      {notice && <div className="notice success-notice" role="status">{notice}</div>}
      {error && <div className="notice error-notice" role="alert">{error}</div>}
      {showEmployerForm && <form className="job-form" onSubmit={submitJob}>
        <h3>Submit a job vacancy</h3>
        {!user && <p className="job-form-hint">Please sign in to your MEA BOKO account before submitting a vacancy.</p>}
        <div className="form-row"><label>Job title<input name="title" required maxLength="140" placeholder="e.g. Coffee Quality Assistant" /></label><label>Company / employer<input name="company_name" required maxLength="140" placeholder="Business name" /></label></div>
        <div className="form-row"><label>Location<input name="location" required maxLength="120" placeholder="e.g. Addis Ababa, Ethiopia" /></label><label>Category<select name="category">{categories.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label></div>
        <div className="form-row"><label>Job type<select name="job_type">{types.slice(1).map((item) => <option key={item}>{item}</option>)}</select></label><label>Work arrangement<select name="workplace_type"><option>On-site</option><option>Hybrid</option><option>Remote</option></select></label></div>
        <label>Job description<textarea name="description" required minLength="30" maxLength="5000" rows="5" placeholder="Describe the role and responsibilities…" /></label>
        <label>Requirements (optional)<textarea name="requirements" maxLength="3000" rows="3" placeholder="Skills, experience or qualifications…" /></label>
        <div className="form-row"><label>Salary range (optional)<input name="salary_range" maxLength="100" placeholder="e.g. Negotiable" /></label><label>Application deadline<input name="application_deadline" type="date" min={new Date().toISOString().slice(0,10)} /></label></div>
        <button className="button button-gold" disabled={busy || !user}>{busy ? 'Submitting…' : 'Submit for review'} <span>↗</span></button>
      </form>}
      <div className="job-search-controls">
        <input aria-label="Search jobs" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search job title, company or skills…" />
        <input aria-label="Filter by location" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Location" />
        <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Filter by job type" value={jobType} onChange={(event) => setJobType(event.target.value)}>{types.map((item) => <option key={item}>{item}</option>)}</select>
      </div>
      {loading ? <div className="empty-market">Loading job opportunities…</div> : !isSupabaseConfigured ? <div className="empty-market"><h3>Job Finder database setup required</h3><p>Connect Supabase and apply the Job Finder database migration to publish vacancies.</p></div> : filteredJobs.length ? <div className="job-listings-grid">{filteredJobs.map((job) => <article className="job-card" key={job.id}>
        <div className="job-card-top"><span className="job-category">{job.category}</span><span className="job-type">{job.job_type}</span></div>
        <h3>{job.title}</h3><p className="job-company">{job.company_name}</p><p className="job-location">⌖ {job.location} · {job.workplace_type}</p>
        <p className="job-description">{job.description}</p>
        {job.salary_range && <p className="job-salary">{job.salary_range}</p>}
        <div className="job-card-bottom"><small>{job.application_deadline ? 'Apply by ' + new Date(job.application_deadline + 'T00:00:00').toLocaleDateString() : 'Applications open'}</small><button className="button button-dark" type="button" onClick={() => { setSelectedJob(job); setError(''); }}>Apply now <span>↗</span></button></div>
      </article>)}</div> : <div className="empty-market"><span className="empty-icon">✳</span><h3>{jobs.length ? 'No matching opportunities' : 'No published vacancies yet'}</h3><p>{jobs.length ? 'Try another keyword or filter.' : 'Approved employer vacancies will appear here. Employers can submit a job for review.'}</p></div>}
      {selectedJob && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedJob(null); }}><section className="inquiry-modal" role="dialog" aria-modal="true" aria-labelledby="job-apply-title"><button className="modal-close" type="button" onClick={() => setSelectedJob(null)} aria-label="Close">×</button><p className="eyebrow">JOB APPLICATION</p><h2 id="job-apply-title">{selectedJob.title}</h2><p className="modal-subtitle">{selectedJob.company_name} · {selectedJob.location}</p><p>{selectedJob.description}</p>{!user ? <p className="job-form-hint">Sign in to your MEA BOKO account to submit an application.</p> : <form onSubmit={applyForJob}><label>Your name<input name="applicant_name" required maxLength="120" /></label><label>Email address<input name="contact_email" type="email" required maxLength="254" /></label><label>Phone (optional)<input name="contact_phone" type="tel" maxLength="40" /></label><label>Short introduction (optional)<textarea name="cover_note" rows="4" maxLength="2000" placeholder="Briefly introduce your relevant experience…" /></label><button className="button button-dark form-submit" disabled={busy}>{busy ? 'Submitting…' : 'Submit application'} <span>↗</span></button></form>}</section></div>}
    </section>
  );
}
