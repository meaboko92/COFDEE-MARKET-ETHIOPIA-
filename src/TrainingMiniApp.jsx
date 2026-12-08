const courses = [
  {
    number: '01',
    icon: '🌍',
    title: 'Export Training',
    description: 'Learn the coffee export journey from sourcing and contracts to documentation, quality requirements, logistics and buyer communication.',
    topics: ['Export procedures & documentation', 'Trade terms and contracts', 'Quality standards & traceability', 'Logistics and buyer relations'],
  },
  {
    number: '02',
    icon: '☕',
    title: 'Coffee Cupping & COFDEE',
    description: 'Build practical coffee evaluation skills through guided cupping, sensory language and quality assessment.',
    topics: ['Cupping preparation & protocol', 'Aroma, flavour and acidity', 'Defect identification', 'Grading and quality control'],
  },
  {
    number: '03',
    icon: '📈',
    title: 'Coffee Business & Brokering',
    description: 'Develop practical skills for sourcing, brokering, negotiation and managing coffee trade relationships.',
    topics: ['Sourcing and supplier relations', 'Pricing and negotiation', 'Brokerage and intermediation', 'Marketplace operations'],
  },
  {
    number: '04',
    icon: '🌱',
    title: 'Agriculture & Processing',
    description: 'Explore coffee production and post-harvest practices alongside training for other agricultural products.',
    topics: ['Good agricultural practices', 'Harvest and post-harvest handling', 'Processing methods', 'Traceability and sustainability'],
  },
  {
    number: '05',
    icon: '🏢',
    title: 'Business & Entrepreneurship',
    description: 'Practical business learning for entrepreneurs, teams, cooperatives and growing enterprises.',
    topics: ['Business planning', 'Marketing and customer care', 'Basic finance and records', 'Leadership and operations'],
  },
  {
    number: '06',
    icon: '💻',
    title: 'Digital Skills & AI',
    description: 'Use digital tools to improve communication, marketing, productivity and online business operations.',
    topics: ['Digital literacy', 'Online marketing', 'AI tools for business', 'E-commerce fundamentals'],
  },
];
 
export default function TrainingMiniApp() {
  return (
    <section className="training-section section-wrap" id="training">
      <div className="section-head">
        <div>
          <p className="eyebrow">LEARN · PRACTISE · GROW</p>
          <h2>MEA BOKO General Training</h2>
          <p>Practical learning for coffee professionals, exporters, entrepreneurs and the wider business community.</p>
        </div>
        <span className="training-mark">MEA BOKO ACADEMY</span>
      </div>
      <div className="training-feature">
        <div><span className="training-feature-kicker">SKILLS FOR REAL-WORLD TRADE</span><h3>Knowledge that connects people to opportunity.</h3></div>
        <p>Explore courses led by MEA BOKO and invited trainers. Course dates, delivery format, fees (if any) and certificates will be announced for each confirmed intake.</p>
      </div>
      <div className="training-grid">
        {courses.map((course) => (
          <article className="training-card" key={course.number}>
            <div className="training-card-top"><span>{course.icon}</span><small>COURSE {course.number}</small></div>
            <h3>{course.title}</h3>
            <p>{course.description}</p>
            <ul>{course.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
            <a className="text-link" href="#customer-inquiry">Ask about this training ↗</a>
          </article>
        ))}
      </div>
      <div className="training-footer">
        <div><strong>Have a different training topic in mind?</strong><span>MEA BOKO can publish additional courses and special workshops as programmes are developed.</span></div>
        <a className="button button-dark" href="#customer-inquiry">Contact MEA BOKO ↗</a>
      </div>
      <p className="training-note">Training descriptions are programme outlines. Enrollment, trainer details, schedules and certificates are subject to confirmation by MEA BOKO.</p>
    </section>
  );
}
