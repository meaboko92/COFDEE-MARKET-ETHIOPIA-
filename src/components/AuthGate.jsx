import { useEffect, useState } from "react";

const styles = {
  backdrop: { minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "#f3f5f8", color: "#10233f", fontFamily: "Inter, system-ui, sans-serif" },
  card: { width: "100%", maxWidth: 460, background: "#fff", border: "1px solid #dce2ea", borderRadius: 18, padding: 28, boxShadow: "0 18px 55px rgba(10,30,60,.10)" },
  input: { width: "100%", boxSizing: "border-box", padding: "12px 14px", marginTop: 6, border: "1px solid #cbd5e1", borderRadius: 9, font: "inherit" },
  button: { width: "100%", padding: "12px 16px", border: 0, borderRadius: 9, background: "#142d50", color: "#fff", fontWeight: 700, cursor: "pointer", marginTop: 12 },
  secondary: { background: "#f1f5f9", color: "#142d50", border: "1px solid #cbd5e1" },
  label: { display: "block", marginTop: 14, fontSize: 13, fontWeight: 650 },
  error: { background: "#fff1f0", color: "#9f2d25", padding: 11, borderRadius: 8, marginTop: 14, fontSize: 13 },
  note: { color: "#64748b", fontSize: 13, lineHeight: 1.5 }
};

export default function AuthGate({ supabase, children, allowPublicPaths = [], appName = "MEA BOKO" }) {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [path, setPath] = useState(window.location.hash.replace(/^#/, ""));
  const [mode, setMode] = useState("login");
  const [method, setMethod] = useState("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const onHash = () => setPath(window.location.hash.replace(/^#/, ""));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!supabase) { setReady(true); setError("Authentication is not configured for this application."); return; }
    let active = true;
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) setError(sessionError.message);
      setSession(data?.session || null);
      setReady(true);
    }).catch((e) => { if (active) { setError(e.message || "Could not check your session."); setReady(true); } });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession || null);
      setError("");
      setMessage("");
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, [supabase]);

  const isPublic = allowPublicPaths.includes(path);
  if (isPublic) return children;
  if (!ready) return <div style={styles.backdrop}><div style={styles.card}>Checking your secure session…</div></div>;
  if (session) return <><div style={{ position: "fixed", top: 10, right: 12, zIndex: 9999 }}><button type="button" onClick={() => supabase.auth.signOut()} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid #cbd5e1", background: "#fff", color: "#142d50", fontWeight: 650, cursor: "pointer" }}>Sign out</button></div>{children}</>;

  async function submit(event) {
    event.preventDefault();
    setBusy(true); setError(""); setMessage("");
    try {
      if (method === "email") {
        if (mode === "signup") {
          const { data, error: e } = await supabase.auth.signUp({ email: email.trim(), password });
          if (e) throw e;
          if (!data.session) setMessage("Account created. Check your email to confirm your address, then sign in.");
          else setMessage("Your account is ready.");
        } else if (mode === "reset") {
          const { error: e } = await supabase.auth.resetPasswordForEmail(email.trim());
          if (e) throw e;
          setMessage("If that email is registered, a password-reset link will be sent.");
        } else {
          const { error: e } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
          if (e) throw e;
        }
      } else if (!otpSent) {
        const { error: e } = await supabase.auth.signInWithOtp({ phone: phone.trim() });
        if (e) throw e;
        setOtpSent(true);
        setMessage("Verification code sent. Enter the code from your SMS.");
      } else {
        const { error: e } = await supabase.auth.verifyOtp({ phone: phone.trim(), token: otp.trim(), type: "sms" });
        if (e) throw e;
      }
    } catch (e) { setError(e.message || "Authentication failed."); }
    finally { setBusy(false); }
  }

  return <main style={styles.backdrop}>
    <section style={styles.card}>
      <div style={{ color: "#b28a37", fontWeight: 800, letterSpacing: 2, fontSize: 12 }}>SECURE ACCESS</div>
      <h1 style={{ margin: "8px 0", fontSize: 27 }}>{appName}</h1>
      <p style={styles.note}>Sign in to continue to protected business tools and account features. Public marketplace pages remain available without signing in.</p>
      <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
        <button type="button" style={{ ...styles.button, ...(method === "email" ? {} : styles.secondary), marginTop: 0 }} onClick={() => { setMethod("email"); setError(""); setMessage(""); }}>Email</button>
        <button type="button" style={{ ...styles.button, ...(method === "phone" ? {} : styles.secondary), marginTop: 0 }} onClick={() => { setMethod("phone"); setError(""); setMessage(""); }}>Phone OTP</button>
      </div>
      <form onSubmit={submit}>
        {method === "email" ? <>
          <label style={styles.label}>Email address<input style={styles.input} type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
          {mode !== "reset" && <label style={styles.label}>Password<input style={styles.input} type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required value={password} onChange={e => setPassword(e.target.value)} /></label>}
          <button style={styles.button} disabled={busy}>{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "reset" ? "Send reset link" : "Sign in"}</button>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
            <button type="button" style={{ ...styles.secondary, border: 0, padding: 6, cursor: "pointer" }} onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setMessage(""); setError(""); }}>{mode === "signup" ? "Already registered? Sign in" : "Create account"}</button>
            <button type="button" style={{ ...styles.secondary, border: 0, padding: 6, cursor: "pointer" }} onClick={() => { setMode(mode === "reset" ? "login" : "reset"); setMessage(""); setError(""); }}>Forgot password?</button>
          </div>
        </> : <>
          <label style={styles.label}>Phone number<input style={styles.input} type="tel" autoComplete="tel" placeholder="+251…" required value={phone} onChange={e => setPhone(e.target.value)} /></label>
          {otpSent && <label style={styles.label}>SMS verification code<input style={styles.input} inputMode="numeric" autoComplete="one-time-code" required value={otp} onChange={e => setOtp(e.target.value)} /></label>}
          <button style={styles.button} disabled={busy}>{busy ? "Please wait…" : otpSent ? "Verify code and sign in" : "Send SMS code"}</button>
          {otpSent && <button type="button" style={{ ...styles.button, ...styles.secondary }} onClick={() => { setOtpSent(false); setOtp(""); setMessage(""); }}>Use another phone number</button>}
        </>}
      </form>
      {message && <div role="status" style={{ ...styles.note, color: "#17603a", marginTop: 14 }}>{message}</div>}
      {error && <div role="alert" style={styles.error}>{error}</div>}
      <p style={{ ...styles.note, marginTop: 18 }}>Email/password and SMS OTP are separate sign-in methods. SMS requires an enabled Supabase phone provider and configured SMS provider.</p>
    </section>
  </main>;
}
