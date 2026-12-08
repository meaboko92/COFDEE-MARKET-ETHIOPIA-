import { useMemo, useState } from 'react';

const categories = ['For you', 'Coffee & Agriculture', 'Business & Trade', 'Education', 'Jobs', 'Music & Culture', 'Faith & Community', 'Travel'];
const clips = [
  { id: 1, title: 'From Ethiopian farms to the world', creator: 'MEA BOKO Market', category: 'Coffee & Agriculture', duration: '0:28', tone: 'coffee', views: '2.4K', description: 'Discover coffee origins, producers and the people behind every harvest.' },
  { id: 2, title: 'Build your next business connection', creator: 'MEA BOKO Business', category: 'Business & Trade', duration: '0:34', tone: 'trade', views: '1.8K', description: 'Ideas and practical learning for local and global trade.' },
  { id: 3, title: 'A small lesson can open a big door', creator: 'MEA BOKO Academy', category: 'Education', duration: '0:19', tone: 'learn', views: '980', description: 'Short learning moments from the MEA BOKO community.' },
  { id: 4, title: 'Culture, music and shared stories', creator: 'MEA BOKO Culture', category: 'Music & Culture', duration: '0:42', tone: 'culture', views: '3.1K', description: 'Celebrate creativity, heritage and community voices.' },
  { id: 5, title: 'Explore places and people', creator: 'MEA BOKO Travel', category: 'Travel', duration: '0:31', tone: 'travel', views: '1.2K', description: 'Discover destinations, local knowledge and travel stories.' },
  { id: 6, title: 'Find opportunities and grow skills', creator: 'MEA BOKO Jobs', category: 'Jobs', duration: '0:25', tone: 'jobs', views: '760', description: 'Career information, skills and opportunity awareness.' },
];

function ClipCard({ clip, liked, onLike }) {
  return <article className="short-card">
    <div className={`short-visual tone-${clip.tone}`}>
      <div className="short-visual-glow"></div>
      <span className="short-brand-stamp">MEA BOKO</span>
      <span className="short-play" aria-hidden="true">▶</span>
      <span className="short-duration">{clip.duration}</span>
      <div className="short-visual-copy"><small>{clip.category}</small><strong>{clip.title}</strong></div>
      <span className="short-demo-label">PREVIEW CARD</span>
    </div>
    <div className="short-card-info">
      <div><strong>{clip.creator}</strong><p>{clip.description}</p><span className="short-views">{clip.views} views · {clip.category}</span></div>
      <button className={liked ? 'short-like liked' : 'short-like'} onClick={() => onLike(clip.id)} aria-label={liked ? 'Unlike video' : 'Like video'}>{liked ? '♥' : '♡'}</button>
    </div>
  </article>;
}

export default function ShortsApp() {
  const [category, setCategory] = useState('For you');
  const [search, setSearch] = useState('');
  const [liked, setLiked] = useState([]);
  const [showUploadInfo, setShowUploadInfo] = useState(false);
  const visible = useMemo(() => clips.filter(clip => {
    const matchesCategory = category === 'For you' || clip.category === category;
    const term = search.trim().toLowerCase();
    const matchesSearch = !term || [clip.title, clip.creator, clip.category, clip.description].join(' ').toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  }), [category, search]);

  function toggleLike(id) {
    setLiked(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }

  return <div className="shorts-shell">
    <header className="shorts-header">
      <a href="./" className="shorts-brand"><span className="shorts-mark">MB</span><span><b>MEA BOKO</b><small>SHORTS & REELS</small></span></a>
      <nav><a href="./">Main marketplace</a><a href="./faith.html">Global Faith</a><a href="#categories">Explore</a></nav>
      <button className="short-upload" onClick={() => setShowUploadInfo(true)}>＋ Create video</button>
    </header>

    <main>
      <section className="shorts-hero">
        <div><span className="shorts-eyebrow">WATCH · LEARN · SHARE</span><h1>Your world,<br/><em>in short videos.</em></h1><p>Discover ideas, opportunities, culture and stories from the MEA BOKO community.</p><a className="shorts-cta" href="#feed">Explore videos <span>→</span></a></div>
        <div className="shorts-hero-art"><div className="hero-phone"><div className="hero-phone-top"></div><div className="hero-phone-play">▶</div><span>MEA BOKO</span></div><div className="hero-orbit hero-orbit-a"></div><div className="hero-orbit hero-orbit-b"></div><b className="hero-float hero-float-one">CREATE</b><b className="hero-float hero-float-two">CONNECT</b></div>
      </section>

      <section className="shorts-content" id="feed">
        <div className="shorts-heading"><div><span className="shorts-eyebrow">COMMUNITY VIDEO</span><h2>Discover Shorts & Reels</h2><p>Browse short-form video topics across MEA BOKO mini-apps.</p></div><label className="short-search"><span>⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search videos" aria-label="Search videos"/></label></div>
        <div className="short-categories" id="categories">{categories.map(item => <button key={item} onClick={() => setCategory(item)} className={category === item ? 'selected' : ''}>{item}</button>)}</div>
        <div className="short-grid">{visible.map(clip => <ClipCard key={clip.id} clip={clip} liked={liked.includes(clip.id)} onLike={toggleLike}/>)}{visible.length === 0 && <p className="short-empty">No preview videos match your search. Try another category or search term.</p>}</div>
        <div className="shorts-note"><span>ⓘ</span><p><b>Preview stage:</b> These are sample video cards, not published or playable user videos. Video upload, playback, creator accounts and comments will be connected after secure media storage, moderation and copyright controls are ready.</p></div>
      </section>
    </main>

    <footer className="shorts-footer"><a href="./" className="shorts-brand"><span className="shorts-mark">MB</span><span><b>MEA BOKO</b><small>SHORTS & REELS</small></span></a><p>Useful stories. Creative voices. Respectful community.</p><a href="./">Back to MEA BOKO ↗</a></footer>

    {showUploadInfo && <div className="short-modal-backdrop" onClick={() => setShowUploadInfo(false)}><section className="short-modal" role="dialog" aria-modal="true" aria-labelledby="upload-title" onClick={event => event.stopPropagation()}><button className="short-modal-close" onClick={() => setShowUploadInfo(false)} aria-label="Close">×</button><span className="shorts-eyebrow">CREATOR STUDIO</span><h2 id="upload-title">Create your first video</h2><p>Creator uploads are planned for the next release. Before publishing opens, MEA BOKO will add secure video storage, account permissions, copyright checks, reporting and content moderation.</p><button className="shorts-cta" onClick={() => setShowUploadInfo(false)}>Got it</button></section></div>}
  </div>;
}
