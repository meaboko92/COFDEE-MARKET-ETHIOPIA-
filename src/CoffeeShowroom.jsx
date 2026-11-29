import { useState } from 'react';

const regions = [
  { name: 'Guji', zone: 'Oromia', note: 'Highland coffee communities known for distinctive washed and natural lots.', image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Sidama', zone: 'Sidama', note: 'A celebrated coffee-growing area with diverse local profiles and processing traditions.', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Yirgacheffe', zone: 'Gedeo', note: 'A renowned coffee origin within the Gedeo coffee landscape.', image: 'https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Limu', zone: 'Oromia', note: 'Western Ethiopian coffee-growing communities and forest-influenced landscapes.', image: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Jimma', zone: 'Oromia', note: 'A major coffee-producing area in southwest Oromia.', image: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Kaffa', zone: 'Southwest Ethiopia', note: 'A forest coffee heritage landscape in southwest Ethiopia.', image: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Harar', zone: 'Eastern Ethiopia', note: 'Eastern Ethiopian coffee heritage, associated with distinctive dry-processed coffees.', image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=85' },
  { name: 'Bench Sheko', zone: 'Southwest Ethiopia', note: 'Coffee-growing communities in Ethiopia’s southwest.', image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1200&q=85' },
];

export default function CoffeeShowroom() {
  const [active, setActive] = useState(null);
  return (
    <section className="coffee-showroom section-wrap" id="showroom">
      <div className="showroom-heading">
        <div><p className="eyebrow">THE ETHIOPIAN COFFEE JOURNEY</p><h2>Explore our coffee origins</h2><p>Step into the MEA BOKO photo showroom and discover the regions behind Ethiopia’s coffee culture.</p></div>
        <a className="text-link" href="#marketplace">Find available coffee ↗</a>
      </div>
      <div className="showroom-grid">
        {regions.map((region, index) => (
          <button className="showroom-card" type="button" key={region.name} onClick={() => setActive(region)}>
            <img src={region.image} alt={region.name + ' coffee origin visual'} loading="lazy" />
            <span className="showroom-shade" />
            <span className="showroom-index">0{index + 1} · {region.zone}</span>
            <span className="showroom-card-title">{region.name}</span>
            <span className="showroom-open">View origin ↗</span>
          </button>
        ))}
      </div>
      <p className="showroom-disclaimer">Photo showroom visuals introduce regional coffee origins. They are illustrative images, not verified photographs of a specific farm or washing station. Check individual marketplace listings for confirmed origin, process, grade, quantity and availability.</p>
      {active && <div className="showroom-lightbox" role="dialog" aria-modal="true" aria-label={active.name + ' coffee origin'}>
        <button className="showroom-close" type="button" onClick={() => setActive(null)} aria-label="Close">×</button>
        <img src={active.image} alt={active.name + ' coffee origin'} />
        <div><p className="eyebrow">{active.zone.toUpperCase()} · ETHIOPIA</p><h3>{active.name}</h3><p>{active.note}</p><a className="button button-gold" href="#marketplace" onClick={() => setActive(null)}>Explore marketplace listings ↗</a></div>
      </div>}
      <style>{`
        .coffee-showroom{background:#f2f5ee}
        .showroom-heading{display:flex;align-items:end;justify-content:space-between;gap:24px;margin-bottom:28px}
        .showroom-heading h2{font:700 clamp(32px,4vw,43px)/1.1 'Playfair Display',serif;color:#153a2a;margin:0}
        .showroom-heading p:last-child{font-size:13px;color:#6e7c70;max-width:560px;line-height:1.7;margin:10px 0 0}
        .showroom-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
        .showroom-card{position:relative;display:flex;flex-direction:column;justify-content:flex-end;text-align:left;min-height:245px;padding:17px;border:0;border-radius:7px;overflow:hidden;background:#183d2c;cursor:pointer;color:white}
        .showroom-card img,.showroom-lightbox>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .35s}
        .showroom-card:hover img{transform:scale(1.06)}
        .showroom-shade{position:absolute;inset:0;background:linear-gradient(180deg,#071d1230 0%,#071d12b5 100%)}
        .showroom-index,.showroom-card-title,.showroom-open{position:relative;z-index:1}
        .showroom-index{font-size:9px;letter-spacing:.15em;color:#f0cf87;text-transform:uppercase}
        .showroom-card-title{font:600 27px 'Playfair Display',serif;margin-top:6px}
        .showroom-open{font-size:10px;margin-top:8px;color:#fff}
        .showroom-disclaimer{font-size:10px;line-height:1.6;color:#758273;margin:16px 0 0}
        .showroom-lightbox{position:fixed;inset:0;z-index:30;background:#071b13ed;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(280px,.9fr);align-items:center;gap:34px;padding:7vw;color:white}
        .showroom-lightbox>img{position:relative;width:100%;height:min(72vh,680px);border-radius:8px}
        .showroom-lightbox h3{font:600 46px 'Playfair Display',serif;margin:0 0 10px}
        .showroom-lightbox p:not(.eyebrow){font-size:14px;line-height:1.8;color:#d2dfd4;margin:0 0 22px}
        .showroom-close{position:absolute;right:28px;top:18px;border:0;background:none;color:white;font-size:36px;cursor:pointer}
        @media(max-width:850px){.showroom-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.showroom-lightbox{grid-template-columns:1fr;padding:55px 22px 24px;gap:15px;overflow:auto}.showroom-lightbox>img{height:38vh}.showroom-lightbox h3{font-size:34px}}
        @media(max-width:600px){.showroom-heading{display:block}.showroom-heading>.text-link{display:inline-block;margin-top:15px}.showroom-grid{gap:9px}.showroom-card{min-height:185px;padding:12px}.showroom-card-title{font-size:22px}.showroom-index{font-size:8px}}
      `}</style>
    </section>
  );
}
