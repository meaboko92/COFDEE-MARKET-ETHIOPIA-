import React from 'react';

const gujiCoffeeImage = 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1800&q=85';

export default function GujiCulturalPromo() {
  return (
    <section className="guji-promo" id="guji-coffee" aria-labelledby="guji-promo-title">
      <style>{`
        .guji-promo{position:relative;isolation:isolate;overflow:hidden;margin:32px auto;max-width:1440px;min-height:440px;border-radius:22px;background:#071438;color:#fff;display:grid;grid-template-columns:1.05fr .95fr;box-shadow:0 18px 55px #07143820}
        .guji-promo:before{content:"";position:absolute;inset:0;z-index:-2;background:linear-gradient(90deg,#071438 0%,#071438f2 42%,#07143825 100%),url('${gujiCoffeeImage}') center/cover}
        .guji-promo-copy{padding:clamp(28px,6vw,76px);align-self:center;max-width:740px}
        .guji-promo-kicker{color:#e0bb69;font-size:11px;font-weight:800;letter-spacing:2.5px}
        .guji-promo h2{font-family:Georgia,serif;font-size:clamp(42px,6vw,76px);line-height:.98;margin:18px 0;color:#fff}
        .guji-promo p{font-size:clamp(15px,1.5vw,18px);line-height:1.7;color:#e6edf7;max-width:560px}
        .guji-promo-tags{display:flex;gap:9px;flex-wrap:wrap;margin:24px 0}
        .guji-promo-tags span{border:1px solid #ffffff55;border-radius:30px;padding:8px 12px;font-size:12px;color:#fff}
        .guji-promo-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
        .guji-promo-actions a{display:inline-flex;align-items:center;justify-content:center;padding:13px 19px;border-radius:7px;text-decoration:none;font-weight:800}
        .guji-promo-primary{background:#c49a42;color:#071438}.guji-promo-secondary{border:1px solid #ffffff75;color:#fff}
        .guji-promo-side{align-self:end;justify-self:end;margin:24px;padding:15px 18px;max-width:270px;border:1px solid #ffffff50;border-radius:12px;background:#071438b8;backdrop-filter:blur(8px)}
        .guji-promo-side b{display:block;color:#e0bb69;font-size:11px;letter-spacing:1.5px;margin-bottom:5px}
        .guji-promo-side span{font-size:13px;line-height:1.5;color:#fff}
        @media(max-width:760px){.guji-promo{grid-template-columns:1fr;min-height:520px;border-radius:14px}.guji-promo:before{background:linear-gradient(180deg,#071438 0%,#071438e8 54%,#07143855 100%),url('${gujiCoffeeImage}') center/cover}.guji-promo-copy{padding:30px 24px 10px}.guji-promo-side{justify-self:start;margin:14px 24px 24px}}
        @media(prefers-reduced-motion:no-preference){.guji-promo-actions a{transition:transform .2s,filter .2s}.guji-promo-actions a:hover{transform:translateY(-2px);filter:brightness(1.08)}}
      `}</style>
      <div className="guji-promo-copy">
        <span className="guji-promo-kicker">MEA BOKO COFFEE ETHIOPIA · OROMIA</span>
        <h2 id="guji-promo-title">GUJI<br/>COFFEE</h2>
        <p>Discover coffee from the highlands of Guji, Ethiopia. Connect with suppliers and explore origin, processing and availability through the MEA BOKO marketplace.</p>
        <div className="guji-promo-tags"><span>Guji, Oromia</span><span>Green coffee</span><span>Domestic & export</span></div>
        <div className="guji-promo-actions"><a className="guji-promo-primary" href="#marketplace">Explore Guji listings ↗</a><a className="guji-promo-secondary" href="#customer-inquiry">Ask about sourcing</a></div>
      </div>
      <aside className="guji-promo-side"><b>CULTURAL VISUAL STANDARD</b><span>Use approved Guji cultural photography: white traditional clothing with navy and black woven details, and authentic regional accessories. Do not substitute another region’s attire.</span></aside>
    </section>
  );
}
