import { useState, useEffect, useRef, useCallback } from "react";
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --obsidian:   #0a0a0f;
    --surface-1:  #111118;
    --surface-2:  #18181f;
    --surface-3:  #1e1e27;
    --surface-4:  #25252f;
    --border:     rgba(255,255,255,0.07);
    --border-md:  rgba(255,255,255,0.11);
    --gold:       #c9a84c;
    --gold-light: #e8c96b;
    --gold-dim:   rgba(201,168,76,0.15);
    --gold-glow:  rgba(201,168,76,0.25);
    --text-1:     #f0ede8;
    --text-2:     #9693a0;
    --text-3:     #5a5768;
    --green:      #3ecf8e;
    --green-dim:  rgba(62,207,142,0.12);
    --red:        #f56565;
    --red-dim:    rgba(245,101,101,0.12);
    --radius-sm:  8px;
    --radius-md:  14px;
    --radius-lg:  20px;
    --radius-xl:  28px;
  }

  html, body, #root { height: 100%; background: var(--obsidian); }

  .serif { font-family: 'Instrument Serif', serif; }
  .sans  { font-family: 'DM Sans', sans-serif; }

  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--surface-4); border-radius: 4px; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; }
    to   { opacity: 1; }
  }
  @keyframes pulse-gold {
    0%, 100% { box-shadow: 0 0 0 0 var(--gold-glow); }
    50%       { box-shadow: 0 0 0 8px transparent; }
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes bounce3 {
    0%, 80%, 100% { transform: scale(0); }
    40%           { transform: scale(1); }
  }
  @keyframes countUp {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .fade-up   { animation: fadeUp  0.45s cubic-bezier(.22,.68,0,1.2) both; }
  .fade-in   { animation: fadeIn  0.3s ease both; }

  .card {
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    box-shadow: 0 1px 0 0 rgba(255,255,255,0.04) inset,
                0 24px 48px -12px rgba(0,0,0,0.55),
                0 4px 16px -4px rgba(0,0,0,0.4);
    transition: box-shadow 0.25s ease, border-color 0.25s ease, transform 0.2s ease;
  }
  .card:hover {
    border-color: var(--border-md);
    box-shadow: 0 1px 0 0 rgba(255,255,255,0.06) inset,
                0 32px 64px -16px rgba(0,0,0,0.65),
                0 8px 24px -6px rgba(0,0,0,0.5);
  }
  .card-hero {
    background: linear-gradient(145deg, #1a1a24 0%, #111118 60%, #0d0d14 100%);
    border: 1px solid rgba(201,168,76,0.2);
    border-radius: var(--radius-xl);
    box-shadow: 0 1px 0 0 rgba(201,168,76,0.08) inset,
                0 40px 80px -20px rgba(0,0,0,0.7),
                0 0 0 1px rgba(0,0,0,0.5),
                0 0 60px -10px rgba(201,168,76,0.08);
  }

  .stat-card {
    background: var(--surface-2);
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    box-shadow: 0 1px 0 0 rgba(255,255,255,0.04) inset,
                0 20px 40px -10px rgba(0,0,0,0.5),
                0 2px 8px -2px rgba(0,0,0,0.4);
    transition: all 0.22s cubic-bezier(.22,.68,0,1.2);
    cursor: default;
  }
  .stat-card:hover {
    transform: translateY(-3px);
    border-color: var(--border-md);
    box-shadow: 0 1px 0 0 rgba(255,255,255,0.06) inset,
                0 32px 56px -12px rgba(0,0,0,0.6),
                0 4px 16px -4px rgba(0,0,0,0.5);
  }

  .btn-gold {
    background: linear-gradient(135deg, #c9a84c 0%, #e8c96b 50%, #c9a84c 100%);
    background-size: 200% 100%;
    color: #0a0a0f;
    font-weight: 600;
    border: none;
    border-radius: var(--radius-md);
    box-shadow: 0 4px 16px -4px rgba(201,168,76,0.5),
                0 1px 0 0 rgba(255,255,255,0.2) inset;
    transition: all 0.22s ease;
    background-position: 0% 50%;
  }
  .btn-gold:hover:not(:disabled) {
    background-position: 100% 50%;
    box-shadow: 0 8px 24px -6px rgba(201,168,76,0.65),
                0 1px 0 0 rgba(255,255,255,0.25) inset;
    transform: translateY(-1px);
  }
  .btn-gold:active:not(:disabled) { transform: translateY(0); }
  .btn-gold:disabled { opacity: 0.4; cursor: not-allowed; }

  .btn-ghost {
    background: transparent;
    color: var(--text-2);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    transition: all 0.2s ease;
  }
  .btn-ghost:hover {
    background: var(--surface-3);
    color: var(--text-1);
    border-color: var(--border-md);
  }

  .input-dark {
    background: var(--surface-3);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    color: var(--text-1);
    font-family: 'DM Sans', sans-serif;
    font-size: 14px;
    transition: all 0.2s ease;
    outline: none;
    width: 100%;
    padding: 12px 16px;
  }
  .input-dark::placeholder { color: var(--text-3); }
  .input-dark:focus {
    border-color: rgba(201,168,76,0.4);
    box-shadow: 0 0 0 3px rgba(201,168,76,0.08);
    background: var(--surface-4);
  }
  .input-dark option { background: var(--surface-2); }

  .nav-item {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 14px;
    border-radius: var(--radius-md);
    font-size: 13.5px;
    font-weight: 500;
    color: var(--text-2);
    cursor: pointer;
    transition: all 0.18s ease;
    border: 1px solid transparent;
    text-align: left; width: 100%; background: transparent;
  }
  .nav-item:hover { background: var(--surface-3); color: var(--text-1); }
  .nav-item.active {
    background: var(--gold-dim);
    color: var(--gold-light);
    border-color: rgba(201,168,76,0.15);
    box-shadow: 0 2px 8px -2px rgba(201,168,76,0.15);
  }

  .txn-row {
    display: flex; align-items: center; gap: 12px;
    padding: 12px 20px;
    transition: background 0.15s ease;
    cursor: default;
  }
  .txn-row:hover { background: var(--surface-3); }
  .txn-row:hover .delete-btn { opacity: 1; }
  .delete-btn {
    opacity: 0;
    transition: all 0.15s ease;
    background: transparent;
    border: none;
    color: var(--red);
    cursor: pointer;
    padding: 4px;
    border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
  }
  .delete-btn:hover { background: var(--red-dim); }

  .bubble-ai {
    background: var(--surface-3);
    border: 1px solid var(--border);
    border-radius: 18px 18px 18px 4px;
    padding: 12px 16px;
    font-size: 13.5px;
    line-height: 1.6;
    color: var(--text-1);
    max-width: 420px;
  }
  .bubble-user {
    background: linear-gradient(135deg, #c9a84c, #e8c96b);
    border-radius: 18px 18px 4px 18px;
    padding: 12px 16px;
    font-size: 13.5px;
    line-height: 1.6;
    color: #0a0a0f;
    font-weight: 500;
    max-width: 420px;
  }

  .type-toggle {
    display: flex; gap: 4px;
    background: var(--surface-3);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 4px;
  }
  .type-btn {
    flex: 1; padding: 10px;
    border-radius: 10px;
    font-size: 13px; font-weight: 600;
    border: none; cursor: pointer;
    transition: all 0.22s cubic-bezier(.22,.68,0,1.2);
    color: var(--text-2);
    background: transparent;
  }
  .type-btn.active-expense {
    background: var(--red-dim);
    color: var(--red);
    box-shadow: 0 2px 8px -2px rgba(245,101,101,0.2);
  }
  .type-btn.active-income {
    background: var(--green-dim);
    color: var(--green);
    box-shadow: 0 2px 8px -2px rgba(62,207,142,0.2);
  }

  /* Gold orb glow behind hero number */
  .hero-glow {
    position: absolute;
    width: 200px; height: 200px;
    background: radial-gradient(circle, rgba(201,168,76,0.12) 0%, transparent 70%);
    border-radius: 50%;
    top: -40px; right: -20px;
    pointer-events: none;
  }

  .spinner {
    width: 16px; height: 16px;
    border: 2px solid rgba(255,255,255,0.15);
    border-top-color: var(--gold);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--gold); display: inline-block; }
  .dot:nth-child(1) { animation: bounce3 1.2s 0.0s infinite ease-in-out; }
  .dot:nth-child(2) { animation: bounce3 1.2s 0.15s infinite ease-in-out; }
  .dot:nth-child(3) { animation: bounce3 1.2s 0.3s infinite ease-in-out; }

  .cat-pill {
    font-size: 11px; font-weight: 600; letter-spacing: 0.03em;
    padding: 3px 10px; border-radius: 20px;
  }

  .prog-track {
    height: 4px; background: var(--surface-4); border-radius: 4px; overflow: hidden;
  }
  .prog-fill {
    height: 100%; border-radius: 4px;
    transition: width 0.8s cubic-bezier(.22,.68,0,1.2);
  }

  .insight-block {
    background: var(--surface-3);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 16px;
    transition: border-color 0.2s;
  }
  .insight-block:hover { border-color: var(--border-md); }

  .section-label {
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--text-3);
    margin-bottom: 12px;
  }

  .balance-mini {
    background: linear-gradient(135deg, rgba(201,168,76,0.08) 0%, rgba(201,168,76,0.03) 100%);
    border: 1px solid rgba(201,168,76,0.12);
    border-radius: var(--radius-md);
    padding: 14px 16px;
    margin: 12px;
  }
`;

const CATEGORIES = ["Food","Travel","Bills","Shopping","Entertainment","Health","Other"];
const CAT_META = {
  Food:          { color: "#f59e0b", emoji: "🍜" },
  Travel:        { color: "#60a5fa", emoji: "✈️" },
  Bills:         { color: "#f87171", emoji: "⚡" },
  Shopping:      { color: "#a78bfa", emoji: "🛍️" },
  Entertainment: { color: "#f472b6", emoji: "🎬" },
  Health:        { color: "#34d399", emoji: "💊" },
  Other:         { color: "#94a3b8", emoji: "📦" },
};
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const SAMPLE_TXNS = [
  { id: 1, type: "income",  amount: 5800, description: "Monthly salary deposit",      category: "Other",         date: "2025-05-01" },
  { id: 2, type: "expense", amount: 1450, description: "Apartment rent – May",         category: "Bills",         date: "2025-05-02" },
  { id: 3, type: "expense", amount: 84,   description: "Whole Foods grocery run",      category: "Food",          date: "2025-05-04" },
  { id: 4, type: "expense", amount: 320,  description: "Flight to NYC for weekend",    category: "Travel",        date: "2025-05-06" },
  { id: 5, type: "expense", amount: 49,   description: "Netflix, Spotify, iCloud",     category: "Entertainment", date: "2025-05-08" },
  { id: 6, type: "expense", amount: 210,  description: "New running shoes – Nike",     category: "Shopping",      date: "2025-05-10" },
  { id: 7, type: "income",  amount: 750,  description: "Freelance design project",     category: "Other",         date: "2025-05-12" },
  { id: 8, type: "expense", amount: 62,   description: "Dinner at Nobu with friends",  category: "Food",          date: "2025-05-14" },
  { id: 9, type: "expense", amount: 130,  description: "Monthly gym membership",       category: "Health",        date: "2025-05-15" },
  { id: 10,type: "expense", amount: 38,   description: "Uber rides this week",         category: "Travel",        date: "2025-05-17" },
];

const load = (key, fallback) => { try { const v = localStorage.getItem(key); return v !== null ? JSON.parse(v) : fallback; } catch { return fallback; } };
const save = (key, val) => localStorage.setItem(key, JSON.stringify(val));
const fmt  = (n) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

async function callAI(messages, system = "") {
  const body = { model: "claude-sonnet-4-20250514", max_tokens: 1000, messages };
  if (system) body.system = system;
  const res  = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return data.content?.map(b => b.text || "").join("") || "";
}

const I = ({ n, s = 18, style = {} }) => {
  const p = {
    home:    <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    plus:    <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    list:    <><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></>,
    chart:   <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
    brain:   <><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.84A2.5 2.5 0 0 1 9.5 2"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.84A2.5 2.5 0 0 0 14.5 2"/></>,
    chat:    <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></>,
    trash:   <><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></>,
    up:      <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
    down:    <><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/></>,
    send:    <><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></>,
    star:    <><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></>,
    check:   <><polyline points="20 6 9 17 4 12"/></>,
    menu:    <><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></>,
    x:       <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    dollar:  <><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
    refresh: <><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></>,
    arrow:   <><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></>,
  }[n] || null;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={style}>
      {p}
    </svg>
  );
};

const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: "#1e1e27", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, padding: "10px 14px", boxShadow: "0 16px 32px rgba(0,0,0,0.6)", fontFamily: "DM Sans, sans-serif" }}>
      {label && <p style={{ fontSize: 11, color: "#5a5768", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ fontSize: 13, fontWeight: 600, color: p.color || "#f0ede8" }}>
          {p.name && <span style={{ color: "#9693a0", fontWeight: 400, marginRight: 6 }}>{p.name}</span>}
          {fmt(p.value)}
        </p>
      ))}
    </div>
  );
};

export default function App() {
  const [txns,     setTxns]     = useState(() => load("pft3-txns", SAMPLE_TXNS));
  const [view,     setView]     = useState("dashboard");
  const [sideOpen, setSideOpen] = useState(false);

  useEffect(() => {
    const id = "pft-styles";
    if (!document.getElementById(id)) {
      const s = document.createElement("style");
      s.id = id; s.textContent = GLOBAL_CSS;
      document.head.appendChild(s);
    }
  }, []);

  useEffect(() => { save("pft3-txns", txns); }, [txns]);

  const addTxn = (t) => setTxns(p => [{ ...t, id: Date.now() }, ...p]);
  const delTxn = (id) => setTxns(p => p.filter(t => t.id !== id));

  const income   = txns.filter(t => t.type === "income") .reduce((s, t) => s + t.amount, 0);
  const expenses = txns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance  = income - expenses;

  const nav = [
    { id: "dashboard",    label: "Overview",     icon: "home"  },
    { id: "add",          label: "Add Transaction", icon: "plus"  },
    { id: "transactions", label: "Transactions", icon: "list"  },
    { id: "charts",       label: "Analytics",    icon: "chart" },
    { id: "insights",     label: "AI Insights",  icon: "brain" },
    { id: "chat",         label: "AI Assistant", icon: "chat"  },
  ];

  const go = (v) => { setView(v); setSideOpen(false); };

  return (
    <div className="sans" style={{ minHeight: "100vh", background: "var(--obsidian)", color: "var(--text-1)", display: "flex" }}>

      {}
      {sideOpen && (
        <div onClick={() => setSideOpen(false)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 40, backdropFilter: "blur(4px)" }} />
      )}

      {}
      <aside style={{
        position: "fixed", top: 0, left: 0, height: "100%", width: 232, zIndex: 50,
        background: "var(--surface-1)", borderRight: "1px solid var(--border)",
        display: "flex", flexDirection: "column",
        boxShadow: "4px 0 24px rgba(0,0,0,0.4)",
        transform: sideOpen ? "translateX(0)" : undefined,
        transition: "transform 0.3s cubic-bezier(.22,.68,0,1.2)",
      }}
        className={sideOpen ? "" : "sidebar-desktop"}
      >
        {}
        <div style={{ padding: "20px 20px 0", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: "linear-gradient(135deg, #c9a84c, #e8c96b)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 12px rgba(201,168,76,0.35)",
          }}>
            <I n="dollar" s={16} style={{ color: "#0a0a0f" }} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.01em", color: "var(--text-1)" }}>AIVest</div>
            <div style={{ fontSize: 10, color: "var(--text-3)", letterSpacing: "0.06em", textTransform: "uppercase" }}>Personal</div>
          </div>
          <button onClick={() => setSideOpen(false)} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: "var(--text-3)", display: "none" }} className="close-btn">
            <I n="x" s={16} />
          </button>
        </div>

        {}
        <div className="balance-mini">
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 6 }}>Net Balance</div>
          <div className="serif" style={{ fontSize: 24, fontWeight: 400, color: balance >= 0 ? "var(--green)" : "var(--red)", letterSpacing: "-0.02em" }}>{fmt(balance)}</div>
          <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
            <div>
              <div style={{ fontSize: 9.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em" }}>In</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--green)" }}>{fmt(income)}</div>
            </div>
            <div>
              <div style={{ fontSize: 9.5, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em" }}>Out</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--red)" }}>{fmt(expenses)}</div>
            </div>
          </div>
        </div>

        {}
        <nav style={{ flex: 1, padding: "4px 10px", overflowY: "auto" }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-3)", padding: "8px 6px 6px" }}>Menu</div>
          {nav.map(item => (
            <button key={item.id} onClick={() => go(item.id)} className={`nav-item${view === item.id ? " active" : ""}`}>
              <I n={item.icon} s={16} />
              {item.label}
              {item.id === "insights" && (
                <span style={{ marginLeft: "auto", fontSize: 9, fontWeight: 700, letterSpacing: "0.06em", padding: "2px 7px", background: "var(--gold-dim)", color: "var(--gold)", borderRadius: 20 }}>AI</span>
              )}
            </button>
          ))}
        </nav>

        {}
        <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)" }}>
          <div style={{ fontSize: 11, color: "var(--text-3)" }}>{txns.length} transactions tracked</div>
        </div>
      </aside>

      {}
      <div style={{ marginLeft: 232, flex: 1, minHeight: "100vh", display: "flex", flexDirection: "column" }} className="main-area">

        {}
        <header style={{ display: "none", alignItems: "center", gap: 12, padding: "14px 16px", borderBottom: "1px solid var(--border)", background: "var(--surface-1)", position: "sticky", top: 0, zIndex: 30 }} className="topbar">
          <button onClick={() => setSideOpen(true)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-2)" }}>
            <I n="menu" s={22} />
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 26, height: 26, borderRadius: 8, background: "linear-gradient(135deg, #c9a84c, #e8c96b)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <I n="dollar" s={13} style={{ color: "#0a0a0f" }} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 15 }}>AIVest</span>
          </div>
        </header>

        <main style={{ flex: 1, padding: "32px 36px", maxWidth: 980, width: "100%" }}>
          {view === "dashboard"    && <Dashboard    txns={txns} income={income} expenses={expenses} balance={balance} setView={setView} />}
          {view === "add"          && <AddTransaction onAdd={addTxn} />}
          {view === "transactions" && <TransactionList txns={txns} onDelete={delTxn} />}
          {view === "charts"       && <Charts txns={txns} />}
          {view === "insights"     && <AIInsights txns={txns} />}
          {view === "chat"         && <AIChat txns={txns} />}
        </main>
      </div>

      {}
      <style>{`
        @media (max-width: 768px) {
          .sidebar-desktop { transform: translateX(-100%); }
          .close-btn { display: flex !important; }
          .main-area { margin-left: 0 !important; }
          .topbar { display: flex !important; }
          main { padding: 20px 16px !important; }
        }
      `}</style>
    </div>
  );
}

function Dashboard({ txns, income, expenses, balance, setView }) {
  const recentTxns = txns.slice(0, 6);
  const catData = CATEGORIES.map(cat => ({
    name: cat,
    value: txns.filter(t => t.type === "expense" && t.category === cat).reduce((s, t) => s + t.amount, 0),
  })).filter(d => d.value > 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>

      {}
      <div className="fade-up" style={{ animationDelay: "0ms" }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 6 }}>Good morning</div>
        <h1 className="serif" style={{ fontSize: 34, fontWeight: 400, letterSpacing: "-0.02em", color: "var(--text-1)" }}>Financial Overview</h1>
      </div>

      {}
      <div className="card-hero fade-up" style={{ padding: "32px 36px", position: "relative", overflow: "hidden", animationDelay: "60ms" }}>
        <div className="hero-glow" />
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 24 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 12 }}>Net Balance</div>
            <div className="serif" style={{ fontSize: 56, fontWeight: 400, letterSpacing: "-0.04em", color: balance >= 0 ? "var(--green)" : "var(--red)", lineHeight: 1, animation: "countUp 0.6s ease both" }}>
              {fmt(balance)}
            </div>
            <div style={{ marginTop: 14, display: "flex", gap: 28 }}>
              <Stat label="Total Income"   value={fmt(income)}   color="var(--green)" icon="up"   />
              <Stat label="Total Expenses" value={fmt(expenses)} color="var(--red)"   icon="down" />
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 8 }}>Savings Rate</div>
            <div className="serif" style={{ fontSize: 36, fontWeight: 400, color: "var(--gold)", letterSpacing: "-0.02em" }}>
              {income > 0 ? Math.round(((income - expenses) / income) * 100) : 0}%
            </div>
            <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 4 }}>{txns.length} transactions</div>
          </div>
        </div>
      </div>

      {}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }} className="fade-up" style={{ animationDelay: "120ms" }}>
        {[
          { label: "Avg Transaction",  value: fmt(txns.length ? expenses / txns.filter(t=>t.type==="expense").length : 0), color: "var(--gold)",  icon: "dollar" },
          { label: "Largest Expense",  value: fmt(Math.max(0, ...txns.filter(t=>t.type==="expense").map(t=>t.amount))),    color: "var(--red)",   icon: "down"   },
          { label: "Income Sources",   value: txns.filter(t=>t.type==="income").length,                                     color: "var(--green)", icon: "up"     },
        ].map((s, i) => (
          <div key={s.label} className="stat-card" style={{ padding: "20px 22px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-3)" }}>{s.label}</div>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: s.color + "18", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <I n={s.icon} s={15} style={{ color: s.color }} />
              </div>
            </div>
            <div style={{ fontSize: 26, fontWeight: 600, color: s.color, letterSpacing: "-0.02em" }}>{s.value}</div>
          </div>
        ))}
      </div>

      {}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 20 }}>

        {}
        <div className="card fade-up" style={{ padding: "24px", animationDelay: "180ms" }}>
          <div className="section-label">Spending Breakdown</div>
          {catData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={catData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3} startAngle={90} endAngle={-270}>
                    {catData.map(e => <Cell key={e.name} fill={CAT_META[e.name]?.color || "#6b7280"} />)}
                  </Pie>
                  <Tooltip content={<ChartTip />} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ marginTop: 8, display: "flex", flexWrap: "wrap", gap: "6px 14px" }}>
                {catData.map(c => (
                  <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <div style={{ width: 7, height: 7, borderRadius: 2, background: CAT_META[c.name]?.color }} />
                    <span style={{ fontSize: 11, color: "var(--text-2)" }}>{c.name}</span>
                  </div>
                ))}
              </div>
            </>
          ) : <EmptyState label="No expense data yet" />}
        </div>

        {}
        <div className="card fade-up" style={{ padding: "24px", animationDelay: "220ms" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div className="section-label" style={{ margin: 0 }}>Recent Transactions</div>
            <button onClick={() => setView("transactions")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--gold)", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 4, fontFamily: "DM Sans, sans-serif" }}>
              View all <I n="arrow" s={13} />
            </button>
          </div>
          {recentTxns.length > 0 ? recentTxns.map((t, i) => (
            <TxnRow key={t.id} t={t} showDelete={false} style={{ animationDelay: `${i * 40}ms` }} />
          )) : <EmptyState label="No transactions yet" />}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color, icon }) {
  return (
    <div>
      <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 600, color, display: "flex", alignItems: "center", gap: 6 }}>
        <I n={icon} s={14} style={{ color }} /> {value}
      </div>
    </div>
  );
}

function TxnRow({ t, onDelete, showDelete = true }) {
  const meta = CAT_META[t.category] || CAT_META.Other;
  return (
    <div className="txn-row" style={{ borderRadius: 10 }}>
      <div style={{
        width: 38, height: 38, borderRadius: 10, flexShrink: 0,
        background: meta.color + "18", display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 18,
      }}>{meta.emoji}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 500, color: "var(--text-1)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.description}</div>
        <div style={{ fontSize: 11, color: "var(--text-3)", marginTop: 1 }}>
          <span style={{ color: meta.color, fontWeight: 600 }}>{t.category}</span>
          <span style={{ margin: "0 6px" }}>·</span>
          {t.date}
        </div>
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: t.type === "income" ? "var(--green)" : "var(--red)", flexShrink: 0 }}>
        {t.type === "income" ? "+" : "−"}{fmt(t.amount)}
      </div>
      {showDelete && onDelete && (
        <button className="delete-btn" onClick={() => onDelete(t.id)} title="Delete">
          <I n="trash" s={14} />
        </button>
      )}
    </div>
  );
}

function AddTransaction({ onAdd }) {
  const [form, setForm] = useState({ type: "expense", amount: "", description: "", category: "Other", date: new Date().toISOString().slice(0,10) });
  const [ai, setAi] = useState({ loading: false, done: false });
  const [success, setSuccess] = useState(false);
  const debounce = useRef(null);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const autoCategory = useCallback(async (desc) => {
    if (desc.length < 4) return;
    setAi({ loading: true, done: false });
    try {
      const reply = await callAI([{
        role: "user",
        content: `Categorize this into exactly ONE of: Food, Travel, Bills, Shopping, Entertainment, Health, Other. Reply with only the word.\n\nDescription: "${desc}"`
      }]);
      const found = CATEGORIES.find(c => reply.toLowerCase().includes(c.toLowerCase()));
      if (found) { set("category", found); setAi({ loading: false, done: true }); }
      else setAi({ loading: false, done: false });
    } catch { setAi({ loading: false, done: false }); }
  }, []);

  const handleDesc = (v) => {
    set("description", v);
    if (form.type === "expense") {
      clearTimeout(debounce.current);
      setAi({ loading: false, done: false });
      debounce.current = setTimeout(() => autoCategory(v), 800);
    }
  };

  const submit = () => {
    if (!form.amount || !form.description) return;
    onAdd({ ...form, amount: parseFloat(form.amount) });
    setForm({ type: "expense", amount: "", description: "", category: "Other", date: new Date().toISOString().slice(0,10) });
    setAi({ loading: false, done: false });
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2500);
  };

  const meta = CAT_META[form.category] || CAT_META.Other;

  return (
    <div style={{ maxWidth: 520 }}>
      <div className="fade-up" style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 6 }}>New Entry</div>
        <h1 className="serif" style={{ fontSize: 32, fontWeight: 400, letterSpacing: "-0.02em" }}>Add Transaction</h1>
      </div>

      <div className="card fade-up" style={{ padding: 28, animationDelay: "60ms" }}>
        {}
        <div className="type-toggle" style={{ marginBottom: 24 }}>
          {["expense", "income"].map(t => (
            <button key={t} onClick={() => set("type", t)} className={`type-btn${form.type === t ? ` active-${t}` : ""}`}>
              <I n={t === "income" ? "up" : "down"} s={14} style={{ marginRight: 6, verticalAlign: -2 }} />
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {}
          <div>
            <Label>Amount (USD)</Label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--text-3)", fontSize: 15, fontWeight: 600 }}>$</span>
              <input type="number" placeholder="0.00" value={form.amount} onChange={e => set("amount", e.target.value)}
                className="input-dark" style={{ paddingLeft: 30 }} min="0" step="0.01" />
            </div>
          </div>

          {}
          <div>
            <Label>Description</Label>
            <div style={{ position: "relative" }}>
              <input type="text" placeholder="e.g. Starbucks oat latte, AWS bill…" value={form.description}
                onChange={e => handleDesc(e.target.value)} className="input-dark" />
              {ai.loading && (
                <div style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)" }}>
                  <div className="spinner" />
                </div>
              )}
              {ai.done && !ai.loading && (
                <div style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", color: "var(--green)" }}>
                  <I n="check" s={16} />
                </div>
              )}
            </div>
            {ai.loading && <div style={{ fontSize: 11, color: "var(--gold)", marginTop: 5 }}>✦ AI is categorizing…</div>}
            {ai.done   && <div style={{ fontSize: 11, color: "var(--green)", marginTop: 5 }}>✓ Categorized as <strong>{form.category}</strong></div>}
          </div>

          {}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <Label>Category</Label>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 16 }}>{meta.emoji}</span>
                <select value={form.category} onChange={e => set("category", e.target.value)} className="input-dark" style={{ paddingLeft: 36 }}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <Label>Date</Label>
              <input type="date" value={form.date} onChange={e => set("date", e.target.value)} className="input-dark" />
            </div>
          </div>

          {}
          <button
            onClick={submit}
            disabled={!form.amount || !form.description}
            className={`btn-gold${success ? "" : ""}`}
            style={{ padding: "14px", fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginTop: 4,
              background: success ? "linear-gradient(135deg, #3ecf8e, #34d399)" : undefined,
              boxShadow: success ? "0 4px 16px -4px rgba(62,207,142,0.5)" : undefined,
            }}
          >
            {success
              ? <><I n="check" s={16} style={{ color: "#0a0a0f" }} /> Transaction Added</>
              : <><I n="plus"  s={16} style={{ color: "#0a0a0f" }} /> Add Transaction</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}

const Label = ({ children }) => (
  <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 7 }}>{children}</div>
);

function TransactionList({ txns, onDelete }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch]  = useState("");

  const filtered = txns.filter(t =>
    (filter === "all" || t.type === filter) &&
    (t.description.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
  );

  const totalShown = filtered.reduce((s, t) => t.type === "expense" ? s - t.amount : s + t.amount, 0);

  return (
    <div style={{ maxWidth: 680 }}>
      <div className="fade-up" style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 6 }}>History</div>
        <h1 className="serif" style={{ fontSize: 32, fontWeight: 400, letterSpacing: "-0.02em" }}>Transactions</h1>
      </div>

      {/* Controls */}
      <div className="fade-up" style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", animationDelay: "50ms" }}>
        <input type="text" placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)}
          className="input-dark" style={{ flex: 1, minWidth: 180 }} />
        <div style={{ display: "flex", gap: 4, background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: 4 }}>
          {["all","income","expense"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: "7px 14px", borderRadius: 10, border: "none", cursor: "pointer",
              fontSize: 12, fontWeight: 600, textTransform: "capitalize", fontFamily: "DM Sans, sans-serif",
              background: filter === f ? "var(--surface-4)" : "transparent",
              color: filter === f ? "var(--text-1)" : "var(--text-3)",
              transition: "all 0.15s",
            }}>{f}</button>
          ))}
        </div>
      </div>

      {}
      {filtered.length > 0 && (
        <div className="fade-up" style={{ display: "flex", gap: 20, marginBottom: 16, padding: "10px 16px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", animationDelay: "80ms" }}>
          <span style={{ fontSize: 12, color: "var(--text-3)" }}>{filtered.length} transactions</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: totalShown >= 0 ? "var(--green)" : "var(--red)", marginLeft: "auto" }}>
            Net: {totalShown >= 0 ? "+" : ""}{fmt(totalShown)}
          </span>
        </div>
      )}

      {}
      <div className="card fade-up" style={{ overflow: "hidden", animationDelay: "100ms" }}>
        {filtered.length > 0
          ? filtered.map((t, i) => (
              <div key={t.id} style={{ borderBottom: i < filtered.length - 1 ? "1px solid var(--border)" : "none" }}>
                <TxnRow t={t} onDelete={onDelete} showDelete />
              </div>
            ))
          : <div style={{ padding: "48px 24px" }}><EmptyState label={search ? "No results found" : "No transactions yet"} /></div>
        }
      </div>
    </div>
  );
}

function Charts({ txns }) {
  const catData = CATEGORIES.map(cat => ({
    name: cat,
    value: txns.filter(t => t.type === "expense" && t.category === cat).reduce((s, t) => s + t.amount, 0),
  })).filter(d => d.value > 0).sort((a, b) => b.value - a.value);

  const totalExp = catData.reduce((s, c) => s + c.value, 0);

  const monthlyData = MONTHS.map((month, i) => ({
    month,
    income:   txns.filter(t => t.type === "income"  && new Date(t.date).getMonth() === i).reduce((s, t) => s + t.amount, 0),
    expenses: txns.filter(t => t.type === "expense" && new Date(t.date).getMonth() === i).reduce((s, t) => s + t.amount, 0),
  })).filter(d => d.income > 0 || d.expenses > 0);

  return (
    <div style={{ maxWidth: 860 }}>
      <div className="fade-up" style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 6 }}>Reports</div>
        <h1 className="serif" style={{ fontSize: 32, fontWeight: 400, letterSpacing: "-0.02em" }}>Analytics</h1>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 20, marginBottom: 20 }}>
        {}
        <div className="card fade-up" style={{ padding: 24, animationDelay: "60ms" }}>
          <div className="section-label">By Category</div>
          {catData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={catData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={4} startAngle={90} endAngle={-270}>
                  {catData.map(e => <Cell key={e.name} fill={CAT_META[e.name]?.color || "#6b7280"} />)}
                </Pie>
                <Tooltip content={<ChartTip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyState label="No data" />}
        </div>

        {}
        <div className="card fade-up" style={{ padding: 24, animationDelay: "100ms" }}>
          <div className="section-label">Monthly Income vs Expenses</div>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={monthlyData} barGap={6} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#5a5768", fontFamily: "DM Sans" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#5a5768", fontFamily: "DM Sans" }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1000 ? `$${(v/1000).toFixed(0)}k` : `$${v}`} />
                <Tooltip content={<ChartTip />} />
                <Bar dataKey="income"   name="Income"   fill="#3ecf8e" radius={[4,4,0,0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#c9a84c" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyState label="No monthly data" />}
        </div>
      </div>

      {}
      {catData.length > 0 && (
        <div className="card fade-up" style={{ padding: 28, animationDelay: "140ms" }}>
          <div className="section-label">Category Breakdown</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {catData.map((c, i) => {
              const pct = Math.round((c.value / totalExp) * 100);
              const meta = CAT_META[c.name] || CAT_META.Other;
              return (
                <div key={c.name} style={{ display: "grid", gridTemplateColumns: "28px 90px 1fr 70px 36px", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 18 }}>{meta.emoji}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-2)" }}>{c.name}</span>
                  <div className="prog-track">
                    <div className="prog-fill" style={{ width: `${pct}%`, background: meta.color + "cc" }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-1)", textAlign: "right" }}>{fmt(c.value)}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: meta.color, textAlign: "right" }}>{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function AIInsights({ txns }) {
  const [state,    setState]    = useState("idle");
  const [insights, setInsights] = useState(null);

  const generate = async () => {
    if (!txns.length) return;
    setState("loading");
    setInsights(null);
    try {
      const summary = txns.map(t => `${t.date} | ${t.type} | ${t.category} | ${t.description} | $${t.amount}`).join("\n");
      const reply = await callAI([{
        role: "user",
        content: `Analyze these transactions. Reply with EXACTLY this format — no extra text:
INSIGHT 1: [one sentence]
INSIGHT 2: [one sentence]
INSIGHT 3: [one sentence]
SUGGESTION 1: [one actionable sentence]
SUGGESTION 2: [one actionable sentence]

Transactions:
${summary}`
      }], "You are a sharp, data-driven financial advisor. Be specific with numbers. Encouraging but honest.");

      const lines = reply.split("\n").filter(Boolean);
      const get = (prefix) => lines.find(l => l.startsWith(prefix))?.replace(prefix, "").trim() || null;

      setInsights({
        insights:    [get("INSIGHT 1:"), get("INSIGHT 2:"), get("INSIGHT 3:")    ].filter(Boolean),
        suggestions: [get("SUGGESTION 1:"), get("SUGGESTION 2:")                 ].filter(Boolean),
      });
      setState("done");
    } catch {
      setState("error");
    }
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <div className="fade-up" style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 6 }}>Powered by Claude</div>
        <h1 className="serif" style={{ fontSize: 32, fontWeight: 400, letterSpacing: "-0.02em" }}>AI Insights</h1>
      </div>

      {}
      <div className="card-hero fade-up" style={{ padding: "28px 32px", marginBottom: 20, animationDelay: "60ms" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: "var(--gold-dim)", border: "1px solid rgba(201,168,76,0.2)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 16px rgba(201,168,76,0.12)" }}>
            <I n="star" s={22} style={{ color: "var(--gold)" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 15, color: "var(--text-1)" }}>Smart Financial Analysis</div>
            <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 3 }}>Analyzing {txns.length} transactions across {new Set(txns.map(t=>t.category)).size} categories</div>
          </div>
          <button
            onClick={generate}
            disabled={state === "loading" || !txns.length}
            className="btn-gold"
            style={{ padding: "12px 22px", fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}
          >
            {state === "loading"
              ? <><div className="spinner" style={{ borderTopColor: "#0a0a0f" }} /> Analyzing…</>
              : <><I n="refresh" s={15} style={{ color: "#0a0a0f" }} /> Generate Insights</>
            }
          </button>
        </div>
      </div>

      {}
      {state === "error" && (
        <div style={{ padding: 16, background: "var(--red-dim)", border: "1px solid rgba(245,101,101,0.2)", borderRadius: "var(--radius-md)", color: "var(--red)", fontSize: 13, marginBottom: 16 }}>
          I don't have an Anthropic API key because it's paid but you can check the code for working.
        </div>
      )}

      {}
      {state === "idle" && (
        <div className="card fade-up" style={{ padding: 40, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, animationDelay: "80ms" }}>
          <I n="brain" s={40} style={{ color: "var(--text-3)" }} />
          <div style={{ fontSize: 13, color: "var(--text-3)", textAlign: "center" }}>
            {txns.length ? "Hit Generate to analyze your financial patterns" : "Add some transactions first, then generate insights"}
          </div>
        </div>
      )}

      {}
      {state === "done" && insights && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }} className="fade-in">
          <div>
            <div className="section-label">Key Insights</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {insights.insights.map((text, i) => (
                <div key={i} className="insight-block" style={{ display: "flex", gap: 14 }}>
                  <div style={{ width: 26, height: 26, borderRadius: 8, background: "var(--gold-dim)", border: "1px solid rgba(201,168,76,0.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 12, fontWeight: 700, color: "var(--gold)" }}>{i+1}</div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.65, color: "var(--text-1)", margin: 0 }}>{text}</p>
                </div>
              ))}
            </div>
          </div>
          {insights.suggestions.length > 0 && (
            <div>
              <div className="section-label">Action Items</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {insights.suggestions.map((text, i) => (
                  <div key={i} className="insight-block" style={{ display: "flex", gap: 14, borderColor: "rgba(62,207,142,0.15)" }}>
                    <div style={{ width: 26, height: 26, borderRadius: 8, background: "var(--green-dim)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <I n="check" s={13} style={{ color: "var(--green)" }} />
                    </div>
                    <p style={{ fontSize: 13.5, lineHeight: 1.65, color: "var(--text-1)", margin: 0 }}>{text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AIChat({ txns }) {
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hey! I'm your AI financial assistant. I've loaded your transaction data. Ask me anything — spending habits, savings tips, or where your money's going. 💰" }
  ]);
  const [input,   setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const endRef  = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const send = async () => {
    const q = input.trim();
    if (!q || loading) return;
    setInput("");
    setMessages(m => [...m, { role: "user", text: q }]);
    setLoading(true);
    try {
      const txnCtx = txns.length
        ? txns.map(t => `${t.date}|${t.type}|${t.category}|${t.description}|$${t.amount}`).join("\n")
        : "No transactions recorded.";
      const history = messages.slice(-8).map(m => ({ role: m.role === "user" ? "user" : "assistant", content: m.text }));
      const reply = await callAI([
        ...history,
        { role: "user", content: `Transactions:\n${txnCtx}\n\nQuestion: ${q}` }
      ], "You are a sharp, friendly personal finance AI. Be direct, specific with numbers, and keep responses under 120 words. No markdown. Plain conversational text only.");
      setMessages(m => [...m, { role: "ai", text: reply }]);
    } catch {
      setMessages(m => [...m, { role: "ai", text: "I don't have an Anthropic API key since it's paid but you can check the code for working" }]);
    }
    setLoading(false);
    inputRef.current?.focus();
  };

  const chips = ["Where am I overspending?", "How's my savings rate?", "What's my biggest expense?", "Tips to cut costs?"];

  return (
    <div style={{ maxWidth: 640, display: "flex", flexDirection: "column", height: "calc(100vh - 110px)" }}>
      <div className="fade-up" style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 6 }}>Powered by Claude</div>
        <h1 className="serif" style={{ fontSize: 32, fontWeight: 400, letterSpacing: "-0.02em" }}>AI Assistant</h1>
      </div>

      <div className="card fade-up" style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", animationDelay: "60ms" }}>
        {}
        <div style={{ flex: 1, overflowY: "auto", padding: "20px 20px 8px", display: "flex", flexDirection: "column", gap: 14 }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: "flex", gap: 10, justifyContent: m.role === "user" ? "flex-end" : "flex-start", alignItems: "flex-end" }}>
              {m.role === "ai" && (
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg, #c9a84c, #e8c96b)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 4px 10px rgba(201,168,76,0.3)" }}>
                  <I n="star" s={13} style={{ color: "#0a0a0f" }} />
                </div>
              )}
              <div className={m.role === "user" ? "bubble-user" : "bubble-ai"}>{m.text}</div>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg, #c9a84c, #e8c96b)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <I n="star" s={13} style={{ color: "#0a0a0f" }} />
              </div>
              <div className="bubble-ai" style={{ display: "flex", gap: 5, alignItems: "center", padding: "14px 18px" }}>
                <span className="dot" /><span className="dot" /><span className="dot" />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {}
        {messages.length <= 1 && (
          <div style={{ padding: "0 20px 12px", display: "flex", flexWrap: "wrap", gap: 8, borderTop: "1px solid var(--border)", paddingTop: 14 }}>
            <div style={{ width: "100%", fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-3)", marginBottom: 4 }}>Suggested</div>
            {chips.map(c => (
              <button key={c} onClick={() => { setInput(c); inputRef.current?.focus(); }}
                className="btn-ghost" style={{ padding: "7px 13px", fontSize: 12, fontFamily: "DM Sans, sans-serif" }}>
                {c}
              </button>
            ))}
          </div>
        )}

        <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border)", display: "flex", gap: 10 }}>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && send()}
            placeholder="Ask about your finances…"
            className="input-dark"
            style={{ flex: 1 }}
          />
          <button
            onClick={send}
            disabled={!input.trim() || loading}
            className="btn-gold"
            style={{ width: 44, height: 44, borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "center", padding: 0, flexShrink: 0 }}
          >
            <I n="send" s={16} style={{ color: "#0a0a0f" }} />
          </button>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ label }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", gap: 10 }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: "var(--surface-4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <I n="dollar" s={18} style={{ color: "var(--text-3)" }} />
      </div>
      <div style={{ fontSize: 13, color: "var(--text-3)" }}>{label}</div>
    </div>
  );
}