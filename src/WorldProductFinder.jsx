import { useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from './lib/supabase';

const categories = [
  ['all', 'All categories'],
  ['agriculture', 'Agriculture'],
  ['mining', 'Mining & gems'],
  ['machinery', 'Machinery'],
  ['vehicles', 'Vehicles'],
  ['real_estate', 'Real estate'],
  ['industrial', 'Industrial'],
  ['general_trade', 'General trade'],
];

const directions = [
  ['all', 'Export + import'],
  ['export', 'Export offers'],
  ['import', 'Import sourcing'],
  ['both', 'Domestic + international'],
];

const columns = 'id,listing_kind,trade_direction,category,subcategory,title,description,country,region,city,location_label,map_latitude,map_longitude,quantity,unit,price,currency,minimum_order_quantity,incoterm,photo_url,published_at,created_at';

function xml(value) {
  return String(value ?? '').replace(/[<>&"']/g, (char) => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
  }[char]));
}

function buildKml(items) {
  const placemarks = items.map((item) => {
    const location = [item.location_label, item.city, item.region, item.country].filter(Boolean).join(', ');
    const details = [
      item.description,
      'Category: ' + (item.category || ''),
      'Trade: ' + (item.trade_direction || ''),
      'Quantity: ' + [item.quantity, item.unit].filter(Boolean).join(' '),
      'Price: ' + [item.price, item.currency].filter(Boolean).join(' '),
      'Minimum order: ' + [item.minimum_order_quantity, item.unit].filter(Boolean).join(' '),
      'Location: ' + location,
    ].filter(Boolean).join('\n');
    return `<Placemark><name>${xml(item.title)}</name><description>${xml(details)}</description><Point><coordinates>${Number(item.map_longitude)},${Number(item.map_latitude)},0</coordinates></Point></Placemark>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>MEA BOKO World Product Finder</name><description>Approved public MEA BOKO product locations</description>${placemarks}</Document></kml>`;
}

export default function WorldProductFinder() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [direction, setDirection] = useState('all');
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      setLoading(true);
      const { data, error: loadError } = await supabase
        .from('world_product_listings')
        .select(columns)
        .eq('status', 'approved')
        .eq('map_visible', true)
        .not('map_latitude', 'is', null)
        .not('map_longitude', 'is', null)
        .order('published_at', { ascending: false })
        .limit(500);
      if (!active) return;
      if (loadError) setError(loadError.message);
      else {
        setItems(data || []);
        setSelectedId(data?.[0]?.id || '');
      }
      setLoading(false);
    }
    load();
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesSearch = !term || [
        item.title, item.description, item.category, item.subcategory,
        item.country, item.region, item.city, item.location_label,
      ].some((value) => String(value || '').toLowerCase().includes(term));
      const matchesCategory = category === 'all' || item.category === category;
      const matchesDirection = direction === 'all' || item.trade_direction === direction ||
        (direction === 'export' && item.trade_direction === 'both') ||
        (direction === 'import' && item.trade_direction === 'both');
      return matchesSearch && matchesCategory && matchesDirection;
    });
  }, [items, search, category, direction]);

  const selected = filtered.find((item) => item.id === selectedId) || filtered[0] || null;

  function exportKml() {
    if (!filtered.length) return;
    const blob = new Blob([buildKml(filtered)], { type: 'application/vnd.google-earth.kml+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'mea-boko-world-product-finder.kml';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="world-finder section-wrap" id="world-product-finder">
      <div className="section-head">
        <div>
          <p className="eyebrow">MEA BOKO GLOBAL TRADE NETWORK</p>
          <h2>World Product Finder</h2>
          <p>Discover approved, location-published products and trade opportunities across countries.</p>
        </div>
        <div className="world-finder-actions">
          <button type="button" className="button button-gold" onClick={exportKml} disabled={!filtered.length}>Export filtered map to Google Earth</button>
          <a className="button button-dark" href="https://earth.google.com/web/" target="_blank" rel="noreferrer">Open Google Earth ↗</a>
        </div>
      </div>

      <div className="world-finder-note">
        <strong>One global map · seven product categories</strong>
        <span>Only approved listings with a public map location appear here. Suppliers should publish a business or public trading location, not a private home address.</span>
      </div>

      <div className="world-finder-filters">
        <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search product, country or city…" aria-label="Search world products" /></label>
        <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Product category">{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        <select value={direction} onChange={(event) => setDirection(event.target.value)} aria-label="Trade direction">{directions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
      </div>

      {error && <div className="notice error-notice" role="alert">World Product Finder could not load: {error}</div>}
      {!isSupabaseConfigured && <div className="notice">Connect the active MEA BOKO Supabase project to load live global listings.</div>}

      <div className="world-finder-layout">
        <div className="world-finder-map">
          {selected ? (
            <>
              <iframe
                title={`Google map showing ${selected.title}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(`${selected.map_latitude},${selected.map_longitude}`)}&z=5&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="world-map-caption"><b>{selected.title}</b><span>{[selected.city, selected.region, selected.country].filter(Boolean).join(', ')}</span></div>
            </>
          ) : (
            <div className="world-map-empty">
              <span aria-hidden="true">🌍</span>
              <b>{loading ? 'Loading global product locations…' : 'No mapped listings yet'}</b>
              <p>Approved products with public coordinates will appear on the map and in the Google Earth export.</p>
            </div>
          )}
        </div>

        <div className="world-finder-results">
          <div className="world-results-head"><b>Global product listings</b><span>{filtered.length} mapped</span></div>
          {loading ? <p className="world-finder-empty">Loading listings…</p> : filtered.length ? filtered.map((item) => (
            <button type="button" className={`world-product-row ${selected?.id === item.id ? 'active' : ''}`} key={item.id} onClick={() => setSelectedId(item.id)}>
              <span className="world-product-category">{categories.find(([value]) => value === item.category)?.[1] || item.category}</span>
              <b>{item.title}</b>
              <span>{[item.city, item.country].filter(Boolean).join(', ')}</span>
              <small>{item.trade_direction.toUpperCase()} · {item.quantity ? `${Number(item.quantity).toLocaleString()} ${item.unit || ''}` : 'Quantity on request'}</small>
            </button>
          )) : <p className="world-finder-empty">No matching public locations yet. New supplier listings will appear after admin approval and location publication.</p>}
        </div>
      </div>

      <p className="world-finder-foot">Google Earth export: download the KML file, open Google Earth, choose Projects, then Open → Import KML file from computer. Google Maps preview shows the selected listing; the KML export carries all filtered map locations.</p>
    </section>
  );
}
