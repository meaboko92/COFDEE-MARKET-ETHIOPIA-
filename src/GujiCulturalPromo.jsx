import React from 'react';

export default function GujiCulturalPromo() {
  return (
    <section className="guji-promo" id="guji-coffee" aria-labelledby="guji-promo-title">
      <style>{`
        .guji-promo{position:relative;isolation:isolate;overflow:hidden;margin:32px auto;max-width:1440px;min-height:440px;border:1px solid #c49a4250;border-radius:22px;background:radial-gradient(ellipse at 82% 48%,#23452f 0%,#102b2b 26%,transparent 54%),linear-gradient(115deg,#071438 0%,#0b1d35 58%,#12362f 100%);color:#fff;display:grid;grid-template-columns:1.05fr .95fr;box-shadow:0 18px 55px #07143820}
        .guji-promo:after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.22;background-image:radial-gradient(#e0bb69 1px,transparent 1px);background-size:22px 22px;mask-image:linear-gradient(90deg,transparent 30%,#000 100%)}
        .guji-promo-copy{padding:clamp(28px,6vw,76px);align-self:center;max-width:740px}
        .guji-promo-kicker{color:#e0bb69;font-size:11px;font-weight:800;letter-spacing:2.5px}
        .guji-promo h2{font-family:Georgia,serif;font-size:clamp(42px,6vw,76px);line-height:.98;margin:18px 0;color:#fff}
        .guji-promo p{font-size:clamp(15px,1.5vw,18px);line-height:1.7;color:#e6edf7;max-width:560px}
        .guji-promo-tags{display:flex;gap:9px;flex-wrap:wrap;margin:24px 0}
        .guji-promo-tags span{border:1px solid #ffffff55;border-radius:30px;padding:8px 12px;font-size:12px;color:#fff}
        .guji-promo-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
        .guji-promo-actions a{display:inline-flex;align-items:center;justify-content:center;padding:13px 19px;border-radius:7px;text-decoration:none;font-weight:800}
        .guji-promo-primary{background:#c49a42;color:#071438}.guji-promo-secondary{border:1px solid #ffffff75;color:#fff}
        .guji-promo-art{align-self:center;justify-self:center;width:min(78%,390px);aspect-ratio:1;border:1px solid #e0bb6970;border-radius:50%;display:grid;place-items:center;text-align:center;background:radial-gradient(circle,#e0bb691a 0 34%,transparent 35%),radial-gradient(circle at 50% 50%,#ffffff0d,#07143800 68%);box-shadow:inset 0 0 55px #e0bb6915,0 0 70px #07143855}
        .guji-promo-art-inner{padding:24px}
        .guji-promo-art strong{display:block;color:#e0bb69;font:700 clamp(26px,4vw,42px)/1 Georgia,serif;letter-spacing:3px}
        .guji-promo-art span{display:block;margin-top:13px;color:#fff;font-size:11px;letter-spacing:2px}
        .guji-promo-art small{display:block;margin-top:22px;color:#dce7e3;font-size:12px;line-height:1.6}
        .guji-promo-note{grid-column:1/-1;margin:0 24px 22px;padding:11px 15px;border-left:2px solid #c49a42;background:#07143880;color:#e6edf7;font-size:12px;line-height:1.5}
        @media(max-width:760px){.guji-promo{grid-template-columns:1fr;min-height:0;border-radius:14px}.guji-promo-copy{padding:30px 24px 10px}.guji-promo-art{width:210px;margin:22px auto 26px}.guji-promo-note{margin:0 16px 16px}}
        @media(prefers-reduced-motion:no-preference){.guji-promo-actions a{transition:transform .2s,filter .2s}.guji-promo-actions a:hover{transform:translateY(-2px);filter:brightness(1.08)}}
      `}</style>
      <div className="guji-promo-copy">
        <span className="guji-promo-kicker">MEA BOKO COFFEE ETHIOPIA · OROMIA</span>
        <h2 id="guji-promo-title">GUJI<br/>COFFEE</h2>
        <p>Discover coffee from the highlands of Guji, Ethiopia. Connect with suppliers and explore origin, processing and availability through the MEA BOKO marketplace.</p>
        <div className="guji-promo-tags"><span>Guji, Oromia</span><span>Green coffee</span><span>Domestic & export</span></div>
        <div className="guji-promo-actions"><a className="guji-promo-primary" href="#marketplace">Explore Guji listings ↗</a><a className="guji-promo-secondary" href="#customer-inquiry">Ask about sourcing</a></div>
      </div>
      <div className="guji-promo-art" role="img" aria-label="Guji coffee origin visual placeholder">
        <div className="guji-promo-art-inner"><strong>GUJI</strong><span>COFFEE · OROMIA · ETHIOPIA</span><small>Origin-led coffee. Authentic regional identity.</small></div>
      </div>
      <p className="guji-promo-note">Cultural photography slot: add the approved Guji reference photo showing traditional white fabric with navy and black woven details. This design does not substitute another region’s clothing.</p>
    </section>
  );
}
