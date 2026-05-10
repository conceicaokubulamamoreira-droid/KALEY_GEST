// KALEY GEST v2.0 — App.jsx
// Melhorias: nome, show/hide password, recuperação de senha,
// validação, skeleton loaders, mobile melhorado, UX premium

import { useState, useEffect, useCallback, useRef } from "react";
import { supabase, authApi, customersApi, paymentsApi, expensesApi, employeesApi } from "./lib/supabase";

// ─── Fonts & Reset ────────────────────────────────────────────
const FontLoader = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&family=JetBrains+Mono:wght@400;500&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html { -webkit-text-size-adjust: 100%; }
    body { font-family: 'DM Sans', sans-serif; background: #080808; color: #f0f0f0; }
    button { font-family: 'DM Sans', sans-serif; }
    input, select, textarea { font-family: 'DM Sans', sans-serif; }
    ::-webkit-scrollbar { width: 4px; height: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #1f6b44; border-radius: 4px; }
    @keyframes fadeUp   { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:none } }
    @keyframes fadeIn   { from { opacity:0 } to { opacity:1 } }
    @keyframes shimmer  { from { background-position: -400px 0 } to { background-position: 400px 0 } }
    @keyframes spin     { to { transform: rotate(360deg) } }
    @keyframes pulse    { 0%,100% { opacity:1 } 50% { opacity:.4 } }
    @media (max-width: 768px) {
      .hide-mobile { display: none !important; }
      .mobile-full { width: 100% !important; }
    }
  `}</style>
);

// ─── Tokens ───────────────────────────────────────────────────
const C = {
  bg:          "#080808",
  surface:     "#111111",
  surfaceHigh: "#181818",
  surfaceTop:  "#222222",
  border:      "#2a2a2a",
  borderHover: "#3a3a3a",
  green:       "#22c55e",
  greenLight:  "#4ade80",
  greenDim:    "#14532d",
  greenGlow:   "rgba(34,197,94,0.1)",
  text:        "#f0f0f0",
  textSub:     "#b0b0b0",
  muted:       "#666",
  red:         "#ef4444",
  redDim:      "rgba(239,68,68,0.1)",
  amber:       "#f59e0b",
  amberDim:    "rgba(245,158,11,0.1)",
  blue:        "#3b82f6",
  blueDim:     "rgba(59,130,246,0.1)",
};

const fmt = (n) => Number(n || 0).toLocaleString("pt-AO") + " Kz";
const today = () => new Date().toISOString().split("T")[0];

// ─── Icons ────────────────────────────────────────────────────
const Icon = ({ name, size = 16 }) => {
  const paths = {
    eye:      <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
    eyeOff:   <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>,
    mail:     <><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></>,
    lock:     <><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></>,
    check:    <polyline points="20 6 9 17 4 12"/>,
    x:        <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    plus:     <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    edit:     <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    trash:    <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></>,
    logout:   <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    menu:     <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>,
    dashboard:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></>,
    users:    <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
    card:     <><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></>,
    dollar:   <><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
    user:     <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    chart:    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>,
    arrow:    <><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></>,
    back:     <><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></>,
    refresh:  <><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
};

// ─── Spinner ──────────────────────────────────────────────────
const Spinner = ({ size = 18 }) => (
  <div style={{ width: size, height: size, border: `2px solid rgba(34,197,94,0.2)`, borderTopColor: C.green, borderRadius: "50%", animation: "spin 0.8s linear infinite", flexShrink: 0 }} />
);

// ─── Skeleton ─────────────────────────────────────────────────
const Skeleton = ({ h = 16, w = "100%", r = 8 }) => (
  <div style={{
    height: h, width: w, borderRadius: r, background: `linear-gradient(90deg, ${C.surfaceHigh} 0%, ${C.surfaceTop} 50%, ${C.surfaceHigh} 100%)`,
    backgroundSize: "800px 100%", animation: "shimmer 1.5s infinite",
  }} />
);

// ─── Toast system ─────────────────────────────────────────────
const Toast = ({ msg, type = "success" }) => !msg ? null : (
  <div style={{
    position: "fixed", bottom: 24, right: 24, zIndex: 9999,
    padding: "12px 20px", borderRadius: 12, fontSize: 13, fontWeight: 600,
    background: type === "error" ? C.red : type === "info" ? C.blue : C.green,
    color: type === "success" ? "#000" : "#fff",
    boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
    animation: "fadeUp 0.25s ease", display: "flex", alignItems: "center", gap: 8,
  }}>
    {type === "success" && <Icon name="check" size={14} />}
    {type === "error" && <Icon name="x" size={14} />}
    {msg}
  </div>
);

// ─── Button ───────────────────────────────────────────────────
const Btn = ({ onClick, children, variant = "primary", size = "md", disabled, loading, fullWidth, type = "button" }) => {
  const s = {
    primary: { background: C.green, color: "#000", border: `1px solid ${C.green}` },
    ghost:   { background: "transparent", color: C.textSub, border: `1px solid ${C.border}` },
    danger:  { background: C.redDim, color: C.red, border: `1px solid rgba(239,68,68,0.25)` },
    link:    { background: "transparent", color: C.green, border: "none", padding: 0 },
  };
  const p = size === "sm" ? "5px 12px" : size === "lg" ? "12px 24px" : "8px 16px";
  const fs = size === "sm" ? 12 : size === "lg" ? 15 : 13;

  return (
    <button type={type} onClick={onClick} disabled={disabled || loading}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 7,
        cursor: disabled || loading ? "not-allowed" : "pointer",
        padding: p, borderRadius: 9, fontSize: fs, fontWeight: 600,
        transition: "all 0.15s", opacity: disabled ? 0.45 : 1,
        width: fullWidth ? "100%" : "auto", ...s[variant],
      }}
      onMouseEnter={e => { if (!disabled && !loading) e.currentTarget.style.opacity = "0.82"; }}
      onMouseLeave={e => { e.currentTarget.style.opacity = disabled ? "0.45" : "1"; }}
      onMouseDown={e => { if (!disabled && !loading) e.currentTarget.style.transform = "scale(0.97)"; }}
      onMouseUp={e => { e.currentTarget.style.transform = "scale(1)"; }}
    >
      {loading ? <Spinner size={14} /> : children}
    </button>
  );
};

// ─── Input ────────────────────────────────────────────────────
const Field = ({ label, value, onChange, type = "text", placeholder, error, hint, required, autoFocus }) => {
  const [show, setShow] = useState(false);
  const isPass = type === "password";
  const inputType = isPass ? (show ? "text" : "password") : type;
  const id = label?.toLowerCase().replace(/\s/g, "-");

  return (
    <div style={{ marginBottom: error ? 8 : 18 }}>
      {label && (
        <label htmlFor={id} style={{ display: "block", fontSize: 11, color: C.muted, marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em" }}>
          {label}{required && <span style={{ color: C.red, marginLeft: 3 }}>*</span>}
        </label>
      )}
      <div style={{ position: "relative" }}>
        <input
          id={id} type={inputType} value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder} autoFocus={autoFocus}
          style={{
            width: "100%", background: C.surfaceHigh, color: C.text, fontSize: 14,
            border: `1.5px solid ${error ? C.red : C.border}`, borderRadius: 9,
            padding: isPass ? "11px 44px 11px 14px" : "11px 14px",
            outline: "none", transition: "border-color 0.2s",
            WebkitAppearance: "none",
          }}
          onFocus={e => { e.target.style.borderColor = error ? C.red : C.green; }}
          onBlur={e => { e.target.style.borderColor = error ? C.red : C.border; }}
        />
        {isPass && (
          <button type="button" onClick={() => setShow(!show)}
            style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: C.muted, cursor: "pointer", padding: 4, display: "flex", alignItems: "center" }}
            title={show ? "Ocultar senha" : "Mostrar senha"}>
            <Icon name={show ? "eyeOff" : "eye"} size={16} />
          </button>
        )}
      </div>
      {error && <p style={{ fontSize: 11, color: C.red, marginTop: 4 }}>{error}</p>}
      {hint && !error && <p style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>{hint}</p>}
    </div>
  );
};

// ─── Select ───────────────────────────────────────────────────
const SelectField = ({ label, value, onChange, children, error }) => (
  <div style={{ marginBottom: error ? 8 : 18 }}>
    {label && <label style={{ display: "block", fontSize: 11, color: C.muted, marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em" }}>{label}</label>}
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ width: "100%", background: C.surfaceHigh, border: `1.5px solid ${error ? C.red : C.border}`, borderRadius: 9, padding: "11px 14px", color: C.text, fontSize: 14, outline: "none" }}
      onFocus={e => { e.target.style.borderColor = C.green; }}
      onBlur={e => { e.target.style.borderColor = error ? C.red : C.border; }}>
      {children}
    </select>
    {error && <p style={{ fontSize: 11, color: C.red, marginTop: 4 }}>{error}</p>}
  </div>
);

// ─── Modal ────────────────────────────────────────────────────
const Modal = ({ title, onClose, children, width = 480 }) => (
  <div onClick={e => e.target === e.currentTarget && onClose()}
    style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, backdropFilter: "blur(6px)" }}>
    <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, width: "100%", maxWidth: width, maxHeight: "92vh", overflow: "auto", animation: "fadeUp 0.2s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 24px", borderBottom: `1px solid ${C.border}` }}>
        <h3 style={{ fontFamily: "Syne", fontSize: 16, fontWeight: 700, color: C.text }}>{title}</h3>
        <Btn onClick={onClose} variant="ghost" size="sm"><Icon name="x" size={14} /></Btn>
      </div>
      <div style={{ padding: 24 }}>{children}</div>
    </div>
  </div>
);

// ─── Table ────────────────────────────────────────────────────
const DataTable = ({ cols, rows, loading }) => (
  <div style={{ overflowX: "auto" }}>
    {loading ? (
      <div style={{ padding: "24px 20px" }}>
        {[1,2,3,4].map(i => <div key={i} style={{ display: "flex", gap: 12, marginBottom: 14 }}>{cols.map((_, j) => <Skeleton key={j} h={14} w={`${80 + Math.random()*40}px`} />)}</div>)}
      </div>
    ) : (
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}` }}>
            {cols.map(c => <th key={c} style={{ padding: "11px 16px", textAlign: "left", fontSize: 10, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", whiteSpace: "nowrap" }}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} style={{ borderBottom: `1px solid ${C.border}`, transition: "background 0.1s" }}
              onMouseEnter={e => e.currentTarget.style.background = C.surfaceHigh}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
              {r.map((cell, j) => <td key={j} style={{ padding: "12px 16px", fontSize: 13, color: C.text, verticalAlign: "middle" }}>{cell}</td>)}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr><td colSpan={cols.length} style={{ padding: 48, textAlign: "center", color: C.muted, fontSize: 13 }}>
              <div style={{ marginBottom: 8, fontSize: 32 }}>📭</div>
              Nenhum registo encontrado
            </td></tr>
          )}
        </tbody>
      </table>
    )}
  </div>
);

// ─── Stat Card ────────────────────────────────────────────────
const StatCard = ({ label, value, sub, color = C.green, trend }) => (
  <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "22px 24px", transition: "border-color 0.2s, transform 0.2s" }}
    onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = "translateY(-2px)"; }}
    onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.transform = "none"; }}>
    <div style={{ fontSize: 11, color: C.muted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 10 }}>{label}</div>
    <div style={{ fontSize: 28, fontFamily: "Syne", fontWeight: 800, color, lineHeight: 1.1, letterSpacing: "-0.02em" }}>{value}</div>
    {sub && <div style={{ fontSize: 12, color: C.muted, marginTop: 8, display: "flex", alignItems: "center", gap: 4 }}>
      {trend && <span style={{ color: trend > 0 ? C.green : C.red, fontWeight: 600 }}>{trend > 0 ? "▲" : "▼"} {Math.abs(trend)}%</span>}
      {sub}
    </div>}
  </div>
);

// ─── Badge ────────────────────────────────────────────────────
const Badge = ({ ok }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px",
    borderRadius: 20, fontSize: 11, fontWeight: 700, letterSpacing: "0.04em",
    background: ok ? C.greenGlow : C.redDim,
    color: ok ? C.green : C.red,
    border: `1px solid ${ok ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)"}`,
  }}>
    {ok ? <Icon name="check" size={10}/> : <Icon name="x" size={10}/>}
    {ok ? "Pago" : "Pendente"}
  </span>
);

// ─── Page Header ─────────────────────────────────────────────
const PageHdr = ({ title, children }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
    <h1 style={{ fontFamily: "Syne", fontSize: 24, fontWeight: 800, color: C.text, letterSpacing: "-0.02em" }}>{title}</h1>
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>{children}</div>
  </div>
);

// ═══════════════════════════════════════════════════════════════
//  AUTH PAGES
// ═══════════════════════════════════════════════════════════════
const Brand = () => (
  <div style={{ textAlign: "center", marginBottom: 40 }}>
    <div style={{ display: "inline-flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
      <div style={{ width: 42, height: 42, borderRadius: 12, background: `linear-gradient(135deg, ${C.green}, ${C.greenLight})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 4px 20px rgba(34,197,94,0.3)` }}>
        <span style={{ fontFamily: "Syne", fontWeight: 900, fontSize: 20, color: "#000" }}>K</span>
      </div>
      <div style={{ textAlign: "left" }}>
        <div style={{ fontFamily: "Syne", fontWeight: 900, fontSize: 22, color: C.text, letterSpacing: "-0.02em", lineHeight: 1 }}>KALEY GEST</div>
        <div style={{ fontSize: 10, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase" }}>Gestão Empresarial</div>
      </div>
    </div>
  </div>
);

// ── Login ──────────────────────────────────────────────────────
const LoginPage = ({ onLogin, onForgot, onRegister }) => {
  const [email, setEmail] = useState("");
  const [pass, setPass]   = useState("");
  const [err, setErr]     = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    if (!email.includes("@")) return "Introduz um email válido.";
    if (pass.length < 6) return "A senha deve ter pelo menos 6 caracteres.";
    return null;
  };

  const handle = async () => {
    const e = validate();
    if (e) { setErr(e); return; }
    setLoading(true); setErr("");
    try {
      const { error } = await authApi.signIn(email, pass);
      if (error) throw error;
      onLogin();
    } catch (e) {
      const msgs = {
        "Invalid login credentials": "Email ou senha incorrectos.",
        "Email not confirmed": "Confirma o teu email antes de entrar.",
      };
      setErr(msgs[e.message] || e.message);
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <Brand />
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20, padding: 32, boxShadow: "0 24px 64px rgba(0,0,0,0.4)" }}>
          <h2 style={{ fontFamily: "Syne", fontSize: 20, fontWeight: 700, color: C.text, marginBottom: 8 }}>Bem-vindo de volta</h2>
          <p style={{ fontSize: 13, color: C.muted, marginBottom: 28 }}>Entra na tua conta para continuar</p>

          <Field label="Email" value={email} onChange={setEmail} type="email" placeholder="email@empresa.ao" required autoFocus />
          <Field label="Senha" value={pass} onChange={setPass} type="password" placeholder="••••••••" required />

          {err && (
            <div style={{ background: C.redDim, border: `1px solid rgba(239,68,68,0.25)`, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: C.red, display: "flex", alignItems: "center", gap: 8 }}>
              <Icon name="x" size={14}/>{err}
            </div>
          )}

          <div style={{ textAlign: "right", marginBottom: 20, marginTop: -6 }}>
            <button onClick={onForgot} style={{ background: "none", border: "none", color: C.green, fontSize: 12, cursor: "pointer", fontWeight: 500 }}>
              Esqueceste a senha?
            </button>
          </div>

          <Btn onClick={handle} loading={loading} fullWidth size="lg">
            Entrar <Icon name="arrow" size={14}/>
          </Btn>

          <div style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: C.muted }}>
            Não tens conta?{" "}
            <button onClick={onRegister} style={{ background: "none", border: "none", color: C.green, cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
              Criar conta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Register ───────────────────────────────────────────────────
const RegisterPage = ({ onBack }) => {
  const [email, setEmail] = useState("");
  const [pass, setPass]   = useState("");
  const [conf, setConf]   = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const validate = () => {
    const e = {};
    if (!email.includes("@")) e.email = "Email inválido.";
    if (pass.length < 6) e.pass = "Mínimo 6 caracteres.";
    if (pass !== conf) e.conf = "As senhas não coincidem.";
    return e;
  };

  const handle = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true); setErrors({});
    try {
      const { error } = await authApi.signUp(email, pass);
      if (error) throw error;
      setDone(true);
    } catch (e) {
      setErrors({ general: e.message });
    }
    setLoading(false);
  };

  if (done) return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ textAlign: "center", maxWidth: 400 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.greenGlow, border: `2px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <Icon name="mail" size={28} />
        </div>
        <h2 style={{ fontFamily: "Syne", fontSize: 22, fontWeight: 800, color: C.text, marginBottom: 10 }}>Verifica o teu email</h2>
        <p style={{ color: C.muted, fontSize: 14, marginBottom: 24 }}>Enviámos um link de confirmação para <strong style={{ color: C.text }}>{email}</strong>. Clica no link para activar a conta.</p>
        <Btn onClick={onBack} variant="ghost">← Voltar ao login</Btn>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <Brand />
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20, padding: 32, boxShadow: "0 24px 64px rgba(0,0,0,0.4)" }}>
          <button onClick={onBack} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 6, marginBottom: 20 }}>
            <Icon name="back" size={14}/> Voltar
          </button>
          <h2 style={{ fontFamily: "Syne", fontSize: 20, fontWeight: 700, color: C.text, marginBottom: 8 }}>Criar conta</h2>
          <p style={{ fontSize: 13, color: C.muted, marginBottom: 28 }}>Começa gratuitamente hoje</p>

          <Field label="Email" value={email} onChange={setEmail} type="email" placeholder="email@empresa.ao" required error={errors.email} />
          <Field label="Senha" value={pass} onChange={setPass} type="password" placeholder="Mínimo 6 caracteres" required error={errors.pass} hint="Use letras, números e símbolos para maior segurança" />
          <Field label="Confirmar Senha" value={conf} onChange={setConf} type="password" placeholder="Repete a senha" required error={errors.conf} />

          {errors.general && (
            <div style={{ background: C.redDim, border: `1px solid rgba(239,68,68,0.25)`, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: C.red }}>
              {errors.general}
            </div>
          )}

          <Btn onClick={handle} loading={loading} fullWidth size="lg">
            Criar Conta <Icon name="arrow" size={14}/>
          </Btn>
        </div>
      </div>
    </div>
  );
};

// ── Forgot Password ────────────────────────────────────────────
const ForgotPage = ({ onBack }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");

  const handle = async () => {
    if (!email.includes("@")) { setErr("Introduz um email válido."); return; }
    setLoading(true); setErr("");
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/?reset=true",
      });
      if (error) throw error;
      setSent(true);
    } catch (e) { setErr(e.message); }
    setLoading(false);
  };

  if (sent) return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ textAlign: "center", maxWidth: 400 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.greenGlow, border: `2px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <Icon name="mail" size={28} />
        </div>
        <h2 style={{ fontFamily: "Syne", fontSize: 22, fontWeight: 800, color: C.text, marginBottom: 10 }}>Email enviado!</h2>
        <p style={{ color: C.muted, fontSize: 14, marginBottom: 8 }}>Enviámos instruções de recuperação para</p>
        <p style={{ color: C.text, fontWeight: 600, marginBottom: 24 }}>{email}</p>
        <p style={{ color: C.muted, fontSize: 12, marginBottom: 24 }}>Não encontras o email? Verifica a pasta de spam.</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <Btn onClick={() => setSent(false)} variant="ghost"><Icon name="refresh" size={14}/> Reenviar</Btn>
          <Btn onClick={onBack}><Icon name="back" size={14}/> Voltar ao login</Btn>
        </div>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <Brand />
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20, padding: 32, boxShadow: "0 24px 64px rgba(0,0,0,0.4)" }}>
          <button onClick={onBack} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 13, display: "flex", alignItems: "center", gap: 6, marginBottom: 20 }}>
            <Icon name="back" size={14}/> Voltar
          </button>
          <h2 style={{ fontFamily: "Syne", fontSize: 20, fontWeight: 700, color: C.text, marginBottom: 8 }}>Recuperar senha</h2>
          <p style={{ fontSize: 13, color: C.muted, marginBottom: 28 }}>
            Introduz o teu email e enviaremos um link para criares uma nova senha.
          </p>

          <Field label="Email da conta" value={email} onChange={setEmail} type="email" placeholder="email@empresa.ao" required error={err} autoFocus />

          <Btn onClick={handle} loading={loading} fullWidth size="lg">
            Enviar link de recuperação <Icon name="mail" size={14}/>
          </Btn>
        </div>
      </div>
    </div>
  );
};

// ── Reset Password ─────────────────────────────────────────────
const ResetPasswordPage = ({ onDone }) => {
  const [pass, setPass]     = useState("");
  const [conf, setConf]     = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [done, setDone]     = useState(false);

  const handle = async () => {
    const e = {};
    if (pass.length < 6) e.pass = "Mínimo 6 caracteres.";
    if (pass !== conf) e.conf = "As senhas não coincidem.";
    if (Object.keys(e).length) { setErrors(e); return; }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: pass });
      if (error) throw error;
      setDone(true);
    } catch (e) { setErrors({ general: e.message }); }
    setLoading(false);
  };

  if (done) return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ textAlign: "center", maxWidth: 400 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: C.greenGlow, border: `2px solid ${C.green}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <Icon name="check" size={28}/>
        </div>
        <h2 style={{ fontFamily: "Syne", fontSize: 22, fontWeight: 800, color: C.text, marginBottom: 10 }}>Senha actualizada!</h2>
        <p style={{ color: C.muted, marginBottom: 24 }}>A tua senha foi alterada com sucesso.</p>
        <Btn onClick={onDone} size="lg">Ir para o Dashboard <Icon name="arrow" size={14}/></Btn>
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "100%", maxWidth: 420 }}>
        <Brand />
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20, padding: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: C.greenGlow, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="lock" size={16}/>
            </div>
            <div>
              <h2 style={{ fontFamily: "Syne", fontSize: 18, fontWeight: 700, color: C.text }}>Nova senha</h2>
              <p style={{ fontSize: 12, color: C.muted }}>Define a tua nova palavra-passe</p>
            </div>
          </div>
          <Field label="Nova Senha" value={pass} onChange={setPass} type="password" placeholder="Mínimo 6 caracteres" required error={errors.pass} />
          <Field label="Confirmar Nova Senha" value={conf} onChange={setConf} type="password" placeholder="Repete a nova senha" required error={errors.conf} />
          {errors.general && <div style={{ background: C.redDim, borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: C.red }}>{errors.general}</div>}
          <Btn onClick={handle} loading={loading} fullWidth size="lg">Guardar nova senha <Icon name="check" size={14}/></Btn>
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
//  DASHBOARD
// ═══════════════════════════════════════════════════════════════
const Dashboard = ({ customers, payments, expenses, employees }) => {
  const paid    = payments.filter(p => p.paid);
  const pending = payments.filter(p => !p.paid);
  const revenue = paid.reduce((s, p) => s + Number(p.amount), 0);
  const totalEx = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const profit  = revenue - totalEx;
  const barMax  = Math.max(200000, revenue);
  const months  = ["Jan","Fev","Mar","Abr","Mai"];
  const barVals = [85000, 110000, 95000, 128000, revenue];

  return (
    <div>
      <PageHdr title="Dashboard" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Clientes"  value={customers.length}   sub="registados"   color={C.green} />
        <StatCard label="Receita do Mês"  value={fmt(revenue)}       sub="pagamentos confirmados" color={C.green} trend={12} />
        <StatCard label="Despesas"        value={fmt(totalEx)}       sub="acumulado"    color={C.amber} />
        <StatCard label="Lucro Líquido"   value={fmt(profit)}        sub={profit>=0?"▲ Positivo":"▼ Negativo"} color={profit>=0?C.green:C.red} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 16, marginBottom: 16 }}>
        {/* Bar chart */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
            <div>
              <h3 style={{ fontFamily: "Syne", fontSize: 14, fontWeight: 700, color: C.text }}>Receita Mensal</h3>
              <p style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>Últimos 5 meses em Kz</p>
            </div>
            <span style={{ fontSize: 11, background: C.greenGlow, color: C.green, padding: "3px 8px", borderRadius: 20, border: `1px solid rgba(34,197,94,0.2)` }}>2025</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 110, marginBottom: 8 }}>
            {months.map((m, i) => (
              <div key={m} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 10, color: C.muted, fontFamily: "JetBrains Mono" }}>{(barVals[i]/1000).toFixed(0)}k</span>
                <div style={{ width: "100%", borderRadius: "6px 6px 0 0", height: `${(barVals[i]/barMax)*80}px`, background: i===4 ? C.green : `${C.green}33`, transition: "height 0.6s ease", minHeight: 4 }} />
                <span style={{ fontSize: 10, color: i===4 ? C.green : C.muted, fontWeight: i===4 ? 700 : 400 }}>{m}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pending */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24 }}>
          <h3 style={{ fontFamily: "Syne", fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 4 }}>Pagamentos Pendentes</h3>
          <p style={{ fontSize: 11, color: C.muted, marginBottom: 16 }}>{pending.length} {pending.length===1?"cliente":"clientes"} em falta</p>
          {pending.slice(0,5).map(p => (
            <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: `1px solid ${C.border}` }}>
              <div>
                <div style={{ fontSize: 13, color: C.text, fontWeight: 500 }}>{p.customers?.name ?? "—"}</div>
                <div style={{ fontSize: 11, color: C.muted }}>{p.month}</div>
              </div>
              <span style={{ color: C.amber, fontWeight: 700, fontSize: 13, fontFamily: "JetBrains Mono" }}>{fmt(p.amount)}</span>
            </div>
          ))}
          {pending.length===0 && <p style={{ color: C.green, fontSize: 13, paddingTop: 8 }}>✓ Tudo em dia!</p>}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Expense progress */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24 }}>
          <h3 style={{ fontFamily: "Syne", fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 16 }}>Despesas por Categoria</h3>
          {expenses.slice(0,5).map(e => (
            <div key={e.id} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 12, color: C.textSub }}>{e.title}</span>
                <span style={{ fontSize: 12, color: C.text, fontWeight: 600, fontFamily: "JetBrains Mono" }}>{fmt(e.amount)}</span>
              </div>
              <div style={{ height: 5, background: C.border, borderRadius: 3 }}>
                <div style={{ height: "100%", width: totalEx ? `${(Number(e.amount)/totalEx)*100}%` : "0%", background: `linear-gradient(90deg, ${C.amber}, ${C.amber}99)`, borderRadius: 3 }} />
              </div>
            </div>
          ))}
        </div>

        {/* Team */}
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24 }}>
          <h3 style={{ fontFamily: "Syne", fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 16 }}>Equipa ({employees.length})</h3>
          {employees.slice(0,5).map(e => (
            <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: `linear-gradient(135deg, ${C.greenDim}, #1a3a24)`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, border: `1px solid rgba(34,197,94,0.2)` }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: C.green, fontFamily: "Syne" }}>{e.name[0]}</span>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, color: C.text, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.name}</div>
                <div style={{ fontSize: 11, color: C.muted }}>{e.role}</div>
              </div>
            </div>
          ))}
          {employees.length===0 && <p style={{ color: C.muted, fontSize: 13 }}>Nenhum funcionário registado.</p>}
        </div>
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
//  CUSTOMERS
// ═══════════════════════════════════════════════════════════════
const Customers = ({ items, reload, toast }) => {
  const E = { name:"", phone:"", neighborhood:"", notes:"" };
  const [modal, setModal] = useState(null);
  const [form, setForm]   = useState(E);
  const [errors, setErrs] = useState({});
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const filtered = items.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.neighborhood||"").toLowerCase().includes(search.toLowerCase()) ||
    (c.phone||"").includes(search)
  );

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Nome é obrigatório";
    return e;
  };

  const save = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrs(e); return; }
    setSaving(true);
    try {
      if (modal==="add") await customersApi.create(form);
      else await customersApi.update(modal.id, form);
      await reload(); toast("Cliente guardado!"); setModal(null); setErrs({});
    } catch (e) { toast(e.message,"error"); }
    setSaving(false);
  };

  const del = async (id) => {
    if (!confirm("Eliminar este cliente?")) return;
    try { await customersApi.delete(id); await reload(); toast("Cliente eliminado."); }
    catch (e) { toast(e.message,"error"); }
  };

  const openEdit = (c) => { setModal(c); setForm({ name:c.name, phone:c.phone||"", neighborhood:c.neighborhood||"", notes:c.notes||"" }); setErrs({}); };

  return (
    <div>
      <PageHdr title="Clientes">
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍  Pesquisar..." style={{ background:C.surfaceHigh, border:`1px solid ${C.border}`, borderRadius:9, padding:"9px 14px", color:C.text, fontSize:13, width:200, outline:"none" }} />
        <Btn onClick={()=>{ setForm(E); setModal("add"); setErrs({}); }}><Icon name="plus" size={14}/> Novo Cliente</Btn>
      </PageHdr>

      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:14, overflow:"hidden" }}>
        <DataTable
          cols={["Nome","Telefone","Bairro","Notas","Ações"]}
          rows={filtered.map(c=>[
            <span style={{fontWeight:600}}>{c.name}</span>,
            c.phone||<span style={{color:C.muted}}>—</span>,
            c.neighborhood||<span style={{color:C.muted}}>—</span>,
            <span style={{color:C.muted,fontSize:12}}>{c.notes||"—"}</span>,
            <div style={{display:"flex",gap:6}}>
              <Btn onClick={()=>openEdit(c)} variant="ghost" size="sm"><Icon name="edit" size={13}/></Btn>
              <Btn onClick={()=>del(c.id)} variant="danger" size="sm"><Icon name="trash" size={13}/></Btn>
            </div>
          ])}
        />
      </div>

      {modal && (
        <Modal title={modal==="add"?"Novo Cliente":"Editar Cliente"} onClose={()=>setModal(null)}>
          <Field label="Nome completo" value={form.name} onChange={v=>setForm({...form,name:v})} required error={errors.name} />
          <Field label="Telefone" value={form.phone} onChange={v=>setForm({...form,phone:v})} placeholder="9XX XXX XXX" />
          <Field label="Bairro" value={form.neighborhood} onChange={v=>setForm({...form,neighborhood:v})} />
          <Field label="Notas" value={form.notes} onChange={v=>setForm({...form,notes:v})} placeholder="Observações opcionais..." />
          <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
            <Btn onClick={()=>setModal(null)} variant="ghost">Cancelar</Btn>
            <Btn onClick={save} loading={saving}><Icon name="check" size={14}/> Guardar</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
//  PAYMENTS
// ═══════════════════════════════════════════════════════════════
const MONTHS = ["Janeiro 2025","Fevereiro 2025","Março 2025","Abril 2025","Maio 2025","Junho 2025","Julho 2025","Agosto 2025","Setembro 2025","Outubro 2025","Novembro 2025","Dezembro 2025"];

const Payments = ({ items, customers, reload, toast }) => {
  const E = { customer_id: customers[0]?.id||"", amount:"", month: MONTHS[new Date().getMonth()], paid:false };
  const [modal, setModal]   = useState(null);
  const [form, setForm]     = useState(E);
  const [errors, setErrs]   = useState({});
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  const filtered = filter==="all" ? items : items.filter(p => filter==="paid"?p.paid:!p.paid);

  const validate = () => {
    const e = {};
    if (!form.customer_id) e.customer = "Selecciona um cliente";
    if (!form.amount || Number(form.amount) <= 0) e.amount = "Valor inválido";
    return e;
  };

  const save = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrs(e); return; }
    setSaving(true);
    try {
      await paymentsApi.create({ ...form, amount: Number(form.amount) });
      await reload(); toast("Pagamento registado!"); setModal(null); setErrs({});
    } catch(e) { toast(e.message,"error"); }
    setSaving(false);
  };

  const toggle = async (id, current) => {
    try { await paymentsApi.togglePaid(id, !current); await reload(); toast(!current?"Marcado como pago!":"Marcado como pendente"); }
    catch(e) { toast(e.message,"error"); }
  };

  const del = async (id) => {
    if (!confirm("Eliminar?")) return;
    try { await paymentsApi.delete(id); await reload(); toast("Eliminado."); }
    catch(e) { toast(e.message,"error"); }
  };

  const totalPaid    = items.filter(p=>p.paid).reduce((s,p)=>s+Number(p.amount),0);
  const totalPending = items.filter(p=>!p.paid).reduce((s,p)=>s+Number(p.amount),0);

  return (
    <div>
      <PageHdr title="Pagamentos">
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          {["all","paid","pending"].map(f=>(
            <button key={f} onClick={()=>setFilter(f)} style={{ padding:"7px 14px", borderRadius:8, fontSize:12, fontWeight:600, cursor:"pointer", border:`1px solid ${filter===f?C.green:C.border}`, background: filter===f?C.greenGlow:"transparent", color: filter===f?C.green:C.muted, transition:"all 0.15s" }}>
              {f==="all"?"Todos":f==="paid"?"Pagos":"Pendentes"}
            </button>
          ))}
          <Btn onClick={()=>{ setForm({...E, customer_id:customers[0]?.id||""}); setModal("add"); setErrs({}); }}><Icon name="plus" size={14}/> Novo</Btn>
        </div>
      </PageHdr>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:20}}>
        <StatCard label="Total Pago"    value={fmt(totalPaid)}    color={C.green} />
        <StatCard label="Total Pendente" value={fmt(totalPending)} color={C.amber} />
      </div>

      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:14,overflow:"hidden"}}>
        <DataTable
          cols={["Cliente","Valor","Mês","Estado","Ações"]}
          rows={filtered.map(p=>[
            <span style={{fontWeight:500}}>{p.customers?.name??"—"}</span>,
            <span style={{fontFamily:"JetBrains Mono",fontWeight:700,color:p.paid?C.green:C.amber}}>{fmt(p.amount)}</span>,
            p.month,
            <Badge ok={p.paid}/>,
            <div style={{display:"flex",gap:6}}>
              <Btn onClick={()=>toggle(p.id,p.paid)} variant="ghost" size="sm" title={p.paid?"Desfazer":"Marcar pago"}>{p.paid?"↩":"✓"}</Btn>
              <Btn onClick={()=>del(p.id)} variant="danger" size="sm"><Icon name="trash" size={13}/></Btn>
            </div>
          ])}
        />
      </div>

      {modal && (
        <Modal title="Novo Pagamento" onClose={()=>setModal(null)}>
          <SelectField label="Cliente" value={form.customer_id} onChange={v=>setForm({...form,customer_id:v})} error={errors.customer}>
            <option value="">Seleccionar cliente...</option>
            {customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
          </SelectField>
          <Field label="Valor (Kz)" value={form.amount} onChange={v=>setForm({...form,amount:v})} type="number" placeholder="ex: 15000" required error={errors.amount} />
          <SelectField label="Mês" value={form.month} onChange={v=>setForm({...form,month:v})}>
            {MONTHS.map(m=><option key={m} value={m}>{m}</option>)}
          </SelectField>
          <label style={{display:"flex",alignItems:"center",gap:10,cursor:"pointer",marginBottom:20,padding:"12px",background:C.surfaceHigh,borderRadius:9,border:`1px solid ${C.border}`}}>
            <input type="checkbox" checked={form.paid} onChange={e=>setForm({...form,paid:e.target.checked})} />
            <span style={{fontSize:13,color:C.text,fontWeight:500}}>Pagamento já recebido</span>
          </label>
          <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
            <Btn onClick={()=>setModal(null)} variant="ghost">Cancelar</Btn>
            <Btn onClick={save} loading={saving}><Icon name="check" size={14}/> Guardar</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
//  EXPENSES
// ═══════════════════════════════════════════════════════════════
const CATS = ["Infraestrutura","Utilidades","Suprimentos","Pessoal","Marketing","Logística","Outros"];

const Expenses = ({ items, reload, toast }) => {
  const E = { title:"", category:CATS[0], amount:"", date:today() };
  const [modal, setModal] = useState(null);
  const [form, setForm]   = useState(E);
  const [errors, setErrs] = useState({});
  const [saving, setSaving] = useState(false);
  const total = items.reduce((s,e)=>s+Number(e.amount),0);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Título obrigatório";
    if (!form.amount || Number(form.amount) <= 0) e.amount = "Valor inválido";
    if (!form.date) e.date = "Data obrigatória";
    return e;
  };

  const save = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrs(e); return; }
    setSaving(true);
    try {
      if (modal==="add") await expensesApi.create({...form,amount:Number(form.amount)});
      else await expensesApi.update(modal.id,{...form,amount:Number(form.amount)});
      await reload(); toast("Despesa guardada!"); setModal(null); setErrs({});
    } catch(e){ toast(e.message,"error"); }
    setSaving(false);
  };

  const del = async (id) => {
    if (!confirm("Eliminar despesa?")) return;
    try { await expensesApi.delete(id); await reload(); toast("Eliminado."); }
    catch(e){ toast(e.message,"error"); }
  };

  return (
    <div>
      <PageHdr title="Despesas">
        <Btn onClick={()=>{ setForm(E); setModal("add"); setErrs({}); }}><Icon name="plus" size={14}/> Nova Despesa</Btn>
      </PageHdr>

      <div style={{marginBottom:20}}>
        <StatCard label="Total Despesas" value={fmt(total)} sub={`${items.length} registos`} color={C.amber} />
      </div>

      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:14,overflow:"hidden"}}>
        <DataTable
          cols={["Título","Categoria","Valor","Data","Ações"]}
          rows={items.map(e=>[
            <span style={{fontWeight:500}}>{e.title}</span>,
            <span style={{fontSize:11,background:C.amberDim,color:C.amber,padding:"3px 9px",borderRadius:20,border:`1px solid rgba(245,158,11,0.2)`,fontWeight:600}}>{e.category}</span>,
            <span style={{fontFamily:"JetBrains Mono",fontWeight:700,color:C.amber}}>{fmt(e.amount)}</span>,
            e.date,
            <div style={{display:"flex",gap:6}}>
              <Btn onClick={()=>{ setModal(e); setForm({title:e.title,category:e.category,amount:e.amount,date:e.date}); setErrs({}); }} variant="ghost" size="sm"><Icon name="edit" size={13}/></Btn>
              <Btn onClick={()=>del(e.id)} variant="danger" size="sm"><Icon name="trash" size={13}/></Btn>
            </div>
          ])}
        />
      </div>

      {modal && (
        <Modal title={modal==="add"?"Nova Despesa":"Editar Despesa"} onClose={()=>setModal(null)}>
          <Field label="Título" value={form.title} onChange={v=>setForm({...form,title:v})} required error={errors.title} />
          <SelectField label="Categoria" value={form.category} onChange={v=>setForm({...form,category:v})}>
            {CATS.map(c=><option key={c} value={c}>{c}</option>)}
          </SelectField>
          <Field label="Valor (Kz)" value={form.amount} onChange={v=>setForm({...form,amount:v})} type="number" required error={errors.amount} />
          <Field label="Data" value={form.date} onChange={v=>setForm({...form,date:v})} type="date" required error={errors.date} />
          <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
            <Btn onClick={()=>setModal(null)} variant="ghost">Cancelar</Btn>
            <Btn onClick={save} loading={saving}><Icon name="check" size={14}/> Guardar</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
//  EMPLOYEES
// ═══════════════════════════════════════════════════════════════
const Employees = ({ items, reload, toast }) => {
  const E = { name:"", role:"", phone:"" };
  const [modal, setModal] = useState(null);
  const [form, setForm]   = useState(E);
  const [errors, setErrs] = useState({});
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!form.name.trim()) { setErrs({name:"Nome obrigatório"}); return; }
    setSaving(true);
    try {
      if (modal==="add") await employeesApi.create(form);
      else await employeesApi.update(modal.id,form);
      await reload(); toast("Guardado!"); setModal(null); setErrs({});
    } catch(e){ toast(e.message,"error"); }
    setSaving(false);
  };

  const del = async (id) => {
    if (!confirm("Eliminar funcionário?")) return;
    try { await employeesApi.delete(id); await reload(); toast("Eliminado."); }
    catch(e){ toast(e.message,"error"); }
  };

  const COLORS = [C.green, C.blue, C.amber, "#a855f7", "#ec4899"];

  return (
    <div>
      <PageHdr title="Funcionários">
        <Btn onClick={()=>{ setForm(E); setModal("add"); setErrs({}); }}><Icon name="plus" size={14}/> Novo</Btn>
      </PageHdr>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:16}}>
        {items.map((e,idx)=>{
          const color = COLORS[idx % COLORS.length];
          return (
            <div key={e.id} style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:16,padding:22,transition:"all 0.2s"}}
              onMouseEnter={ev=>{ ev.currentTarget.style.borderColor=color; ev.currentTarget.style.transform="translateY(-2px)"; }}
              onMouseLeave={ev=>{ ev.currentTarget.style.borderColor=C.border; ev.currentTarget.style.transform="none"; }}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:16}}>
                <div style={{width:48,height:48,borderRadius:14,background:`${color}18`,display:"flex",alignItems:"center",justifyContent:"center",border:`1.5px solid ${color}33`}}>
                  <span style={{fontFamily:"Syne",fontSize:20,fontWeight:900,color}}>{e.name[0]}</span>
                </div>
                <div style={{display:"flex",gap:6}}>
                  <Btn onClick={()=>{ setModal(e); setForm({name:e.name,role:e.role||"",phone:e.phone||""}); setErrs({}); }} variant="ghost" size="sm"><Icon name="edit" size={13}/></Btn>
                  <Btn onClick={()=>del(e.id)} variant="danger" size="sm"><Icon name="trash" size={13}/></Btn>
                </div>
              </div>
              <div style={{fontSize:15,fontWeight:700,color:C.text,marginBottom:4,fontFamily:"Syne"}}>{e.name}</div>
              <div style={{fontSize:12,color,fontWeight:600,marginBottom:10}}>{e.role||"Sem cargo"}</div>
              <div style={{fontSize:12,color:C.muted,display:"flex",alignItems:"center",gap:6}}>📞 {e.phone||"—"}</div>
            </div>
          );
        })}
        {items.length===0 && <p style={{color:C.muted,fontSize:13,padding:20}}>Nenhum funcionário registado.</p>}
      </div>

      {modal && (
        <Modal title={modal==="add"?"Novo Funcionário":"Editar Funcionário"} onClose={()=>setModal(null)}>
          <Field label="Nome completo" value={form.name} onChange={v=>setForm({...form,name:v})} required error={errors.name} />
          <Field label="Cargo / Função" value={form.role} onChange={v=>setForm({...form,role:v})} placeholder="ex: Gestor Comercial" />
          <Field label="Telefone" value={form.phone} onChange={v=>setForm({...form,phone:v})} placeholder="9XX XXX XXX" />
          <div style={{display:"flex",gap:10,justifyContent:"flex-end",marginTop:8}}>
            <Btn onClick={()=>setModal(null)} variant="ghost">Cancelar</Btn>
            <Btn onClick={save} loading={saving}><Icon name="check" size={14}/> Guardar</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
//  REPORTS
// ═══════════════════════════════════════════════════════════════
const Reports = ({ customers, payments, expenses }) => {
  const paid    = payments.filter(p=>p.paid);
  const pending = payments.filter(p=>!p.paid);
  const revenue = paid.reduce((s,p)=>s+Number(p.amount),0);
  const totalEx = expenses.reduce((s,e)=>s+Number(e.amount),0);
  const catMap  = {};
  expenses.forEach(e=>{ catMap[e.category]=(catMap[e.category]||0)+Number(e.amount); });
  const topCustomers = customers.map(c=>({
    ...c, total: paid.filter(p=>p.customer_id===c.id).reduce((s,p)=>s+Number(p.amount),0)
  })).sort((a,b)=>b.total-a.total).slice(0,5);

  return (
    <div>
      <PageHdr title="Relatórios" />
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:16,marginBottom:28}}>
        <StatCard label="Receita Total"   value={fmt(revenue)}          color={C.green}/>
        <StatCard label="Total Despesas"  value={fmt(totalEx)}          color={C.amber}/>
        <StatCard label="Lucro Líquido"   value={fmt(revenue-totalEx)}  color={revenue-totalEx>=0?C.green:C.red}/>
        <StatCard label="A Receber"       value={fmt(pending.reduce((s,p)=>s+Number(p.amount),0))} sub={`${pending.length} pendentes`} color={C.amber}/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
        {/* Pending clients */}
        <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:14,padding:24}}>
          <h3 style={{fontFamily:"Syne",fontSize:14,fontWeight:700,color:C.text,marginBottom:16}}>Clientes com Pendências</h3>
          {pending.map(p=>(
            <div key={p.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${C.border}`}}>
              <div>
                <div style={{fontSize:13,color:C.text,fontWeight:500}}>{p.customers?.name??"—"}</div>
                <div style={{fontSize:11,color:C.muted}}>{p.month}</div>
              </div>
              <span style={{color:C.red,fontWeight:700,fontSize:13,fontFamily:"JetBrains Mono"}}>{fmt(p.amount)}</span>
            </div>
          ))}
          {pending.length===0 && <p style={{color:C.green,fontSize:13}}>✓ Sem pendências!</p>}
        </div>

        {/* Top customers */}
        <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:14,padding:24}}>
          <h3 style={{fontFamily:"Syne",fontSize:14,fontWeight:700,color:C.text,marginBottom:16}}>Top Clientes por Receita</h3>
          {topCustomers.map((c,i)=>(
            <div key={c.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${C.border}`}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:13,fontWeight:800,color:C.muted,width:20}}>#{i+1}</span>
                <span style={{fontSize:13,color:C.text,fontWeight:500}}>{c.name}</span>
              </div>
              <span style={{color:C.green,fontWeight:700,fontSize:13,fontFamily:"JetBrains Mono"}}>{fmt(c.total)}</span>
            </div>
          ))}
          {topCustomers.length===0 && <p style={{color:C.muted,fontSize:13}}>Sem dados disponíveis.</p>}
        </div>
      </div>

      {/* Expense categories */}
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:14,padding:24,marginBottom:16}}>
        <h3 style={{fontFamily:"Syne",fontSize:14,fontWeight:700,color:C.text,marginBottom:20}}>Despesas por Categoria</h3>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(220px,1fr))",gap:16}}>
          {Object.entries(catMap).map(([cat,val])=>(
            <div key={cat} style={{background:C.surfaceHigh,borderRadius:10,padding:16}}>
              <div style={{fontSize:12,color:C.muted,marginBottom:6}}>{cat}</div>
              <div style={{fontSize:20,fontFamily:"JetBrains Mono",fontWeight:700,color:C.amber,marginBottom:8}}>{fmt(val)}</div>
              <div style={{height:4,background:C.border,borderRadius:2}}>
                <div style={{height:"100%",width:totalEx?`${(val/totalEx)*100}%`:"0%",background:C.amber,borderRadius:2}}/>
              </div>
              <div style={{fontSize:10,color:C.muted,marginTop:4}}>{totalEx?((val/totalEx)*100).toFixed(1):0}% do total</div>
            </div>
          ))}
        </div>
      </div>

      {/* Full payment history */}
      <div style={{background:C.surface,border:`1px solid ${C.border}`,borderRadius:14,overflow:"hidden"}}>
        <div style={{padding:"16px 20px",borderBottom:`1px solid ${C.border}`}}>
          <h3 style={{fontFamily:"Syne",fontSize:14,fontWeight:700,color:C.text}}>Histórico Completo de Pagamentos</h3>
        </div>
        <DataTable
          cols={["Cliente","Valor","Mês","Estado"]}
          rows={payments.map(p=>[
            p.customers?.name??"—",
            <span style={{fontFamily:"JetBrains Mono",fontWeight:600}}>{fmt(p.amount)}</span>,
            p.month,
            <Badge ok={p.paid}/>
          ])}
        />
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════
//  SIDEBAR
// ═══════════════════════════════════════════════════════════════
const NAV = [
  { id:"dashboard", label:"Dashboard",    icon:"dashboard" },
  { id:"customers", label:"Clientes",     icon:"users"     },
  { id:"payments",  label:"Pagamentos",   icon:"card"      },
  { id:"expenses",  label:"Despesas",     icon:"dollar"    },
  { id:"employees", label:"Funcionários", icon:"user"      },
  { id:"reports",   label:"Relatórios",   icon:"chart"     },
];

const Sidebar = ({ active, setActive, onLogout, collapsed, email }) => (
  <div style={{ width:collapsed?64:230, minHeight:"100vh", background:C.surface, borderRight:`1px solid ${C.border}`, display:"flex", flexDirection:"column", transition:"width 0.28s cubic-bezier(0.4,0,0.2,1)", flexShrink:0, position:"relative", zIndex:10 }}>
    {/* Logo */}
    <div style={{ padding: collapsed?"18px 0":"18px 20px", display:"flex", alignItems:"center", gap:10, borderBottom:`1px solid ${C.border}`, justifyContent:collapsed?"center":"flex-start", height:64 }}>
      <div style={{ width:32, height:32, borderRadius:9, background:`linear-gradient(135deg,${C.green},${C.greenLight})`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, boxShadow:`0 2px 12px rgba(34,197,94,0.25)` }}>
        <span style={{fontFamily:"Syne",fontWeight:900,fontSize:15,color:"#000"}}>K</span>
      </div>
      {!collapsed && <div>
        <div style={{fontFamily:"Syne",fontWeight:900,fontSize:14,color:C.text,letterSpacing:"-0.01em",lineHeight:1}}>KALEY GEST</div>
        <div style={{fontSize:9,color:C.muted,letterSpacing:"0.1em"}}>GESTÃO EMPRESARIAL</div>
      </div>}
    </div>

    {/* Nav */}
    <nav style={{ flex:1, padding:"10px 0", overflowY:"auto" }}>
      {NAV.map(n=>{
        const active_ = active===n.id;
        return (
          <button key={n.id} onClick={()=>setActive(n.id)} style={{
            width:"100%", display:"flex", alignItems:"center", gap:12,
            padding: collapsed?"12px 0":"11px 20px",
            justifyContent: collapsed?"center":"flex-start",
            background: active_ ? C.greenGlow : "transparent",
            borderLeft: active_ ? `3px solid ${C.green}` : "3px solid transparent",
            color: active_ ? C.green : C.muted,
            border:"none", cursor:"pointer", transition:"all 0.15s",
            fontSize:13, fontWeight:active_?600:500,
          }}
            onMouseEnter={e=>{ if(!active_) e.currentTarget.style.color=C.text; }}
            onMouseLeave={e=>{ if(!active_) e.currentTarget.style.color=C.muted; }}
            title={collapsed?n.label:""}>
            <Icon name={n.icon} size={17}/>
            {!collapsed && n.label}
          </button>
        );
      })}
    </nav>

    {/* User + Logout */}
    <div style={{padding:collapsed?"12px 0":"12px",borderTop:`1px solid ${C.border}`}}>
      {!collapsed && email && (
        <div style={{padding:"10px 12px",marginBottom:4,background:C.surfaceHigh,borderRadius:9,marginLeft:0}}>
          <div style={{fontSize:11,color:C.muted,marginBottom:1}}>Sessão activa</div>
          <div style={{fontSize:12,color:C.text,fontWeight:500,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{email}</div>
        </div>
      )}
      <button onClick={onLogout} style={{
        width:"100%", display:"flex", alignItems:"center", gap:10,
        padding: collapsed?"12px 0":"10px 12px",
        justifyContent:collapsed?"center":"flex-start",
        background:"transparent", border:"none", color:C.muted,
        cursor:"pointer", fontSize:12, fontFamily:"DM Sans", borderRadius:9, transition:"color 0.15s",
      }}
        onMouseEnter={e=>e.currentTarget.style.color=C.red}
        onMouseLeave={e=>e.currentTarget.style.color=C.muted}
        title="Sair">
        <Icon name="logout" size={15}/>
        {!collapsed && "Terminar sessão"}
      </button>
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════
//  ROOT
// ═══════════════════════════════════════════════════════════════
export default function App() {
  const [session, setSession]   = useState(null);
  const [checking, setChecking] = useState(true);
  const [authMode, setAuthMode] = useState("login"); // login | register | forgot | reset
  const [page, setPage]         = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast_]      = useState({ msg:"", type:"success" });

  const [customers, setCustomers] = useState([]);
  const [payments, setPayments]   = useState([]);
  const [expenses, setExpenses]   = useState([]);
  const [employees, setEmployees] = useState([]);

  const showToast = useCallback((msg, type="success") => {
    setToast_({ msg, type });
    setTimeout(() => setToast_({ msg:"", type:"success" }), 3500);
  }, []);

  // Detect password reset link
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.includes("type=recovery")) setAuthMode("reset");
  }, []);

  // Auth state
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session); setChecking(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setSession(session);
      if (session && authMode === "reset") setAuthMode("login");
    });
    return () => subscription.unsubscribe();
  }, []);

  const loadAll = useCallback(async () => {
    if (!session) return;
    try {
      const [c, p, e, em] = await Promise.all([
        customersApi.getAll(), paymentsApi.getAll(),
        expensesApi.getAll(), employeesApi.getAll(),
      ]);
      setCustomers(c); setPayments(p); setExpenses(e); setEmployees(em);
    } catch (e) { showToast(e.message, "error"); }
  }, [session, showToast]);

  useEffect(() => { loadAll(); }, [loadAll]);

  if (checking) return (
    <div style={{ minHeight:"100vh", background:C.bg, display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:16 }}>
      <div style={{ width:42, height:42, borderRadius:12, background:`linear-gradient(135deg,${C.green},${C.greenLight})`, display:"flex", alignItems:"center", justifyContent:"center", animation:"pulse 1.5s infinite" }}>
        <span style={{fontFamily:"Syne",fontWeight:900,fontSize:20,color:"#000"}}>K</span>
      </div>
      <p style={{color:C.muted,fontSize:13}}>A carregar KALEY GEST...</p>
    </div>
  );

  // Auth routes
  if (!session || authMode === "reset") {
    if (authMode === "reset") return <><FontLoader /><ResetPasswordPage onDone={() => { setAuthMode("login"); }} /></>;
    if (authMode === "forgot") return <><FontLoader /><ForgotPage onBack={() => setAuthMode("login")} /></>;
    if (authMode === "register") return <><FontLoader /><RegisterPage onBack={() => setAuthMode("login")} /></>;
    return <><FontLoader /><LoginPage onLogin={()=>{}} onForgot={()=>setAuthMode("forgot")} onRegister={()=>setAuthMode("register")} /></>;
  }

  const PAGES = {
    dashboard: <Dashboard customers={customers} payments={payments} expenses={expenses} employees={employees} />,
    customers: <Customers items={customers} reload={loadAll} toast={showToast} />,
    payments:  <Payments  items={payments}  customers={customers} reload={loadAll} toast={showToast} />,
    expenses:  <Expenses  items={expenses}  reload={loadAll} toast={showToast} />,
    employees: <Employees items={employees} reload={loadAll} toast={showToast} />,
    reports:   <Reports   customers={customers} payments={payments} expenses={expenses} />,
  };

  return (
    <>
      <FontLoader />
      <div style={{ display:"flex", minHeight:"100vh", background:C.bg, color:C.text }}>
        <Sidebar active={page} setActive={setPage} onLogout={()=>authApi.signOut()} collapsed={collapsed} email={session.user.email} />
        <div style={{ flex:1, display:"flex", flexDirection:"column", minWidth:0 }}>
          {/* Topbar */}
          <div style={{ height:64, borderBottom:`1px solid ${C.border}`, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 24px", background:C.surface, flexShrink:0 }}>
            <div style={{ display:"flex", alignItems:"center", gap:14 }}>
              <button onClick={()=>setCollapsed(!collapsed)} style={{ background:"none", border:"none", color:C.muted, cursor:"pointer", padding:6, borderRadius:7, display:"flex", transition:"background 0.15s" }}
                onMouseEnter={e=>e.currentTarget.style.background=C.surfaceHigh}
                onMouseLeave={e=>e.currentTarget.style.background="none"}>
                <Icon name="menu" size={18}/>
              </button>
              <div>
                <span style={{ fontSize:14, fontWeight:600, color:C.text, fontFamily:"Syne" }}>{NAV.find(n=>n.id===page)?.label}</span>
              </div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:34, height:34, borderRadius:"50%", background:`linear-gradient(135deg,${C.greenDim},#1a3a24)`, display:"flex", alignItems:"center", justifyContent:"center", border:`1.5px solid rgba(34,197,94,0.2)` }}>
                <span style={{ fontSize:13, fontWeight:900, color:C.green, fontFamily:"Syne" }}>{session.user.email[0].toUpperCase()}</span>
              </div>
              <span className="hide-mobile" style={{ fontSize:12, color:C.muted, maxWidth:200, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{session.user.email}</span>
            </div>
          </div>

          {/* Main content */}
          <div style={{ flex:1, padding:"28px 28px 40px", overflowY:"auto", animation:"fadeIn 0.2s ease" }}>
            {PAGES[page]}
          </div>
        </div>
      </div>
      <Toast msg={toast.msg} type={toast.type} />
    </>
  );
}
