const awardCategories = [
  { icon: '☕', title: 'Coffee & Agriculture', detail: 'Recognising excellence in coffee, farming, processing and agricultural innovation.' },
  { icon: '🎨', title: 'Arts & Creative Design', detail: 'Celebrating visual art, fashion, photography, writing and design.' },
  { icon: '💡', title: 'Innovation & Technology', detail: 'Highlighting useful digital products, inventions and technology ideas.' },
  { icon: '🚀', title: 'Entrepreneurship', detail: 'Recognising responsible business ideas, startups and local enterprise.' },
  { icon: '🌍', title: 'Community Impact', detail: 'Honouring projects that make a positive contribution to communities.' },
  { icon: '🎬', title: 'Media & Storytelling', detail: 'Celebrating film, video, music production and meaningful storytelling.' },
];

export default function CreativeAwardsMiniApp() {
  return (
    <section className="creative-awards-section section-wrap" id="creative-awards">
      <div className="creative-awards-hero">
        <p className="eyebrow">MEA BOKO · RECOGNITION & INNOVATION</p>
        <h2>Creative Awards</h2>
        <p>Discover, celebrate and recognise creative people, promising ideas and positive contributions across Ethiopia.</p>
        <span className="creative-awards-status">AWARDS PLATFORM · FOUNDATION PREVIEW</span>
      </div>
      <div className="creative-awards-heading">
        <div><p className="eyebrow">AWARD CATEGORIES</p><h3>Talent deserves recognition.</h3></div>
        <p>Categories can be expanded for each annual award season.</p>
      </div>
      <div className="creative-awards-grid">
        {awardCategories.map((category) => (
          <article className="creative-award-card" key={category.title}>
            <span aria-hidden="true">{category.icon}</span>
            <h4>{category.title}</h4>
            <p>{category.detail}</p>
          </article>
        ))}
      </div>
      <div className="creative-awards-process">
        <div><strong>01 · Nominate</strong><span>Submit a project or nominate a creator when the official season opens.</span></div>
        <div><strong>02 · Review</strong><span>Eligibility and submissions are checked by an independent review team.</span></div>
        <div><strong>03 · Celebrate</strong><span>Finalists and award recipients are announced through official MEA BOKO channels.</span></div>
      </div>
      <p className="creative-awards-note">Preview only: nominations, public voting, judging, event dates and prizes are not yet active or announced. Official rules, consent, eligibility, moderation and transparent judging criteria must be published before launch.</p>
    </section>
  );
}
