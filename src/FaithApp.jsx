import { useMemo, useState } from 'react';

const communities = [
  { id: 'christian', title: 'Christian Worship', group: 'Faith communities', description: 'Church directories, worship schedules, Bible learning, ministries and choir communities.', symbol: '✝', tags: ['Churches', 'Bible learning', 'Choirs'] },
  { id: 'islamic', title: 'Islamic Community', group: 'Faith communities', description: 'Mosque directories, Quran learning, Islamic education and community events.', symbol: '☪', tags: ['Mosques', 'Quran learning', 'Education'] },
  { id: 'buddhist', title: 'Buddhist Community', group: 'Faith communities', description: 'Buddhist teachings, meditation traditions, learning resources and community centers.', symbol: '☸', tags: ['Teachings', 'Meditation', 'Centers'] },
  { id: 'hindu', title: 'Hindu Community', group: 'Faith communities', description: 'Hindu traditions, temples, cultural learning and community programs.', symbol: 'ॐ', tags: ['Temples', 'Culture', 'Learning'] },
  { id: 'jewish', title: 'Jewish Community', group: 'Faith communities', description: 'Jewish heritage, learning resources, community organizations and events.', symbol: '✡', tags: ['Heritage', 'Learning', 'Community'] },
  { id: 'sikh', title: 'Sikh Community', group: 'Faith communities', description: 'Sikh teachings, gurdwara directories, service and community activities.', symbol: '☬', tags: ['Gurdwaras', 'Service', 'Learning'] },
  { id: 'jain', title: 'Jain Community', group: 'Faith communities', description: 'Jain philosophy, learning, community resources and cultural events.', symbol: ' अहिंसा ', tags: ['Philosophy', 'Learning', 'Culture'] },
  { id: 'bahai', title: 'Baháʼí Community', group: 'Faith communities', description: 'Community learning, devotional gatherings and service initiatives.', symbol: '✦', tags: ['Learning', 'Gatherings', 'Service'] },
  { id: 'shinto-tao', title: 'Shinto & Taoist Traditions', group: 'Faith communities', description: 'Cultural traditions, history, learning resources and community activities.', symbol: '☯', tags: ['Traditions', 'History', 'Culture'] },
  { id: 'indigenous', title: 'Indigenous & Traditional Knowledge', group: 'Faith communities', description: 'Community-led cultural heritage and traditional knowledge shared with consent.', symbol: '◇', tags: ['Heritage', 'Oral history', 'Culture'] },
  { id: 'other', title: 'Other Beliefs & Philosophies', group: 'Faith communities', description: 'A respectful space for other religious, spiritual and non-religious philosophical communities.', symbol: '◎', tags: ['Learning', 'Dialogue', 'Community'] },
];

const programs = [
  { id: 'meditation', title: 'Meditation Studio', symbol: '◌', description: 'Guided relaxation, breathing timers, mindfulness education and personal practice schedules.', group: 'Wellness & learning' },
  { id: 'academy', title: 'Faith Academy', symbol: '▤', description: 'Courses, lessons and educational programs published by approved organizations.', group: 'Wellness & learning' },
  { id: 'library', title: 'Interfaith Library', symbol: '▥', description: 'A searchable collection of learning resources, publications and cultural history.', group: 'Wellness & learning' },
  { id: 'peace', title: 'Peace & Dialogue Center', symbol: '♧', description: 'Interfaith dialogue, cultural exchange, community cooperation and peace projects.', group: 'Community' },
  { id: 'events', title: 'Events & Heritage', symbol: '▦', description: 'Community gatherings, cultural festivals, conferences and heritage destinations.', group: 'Community' },
  { id: 'charity', title: 'Community Service', symbol: '♡', description: 'Voluntary service and transparent community-support initiatives.', group: 'Community' },
  { id: 'singerzone', title: 'SingerZone', symbol: '♫', description: 'Artist profiles, musicians, music releases, studios, collaborations and booking inquiries.', group: 'Creative zone' },
  { id: 'choirzone', title: 'ChoirZone', symbol: '♬', description: 'Choir directories, group profiles, rehearsal information and performance opportunities.', group: 'Creative zone' },
];

const groups = ['All', 'Faith communities', 'Wellness & learning', 'Community', 'Creative zone'];

function Card({ item, onOpen }) {
  return <article className="faith-card">
    <div className="faith-symbol" aria-hidden="true">{item.symbol}</div>
    <div className="faith-card-copy">
      <span className="faith-eyebrow">{item.group}</span>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
      {item.tags && <div className="faith-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div>}
      <button className="faith-text-button" onClick={() => onOpen(item)}>Explore section <span aria-hidden="true">→</span></button>
    </div>
  </article>;
}

export default function FaithApp() {
  const [activeGroup, setActiveGroup] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const matchesSearch = item => {
    const term = search.trim().toLowerCase();
    return !term || [item.title, item.description, item.group, ...(item.tags || [])].join(' ').toLowerCase().includes(term);
  };
  const visibleCommunities = useMemo(() => communities.filter(item =>
    (activeGroup === 'All' || activeGroup === 'Faith communities') && matchesSearch(item)
  ), [activeGroup, search]);
  const visiblePrograms = useMemo(() => programs.filter(item =>
    (activeGroup === 'All' || item.group === activeGroup) && matchesSearch(item)
  ), [activeGroup, search]);

  return <div className="faith-shell">
    <header className="faith-header">
      <a className="faith-brand" href="./faith.html" aria-label="MEA BOKO Global Faith home">
        <span className="faith-brand-mark">MB</span>
        <span><strong>MEA BOKO</strong><small>GLOBAL FAITH & CULTURE</small></span>
      </a>
      <nav className="faith-nav" aria-label="Main navigation">
        <a href="#communities">Communities</a>
        <a href="#programs">Programs</a>
        <a href="#principles">Our principles</a>
        <a className="faith-coffee-link" href="./">Coffee marketplace ↗</a>
      </nav>
    </header>

    <main>
      <section className="faith-hero">
        <div className="faith-hero-content">
          <span className="faith-kicker">ONE PLATFORM · MANY COMMUNITIES</span>
          <h1>Faith, culture and<br/><em>human connection.</em></h1>
          <p>Discover religious communities, explore learning resources, find cultural events and connect through music, meditation and peaceful dialogue.</p>
          <div className="faith-hero-actions">
            <a className="faith-primary-button" href="#communities">Explore communities <span>→</span></a>
            <a className="faith-secondary-button" href="#programs">Discover programs</a>
          </div>
          <div className="faith-hero-note"><span className="faith-live-dot"></span> An inclusive directory for learning and community connection</div>
        </div>
        <div className="faith-hero-art" aria-label="Abstract illustration of connection and community">
          <div className="faith-orbit orbit-one"></div><div className="faith-orbit orbit-two"></div>
          <div className="faith-orbit-core"><span>MB</span><small>TOGETHER</small></div>
          <div className="faith-orbit-label label-one">LEARN</div><div className="faith-orbit-label label-two">CONNECT</div><div className="faith-orbit-label label-three">RESPECT</div>
        </div>
      </section>

      <section className="faith-stats" aria-label="Platform principles">
        <div><strong>Inclusive</strong><span>Many traditions and perspectives</span></div>
        <div><strong>Independent</strong><span>Communities manage their own spaces</span></div>
        <div><strong>Connected</strong><span>Shared discovery and learning tools</span></div>
      </section>

      <section className="faith-section" id="communities">
        <div className="faith-section-heading">
          <div><span className="faith-kicker">DISCOVER & LEARN</span><h2>Faith communities</h2><p>Explore community information and resources. Participation and profile visibility are always voluntary.</p></div>
          <span className="faith-count">{communities.length} community spaces</span>
        </div>
        <div className="faith-controls">
          <label className="faith-search"><span aria-hidden="true">⌕</span><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search communities and programs" aria-label="Search communities and programs"/></label>
          <div className="faith-filters" aria-label="Filter sections">{groups.map(group => <button key={group} className={activeGroup === group ? 'active' : ''} onClick={() => setActiveGroup(group)}>{group}</button>)}</div>
        </div>
        <div className="faith-grid" aria-live="polite">
          {visibleCommunities.map(item => <Card key={item.id} item={item} onOpen={setSelected}/>)}
          {visibleCommunities.length === 0 && <p className="faith-empty">No community sections match this filter. Choose “All” or “Faith communities” to browse them.</p>}
        </div>
      </section>

      <section className="faith-program-section" id="programs">
        <div className="faith-section-heading">
          <div><span className="faith-kicker">LEARN · PRACTICE · PARTICIPATE</span><h2>Programs & experiences</h2><p>Shared services that support education, wellbeing, creativity and community participation.</p></div>
        </div>
        <div className="faith-program-grid">
          {visiblePrograms.map(item => <Card key={item.id} item={item} onOpen={setSelected}/>)}
          {visiblePrograms.length === 0 && <p className="faith-empty">No programs match this filter. Choose “All” to browse every program.</p>}
        </div>
      </section>

      <section className="faith-principles" id="principles">
        <span className="faith-kicker">A SHARED COMMITMENT</span>
        <h2>Different beliefs.<br/><em>Equal respect.</em></h2>
        <div className="faith-principle-grid">
          <div><b>01</b><h3>Voluntary participation</h3><p>No one is required to join, disclose beliefs or take part in religious activities.</p></div>
          <div><b>02</b><h3>Community independence</h3><p>Each organization controls its own teachings, events, representatives and content.</p></div>
          <div><b>03</b><h3>Privacy by default</h3><p>Personal religious affiliation is private and is never used for advertising or profiling.</p></div>
          <div><b>04</b><h3>Respectful dialogue</h3><p>Harassment and religious hatred are not welcome. Disagreement must remain respectful.</p></div>
        </div>
      </section>

      <section className="faith-join">
        <div><span className="faith-kicker">COMMUNITY PARTNERSHIPS</span><h2>Build a space for your community.</h2><p>Organization registration, verification and publishing workflows will be introduced after the security and privacy review.</p></div>
        <span className="faith-coming-soon">Organization onboarding · Coming in a later release</span>
      </section>
    </main>

    <footer className="faith-footer"><a className="faith-brand" href="./faith.html"><span className="faith-brand-mark">MB</span><span><strong>MEA BOKO</strong><small>GLOBAL FAITH & CULTURE</small></span></a><p>Learning, culture and connection with respect for every community.</p><a href="./">Return to MEA BOKO marketplace ↗</a></footer>

    {selected && <div className="faith-modal-backdrop" role="presentation" onClick={() => setSelected(null)}>
      <section className="faith-modal" role="dialog" aria-modal="true" aria-labelledby="faith-modal-title" onClick={event => event.stopPropagation()}>
        <button className="faith-modal-close" onClick={() => setSelected(null)} aria-label="Close">×</button>
        <span className="faith-kicker">{selected.group}</span><div className="faith-modal-symbol">{selected.symbol}</div>
        <h2 id="faith-modal-title">{selected.title}</h2><p>{selected.description}</p>
        <div className="faith-modal-notice">This section is in the architecture and design stage. Verified listings, learning materials and community features will be added after review.</div>
        <button className="faith-primary-button" onClick={() => setSelected(null)}>Back to overview</button>
      </section>
    </div>}
  </div>;
}
