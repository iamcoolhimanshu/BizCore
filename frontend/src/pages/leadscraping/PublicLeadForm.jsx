import React, { useEffect, useRef, useState, useCallback } from "react";
import axios from "axios";
import environment from "../../config/environment";


const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || "";

const publicApi = axios.create({ baseURL: environment.backendUrl });

// Multi-tenant: every public form embed must carry a key issued from
// /leadscraping/form-keys (admin side, per org). Without a valid key
// the backend rejects the submission outright - it never guesses or
// defaults to "the" tenant.
function getFormKeyFromUrl() {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams(window.location.search);
  return params.get("key") || params.get("form_key") || "";
}

function loadRecaptchaScript(siteKey) {
  return new Promise((resolve, reject) => {
    if (window.grecaptcha) return resolve(window.grecaptcha);
    const existing = document.querySelector("#recaptcha-v3-script");
    if (existing) {
      existing.addEventListener("load", () => resolve(window.grecaptcha));
      return;
    }
    const script = document.createElement("script");
    script.id = "recaptcha-v3-script";
    script.src = `https://www.google.com/recaptcha/api.js?render=${siteKey}`;
    script.onload = () => resolve(window.grecaptcha);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

const EMPTY = {
  first_name: "", last_name: "", email: "", phone: "",
  company_name: "", source_url: typeof window !== "undefined" ? window.location.href : "",
};

function ParticleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let raf;
    let width, height, particles;

    const PARTICLE_COUNT = 70;
    const MAX_DIST = 130;

    const resize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };

    const makeParticles = () => {
      particles = Array.from({ length: PARTICLE_COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.8 + 0.8,
      }));
    };

    const step = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(165, 197, 255, 0.65)";
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < MAX_DIST) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(165, 197, 255, ${0.16 * (1 - dist / MAX_DIST)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      raf = requestAnimationFrame(step);
    };

    resize();
    makeParticles();
    step();

    const handleResize = () => {
      resize();
      makeParticles();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} style={styles.particleCanvas} />;
}

export default function PublicLeadForm({ leadSourceCode = "WEB_FORM", title = "Request Demo", onClose, formKey }) {
  const resolvedFormKey = formKey || getFormKeyFromUrl();

  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null); // { ok: boolean, message: string }
  const [recaptchaReady, setRecaptchaReady] = useState(false);

  useEffect(() => {
    if (!SITE_KEY) return;
    loadRecaptchaScript(SITE_KEY)
      .then(() => setRecaptchaReady(true))
      .catch(() => setResult({ ok: false, message: "Could not load CAPTCHA, please retry." }));
  }, []);

  const getToken = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!SITE_KEY || !window.grecaptcha) return resolve(null); // dev mode without a key configured
      window.grecaptcha.ready(() => {
        window.grecaptcha
          .execute(SITE_KEY, { action: "lead_submit" })
          .then(resolve)
          .catch(reject);
      });
    });
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!resolvedFormKey) {
      setResult({ ok: false, message: "This form is not linked to an account. Contact the site owner." });
      return;
    }
    if (!form.first_name.trim() || (!form.email.trim() && !form.phone.trim())) {
      setResult({ ok: false, message: "Name and at least one of email/phone are required." });
      return;
    }
    setSubmitting(true);
    setResult(null);
    try {
      const token = await getToken();
      const payload = {
        ...form,
        form_key: resolvedFormKey,
        lead_source_code: leadSourceCode,
        captcha_provider: SITE_KEY ? "recaptcha" : null,
        captcha_token: token,
        // honeypot field - real users never see/fill this; bots that
        // auto-fill every input will trip it. Keep it visually hidden,
        // not literally type="hidden", so basic bots can't special-case it.
        hp_field: form.hp_field || "",
        submission_fingerprint: `${navigator.userAgent}-${Date.now()}`,
        consent_email: true,
      };
      const res = await publicApi.post("/leadscraping/raw-leads/public/submit", payload);
      if (res.data?.status === "rejected") {
        setResult({ ok: false, message: "We couldn't verify your submission. Please try again." });
      } else {
        setResult({ ok: true, message: "Thanks! Our team will reach out shortly." });
        setForm(EMPTY);
      }
    } catch (err) {
      setResult({ ok: false, message: "Something went wrong. Please try again later." });
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlMargin = html.style.margin;
    const prevBodyMargin = body.style.margin;
    const prevBodyPadding = body.style.padding;
    html.style.margin = "0";
    body.style.margin = "0";
    body.style.padding = "0";
    return () => {
      html.style.margin = prevHtmlMargin;
      body.style.margin = prevBodyMargin;
      body.style.padding = prevBodyPadding;
    };
  }, []);

  return (
    <div style={styles.page}>
      <ParticleBackground />
      <div style={styles.overlay}>
        <div style={styles.leftPanel}>
          <div style={styles.brandRow}>
            <div style={styles.brandLogo}>S</div>
            <div style={styles.brandName}>BizCore</div>
          </div>

          <div style={styles.eyebrow}>LEAD GENERATION, REIMAGINED</div>

          <div style={styles.leftHeading}>
            <span style={styles.leftHeadingWhite}>Generate more leads,</span>
            <br />
            <span style={styles.leftHeadingAccent}>faster than ever.</span>
          </div>

          <div style={styles.leftSubtext}>
            Capture, qualify, and convert leads automatically — built for modern sales teams who want growth on autopilot.
          </div>

          <div style={styles.statRow}>
            <div style={styles.statBox}>
              <div style={styles.statNumber}>3.4×</div>
              <div style={styles.statLabel}>more qualified leads</div>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.statBox}>
              <div style={styles.statNumber}>48 hrs</div>
              <div style={styles.statLabel}>avg. response time</div>
            </div>
            <div style={styles.statDivider} />
            <div style={styles.statBox}>
              <div style={styles.statNumber}>10k+</div>
              <div style={styles.statLabel}>teams onboarded</div>
            </div>
          </div>

          <div style={styles.featureList}>
            <div style={styles.featureItem}>
              <div style={{ ...styles.featureIcon, background: "rgba(244, 63, 94, 0.18)" }}>🎯</div>
              <div style={styles.featureText}>
                <div style={styles.featureTitle}>Smart lead capture</div>
                <div style={styles.featureDesc}>Instant qualification scoring as leads come in</div>
              </div>
            </div>
            <div style={styles.featureItem}>
              <div style={{ ...styles.featureIcon, background: "rgba(245, 158, 11, 0.18)" }}>⚡</div>
              <div style={styles.featureText}>
                <div style={styles.featureTitle}>Automated follow-ups</div>
                <div style={styles.featureDesc}>Save hours every week with smart sequences</div>
              </div>
            </div>
            <div style={styles.featureItem}>
              <div style={{ ...styles.featureIcon, background: "rgba(59, 130, 246, 0.18)" }}>📈</div>
              <div style={styles.featureText}>
                <div style={styles.featureTitle}>Real-time analytics</div>
                <div style={styles.featureDesc}>Track conversion at every stage of the funnel</div>
              </div>
            </div>
            <div style={styles.featureItem}>
              <div style={{ ...styles.featureIcon, background: "rgba(16, 185, 129, 0.18)" }}>🤝</div>
              <div style={styles.featureText}>
                <div style={styles.featureTitle}>Better relationships</div>
                <div style={styles.featureDesc}>Close more deals with the context you need</div>
              </div>
            </div>
          </div>
        </div>

        <div style={styles.wrap}>
          {onClose && (
            <button type="button" onClick={onClose} style={styles.closeBtn} aria-label="Close">
              ×
            </button>
          )}

        <h2 style={styles.title}>{title}</h2>
        <p style={styles.subtitle}>
          Please fill in the form below.
          <br />
          We will get back to you within 24 hours
        </p>

        {!resolvedFormKey && (
          <div style={{ ...styles.banner, ...styles.bannerErr }}>
            This form link is missing its account key (?key=...). Ask the site owner for the correct link.
          </div>
        )}

        {result && (
          <div style={{ ...styles.banner, ...(result.ok ? styles.bannerOk : styles.bannerErr) }}>
            {result.message}
          </div>
        )}

        <form onSubmit={submit} style={styles.form}>
          <div style={styles.field}>
            <label style={{ ...styles.label, color: "#2563EB" }}>First Name</label>
            <input
              style={styles.input}
              placeholder="First Name"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              required
            />
          </div>

          <div style={styles.field}>
            <label style={{ ...styles.label, color: "#2563EB" }}>Last Name</label>
            <input
              style={styles.input}
              placeholder="Last Name"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            />
          </div>

          <div style={styles.field}>
            <label style={{ ...styles.label, color: "#2563EB" }}>Business Email</label>
            <input
              style={styles.input}
              type="email"
              placeholder="Business Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>

          <div style={styles.field}>
            <label style={{ ...styles.label, color: "#2563EB" }}>Phone</label>
            <input
              style={styles.input}
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div style={styles.field}>
            <label style={{ ...styles.label, color: "#2563EB" }}>Company Name</label>
            <input
              style={styles.input}
              placeholder="Company Name"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            />
          </div>

          {/* honeypot - hidden from real users via offscreen positioning, not display:none (bots skip display:none) */}
          <input
            type="text"
            name="company_website_url"
            tabIndex={-1}
            autoComplete="off"
            value={form.hp_field || ""}
            onChange={(e) => setForm({ ...form, hp_field: e.target.value })}
            style={styles.honeypot}
            aria-hidden="true"
          />

          <button type="submit" style={styles.button} disabled={submitting}>
            {submitting ? "Submitting…" : "Submit Request"}
          </button>

          {SITE_KEY ? (
            <div style={styles.recaptchaNote}>
              Protected by reCAPTCHA — Google{" "}
              <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Privacy Policy</a> &{" "}
              <a href="https://policies.google.com/terms" target="_blank" rel="noreferrer">Terms</a> apply.
            </div>
          ) : (
            <div style={styles.recaptchaNote}>
              CAPTCHA not configured (set VITE_RECAPTCHA_SITE_KEY) — submissions go through unverified in dev mode.
            </div>
          )}
        </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    position: "fixed",
    inset: 0,
    minHeight: "100vh",
    width: "100vw",
    height: "100vh",
    margin: 0,
    padding: 0,
    background: "radial-gradient(circle at 30% 20%, #1E3A8A 0%, #0F1F4D 45%, #0A1330 100%)",
    overflow: "auto",
  },
  particleCanvas: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    display: "block",
  },
  overlay: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 80,
    minHeight: "100vh",
    maxWidth: 1440,
    margin: "0 auto",
    padding: "40px 32px",
    boxSizing: "border-box",
    flexWrap: "wrap",
  },
  leftPanel: {
    flex: "1 1 420px",
    maxWidth: 500,
    fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  },
  brandRow: { display: "flex", alignItems: "center", gap: 12, marginBottom: 28 },
  brandLogo: {
    width: 40,
    height: 40,
    borderRadius: 11,
    background: "linear-gradient(135deg, #3B82F6, #8B5CF6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 800,
    fontSize: 18,
    color: "#ffffff",
    boxShadow: "0 8px 20px rgba(59, 130, 246, 0.35)",
  },
  brandName: { fontSize: 21, fontWeight: 800, color: "#ffffff" },
  eyebrow: {
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: "2px",
    color: "#60A5FA",
    marginBottom: 14,
  },
  leftHeading: { fontSize: 42, fontWeight: 800, lineHeight: 1.18, marginBottom: 18 },
  leftHeadingWhite: { color: "#ffffff" },
  leftHeadingAccent: {
    background: "linear-gradient(90deg, #60A5FA 0%, #A78BFA 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
  },
  leftSubtext: {
    fontSize: 15.5,
    color: "#CBD5E1",
    lineHeight: 1.65,
    marginBottom: 30,
    maxWidth: 440,
    fontWeight: 400,
  },
  statRow: {
    display: "flex",
    alignItems: "center",
    gap: 18,
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 14,
    padding: "18px 20px",
    marginBottom: 34,
    backdropFilter: "blur(6px)",
  },
  statBox: { display: "flex", flexDirection: "column", gap: 2 },
  statNumber: { fontSize: 20, fontWeight: 800, color: "#ffffff" },
  statLabel: { fontSize: 11.5, color: "#94A3B8", fontWeight: 500 },
  statDivider: { width: 1, alignSelf: "stretch", background: "rgba(255,255,255,0.14)" },
  featureList: { display: "flex", flexDirection: "column", gap: 18 },
  featureItem: { display: "flex", alignItems: "flex-start", gap: 14 },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 17,
    flexShrink: 0,
  },
  featureText: { display: "flex", flexDirection: "column", gap: 2, paddingTop: 1 },
  featureTitle: { fontSize: 14.5, fontWeight: 700, color: "#ffffff" },
  featureDesc: { fontSize: 13, color: "#94A3B8", lineHeight: 1.4 },
  wrap: {
    position: "relative",
    flex: "0 1 460px",
    width: "100%",
    fontFamily: "'DM Sans', sans-serif",
    background: "#FFFFFF",
    borderRadius: 20,
    padding: "32px 34px 28px",
    boxShadow: "0 25px 60px rgba(2, 6, 23, 0.5), 0 4px 16px rgba(2, 6, 23, 0.3)",
    border: "1px solid rgba(255,255,255,0.4)",
  },
  closeBtn: {
    position: "absolute",
    top: 18,
    right: 18,
    width: 34,
    height: 34,
    borderRadius: 10,
    border: "none",
    background: "rgba(255,255,255,0.35)",
    color: "#fff",
    fontSize: 18,
    lineHeight: 1,
    cursor: "pointer",
  },
  title: {
    fontSize: 30,
    fontWeight: 800,
    marginBottom: 10,
    letterSpacing: "-0.5px",
    color: "#000000",
    display: "inline-block",
  },
  subtitle: { fontSize: 14, color: "#475569", fontWeight: 400, lineHeight: 1.5, marginBottom: 24 },
  banner: { padding: "10px 14px", borderRadius: 8, fontSize: 13, marginBottom: 14, fontWeight: 600 },
  bannerOk: { background: "#F0FDF4", color: "#059669" },
  bannerErr: { background: "#FEF2F2", color: "#DC2626" },
  form: { display: "flex", flexDirection: "column", gap: 16 },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: 14, fontWeight: 500, color: "#1E1B2E" },
  input: {
    border: "1.5px solid #CBD5E1",
    borderRadius: 10,
    padding: "14px 16px",
    fontSize: 14.5,
    fontFamily: "inherit",
    background: "#F8FAFC",
    outline: "none",
    transition: "box-shadow 0.15s ease, border-color 0.15s ease",
  },
  honeypot: { position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 },
  button: {
    background: "#2563EB",
    color: "#fff",
    border: "none",
    borderRadius: 12,
    padding: "15px 16px",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    marginTop: 6,
    transition: "transform 0.15s ease, opacity 0.15s ease",
  },
  recaptchaNote: { fontSize: 10.5, color: "#3F3A5A", textAlign: "center", marginTop: 2 },
};