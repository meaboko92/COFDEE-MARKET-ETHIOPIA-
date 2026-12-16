import { useEffect, useRef, useState } from 'react';
import { supabase } from './lib/supabase';

const MAX_BYTES = 12 * 1024 * 1024;
const card = { background: '#fff', border: '1px solid #e4e8ef', borderRadius: 16, padding: 18, color: '#14233d' };
const field = { width: '100%', accentColor: '#b68b35' };

export default function SmartPhotoStudio() {
  const [user, setUser] = useState(null);
  const [file, setFile] = useState(null);
  const [sourceUrl, setSourceUrl] = useState('');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(108);
  const [saturation, setSaturation] = useState(112);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const canvasRef = useRef(null);
  const imageRef = useRef(null);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getUser().then(({ data }) => { if (active) setUser(data.user || null); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user || null));
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!file) { setSourceUrl(''); imageRef.current = null; return; }
    const url = URL.createObjectURL(file);
    setSourceUrl(url);
    const image = new Image();
    image.onload = () => { imageRef.current = image; drawPreview(); };
    image.onerror = () => setError('This image could not be opened. Try another JPG, PNG or WEBP photo.');
    image.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function drawPreview() {
    const image = imageRef.current;
    const canvas = canvasRef.current;
    if (!image || !canvas) return;
    const maxSide = 1800;
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext('2d');
    context.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    context.filter = 'none';
  }

  useEffect(() => { drawPreview(); }, [brightness, contrast, saturation, sourceUrl]);

  function chooseFile(event) {
    const selected = event.target.files?.[0] || null;
    setNotice(''); setError('');
    if (!selected) { setFile(null); return; }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setError('Choose a JPG, PNG or WEBP photo.'); event.target.value = ''; return;
    }
    if (selected.size > MAX_BYTES) {
      setError('Choose a photo smaller than 12 MB.'); event.target.value = ''; return;
    }
    setBrightness(100); setContrast(108); setSaturation(112); setFile(selected);
  }

  function downloadPreview() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) { setError('Could not prepare the edited photo.'); return; }
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url; anchor.download = 'mea-boko-coffee-product.jpg'; anchor.click();
      URL.revokeObjectURL(url);
    }, 'image/jpeg', 0.92);
  }

  async function saveToLibrary() {
    if (!supabase || !user) { setError('Sign in to your MEA BOKO account before saving to the photo library.'); return; }
    const canvas = canvasRef.current;
    if (!canvas) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
      if (!blob) throw new Error('Could not prepare the edited image.');
      const unique = globalThis.crypto?.randomUUID?.() || String(Date.now());
      const path = `${user.id}/smart-photo/${unique}.jpg`;
      const { error: uploadError } = await supabase.storage.from('coffee-product-photos')
        .upload(path, blob, { contentType: 'image/jpeg', upsert: false });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('coffee-product-photos').getPublicUrl(path);
      setNotice('Enhanced photo saved to MEA BOKO Coffee photo storage. Your original upload has not been changed. Copy the photo URL into the product listing when ready.');
      if (data?.publicUrl) setNotice('Saved successfully. Your original is unchanged. Photo URL: ' + data.publicUrl);
    } catch (saveError) {
      setError(saveError.message || 'Could not save this photo. Check your sign-in and Storage permissions.');
    } finally { setBusy(false); }
  }

  return (
    <section id="smart-photo-studio" style={{ maxWidth: 1180, margin: '42px auto', padding: '0 18px' }}>
      <div style={{ ...card, background: 'linear-gradient(120deg,#071b49,#153765)', color: '#fff', border: 0, marginBottom: 16 }}>
        <p style={{ color: '#e3c47d', fontWeight: 700, letterSpacing: 2, fontSize: 12, margin: '0 0 8px' }}>MEA BOKO CREATIVE TOOLS</p>
        <h2 style={{ margin: '0 0 8px', fontSize: 'clamp(24px,4vw,34px)' }}>Smart Coffee Photo Studio</h2>
        <p style={{ margin: 0, opacity: .9, lineHeight: 1.6 }}>Prepare cleaner, consistent coffee product photos for your marketplace listings. Original files are never overwritten.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap: 16 }}>
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>1. Add a product photo</h3>
          <p style={{ color: '#58657a', fontSize: 14 }}>Use a genuine photo of the coffee or packaging. JPG, PNG or WEBP, up to 12 MB.</p>
          <input aria-label="Choose coffee product photo" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} style={{ ...field, padding: 10, border: '1px dashed #aeb9c9', borderRadius: 10 }} />
          {file && <p style={{ fontSize: 13, color: '#58657a' }}>{file.name} · {(file.size / 1024 / 1024).toFixed(2)} MB</p>}
          <h3>2. Adjust the image</h3>
          {[['Brightness', brightness, setBrightness], ['Contrast', contrast, setContrast], ['Color intensity', saturation, setSaturation]].map(([label, value, setter]) => (
            <label key={label} style={{ display: 'block', margin: '14px 0', fontSize: 14, fontWeight: 600 }}>
              <span style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><span>{label}</span><span>{value}%</span></span>
              <input type="range" min="70" max="140" value={value} onChange={(event) => setter(Number(event.target.value))} style={field} disabled={!file} />
            </label>
          ))}
          <button type="button" onClick={() => { setBrightness(100); setContrast(108); setSaturation(112); }} disabled={!file} style={{ border: '1px solid #cbd3df', background: '#f7f9fc', borderRadius: 9, padding: '10px 14px', marginRight: 8 }}>Reset adjustments</button>
        </div>
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>3. Preview and save</h3>
          {file ? <canvas ref={canvasRef} style={{ width: '100%', maxHeight: 440, objectFit: 'contain', borderRadius: 12, background: '#f0f2f5' }} /> : <div style={{ minHeight: 250, border: '1px dashed #cbd3df', borderRadius: 12, display: 'grid', placeItems: 'center', color: '#64748b', textAlign: 'center', padding: 20 }}>Your photo preview will appear here.</div>}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
            <button type="button" onClick={downloadPreview} disabled={!file} style={{ background: '#142b50', color: '#fff', border: 0, borderRadius: 9, padding: '11px 15px', fontWeight: 700 }}>Download edited photo</button>
            <button type="button" onClick={saveToLibrary} disabled={!file || busy || !supabase} style={{ background: '#c49a45', color: '#101c32', border: 0, borderRadius: 9, padding: '11px 15px', fontWeight: 700 }}>{busy ? 'Saving…' : 'Save to MEA BOKO storage'}</button>
          </div>
          {!user && <p style={{ color: '#64748b', fontSize: 13 }}>Sign in to save to your MEA BOKO photo library. Download is available without signing in.</p>}
          {error && <p role="alert" style={{ color: '#b42318', fontSize: 13, overflowWrap: 'anywhere' }}>{error}</p>}
          {notice && <p role="status" style={{ color: '#176b43', fontSize: 13, overflowWrap: 'anywhere' }}>{notice}</p>}
        </div>
      </div>
      <div style={{ ...card, marginTop: 16, background: '#f8fafc' }}>
        <strong>Canva connection status: Developer app setup required.</strong>
        <p style={{ marginBottom: 0, color: '#58657a', fontSize: 14, lineHeight: 1.6 }}>This first release provides in-app photo adjustments and Supabase storage. Canva OAuth, Canva design creation and one-tap background removal are not enabled until the Canva Developer app is created and its approved credentials and redirect URL are configured securely on the server.</p>
      </div>
    </section>
  );
}
