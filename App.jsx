import { useState, useEffect, useMemo, useCallback } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

/* ─────────────── VAMI DATA (approximated from PDF chart) ─────────────── */
const vamiData = [
  { date: "2025-06-16", strategy: 1000, spx: 1000, ndx: 1000, vt: 1000 },
  { date: "2025-06-30", strategy: 1008, spx: 1005, ndx: 998, vt: 1010 },
  { date: "2025-07-14", strategy: 1018, spx: 1012, ndx: 1002, vt: 1018 },
  { date: "2025-07-28", strategy: 1035, spx: 1020, ndx: 1008, vt: 1028 },
  { date: "2025-08-05", strategy: 1045, spx: 1032, ndx: 1015, vt: 1038 },
  { date: "2025-08-18", strategy: 1005, spx: 1038, ndx: 1012, vt: 1045 },
  { date: "2025-09-01", strategy: 963, spx: 1042, ndx: 1018, vt: 1048 },
  { date: "2025-09-15", strategy: 1020, spx: 1055, ndx: 1035, vt: 1065 },
  { date: "2025-10-01", strategy: 1100, spx: 1075, ndx: 1058, vt: 1095 },
  { date: "2025-10-15", strategy: 1145, spx: 1092, ndx: 1082, vt: 1115 },
  { date: "2025-10-28", strategy: 1165, spx: 1100, ndx: 1095, vt: 1125 },
  { date: "2025-11-10", strategy: 1185, spx: 1068, ndx: 1052, vt: 1098 },
  { date: "2025-11-20", strategy: 1215, spx: 1044, ndx: 1009, vt: 1069 },
  { date: "2025-12-01", strategy: 1265, spx: 1075, ndx: 1072, vt: 1130 },
  { date: "2025-12-15", strategy: 1340, spx: 1102, ndx: 1098, vt: 1158 },
  { date: "2026-01-02", strategy: 1407, spx: 1122, ndx: 1118, vt: 1175 },
  { date: "2026-01-15", strategy: 1440, spx: 1138, ndx: 1142, vt: 1188 },
  { date: "2026-01-28", strategy: 1425, spx: 1142, ndx: 1148, vt: 1192 },
  { date: "2026-02-04", strategy: 1390, spx: 1138, ndx: 1135, vt: 1185 },
  { date: "2026-02-10", strategy: 1385, spx: 1140, ndx: 1140, vt: 1188 },
  { date: "2026-02-20", strategy: 1440, spx: 1156, ndx: 1162, vt: 1203 },
];

const keyStats = {
  strategy: { cumReturn: 44.0, sharpe: 2.51, sortino: 4.27, maxDD: 7.85, stdDev: 1.26, alpha: 0.45, beta: 0.35, correlation: 0.19, meanReturn: 0.21, bestReturn: 4.67, worstReturn: -3.49 },
  spx: { cumReturn: 15.6, sharpe: 1.63, sortino: 2.31, maxDD: 5.11, stdDev: 0.68 },
  ndx: { cumReturn: 16.2, sharpe: 1.27, sortino: 1.76, maxDD: 7.85, stdDev: 0.93 },
  vt: { cumReturn: 20.3, sharpe: 2.20, sortino: 3.26, maxDD: 4.97, stdDev: 0.66 },
};

const topPerformers = [
  { symbol: "STX", name: "Seagate Technology", ret: "+104.5%", ctr: "4.22%" },
  { symbol: "WDC", name: "Western Digital", ret: "+129.1%", ctr: "4.08%" },
  { symbol: "MU", name: "Micron Technology", ret: "+69.4%", ctr: "3.41%" },
  { symbol: "IT", name: "Gartner Inc", ret: "-56.5%", ctr: "3.02%", short: true },
  { symbol: "LRCX", name: "Lam Research", ret: "+41.2%", ctr: "2.01%" },
];

const bottomPerformers = [
  { symbol: "USD", name: "Cash (FX impact)", ret: "-71.5%", ctr: "-1.57%" },
  { symbol: "APP", name: "AppLovin", ret: "—", ctr: "-1.44%" },
  { symbol: "TER", name: "Teradyne (Short)", ret: "+22.6%", ctr: "-1.07%", short: true },
  { symbol: "HPQ", name: "HP Inc (Short)", ret: "+19.1%", ctr: "-0.93%", short: true },
  { symbol: "AMD", name: "AMD", ret: "-", ctr: "-0.83%" },
];

const projects = [
  {
    id: "momentum",
    title: "Momentum Strategy",
    subtitle: "Market-Neutral Cross-Sectional",
    desc: "Long/short equity strategy exploiting momentum within Information Technology. Equal-weighted, sector-neutral, with 44% cumulative return since inception.",
    status: "Live",
    statusColor: "#00d4aa",
    tags: ["L/S Equity", "IT Sector", "XLK Universe"],
    metric: "+44.0%",
    metricLabel: "Since Inception",
  },
  {
    id: "stockpitches",
    title: "Fundamental Pitches",
    subtitle: "Deep-Dive Stock Analysis",
    desc: "Bottom-up fundamental research with detailed DCF models, competitive analysis, and catalyst identification across sectors.",
    status: "Coming Soon",
    statusColor: "#6b6b7b",
    tags: ["Fundamental", "DCF", "Catalysts"],
    metric: "—",
    metricLabel: "",
  },
  {
    id: "earnings",
    title: "Earnings Calendar",
    subtitle: "Interactive Tracking Tool",
    desc: "Real-time earnings calendar with surprise tracking, whisper numbers, and post-earnings drift analysis.",
    status: "Coming Soon",
    statusColor: "#6b6b7b",
    tags: ["Earnings", "Screening", "Calendar"],
    metric: "—",
    metricLabel: "",
  },
  {
    id: "volatility",
    title: "Volatility Screener",
    subtitle: "Options & Implied Vol",
    desc: "Screening tool for identifying mispriced volatility, term structure anomalies, and skew opportunities.",
    status: "Coming Soon",
    statusColor: "#6b6b7b",
    tags: ["Volatility", "Options", "Screening"],
    metric: "—",
    metricLabel: "",
  },
];

/* ─────────────── STYLES ─────────────── */
const fonts = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Outfit:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap');
`;

const colors = {
  bg: "#07070b",
  card: "#0e0e14",
  cardHover: "#12121a",
  border: "#1a1a26",
  borderLight: "#252535",
  text: "#e4e4ec",
  textSecondary: "#7a7a8e",
  textMuted: "#4a4a5c",
  accent: "#00d4aa",
  accentDim: "rgba(0,212,170,0.1)",
  red: "#ff4757",
  redDim: "rgba(255,71,87,0.1)",
  blue: "#4a9eff",
  orange: "#ff9f43",
  purple: "#a855f7",
};

/* ─────────────── HELPER COMPONENTS ─────────────── */
function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "2-digit" });
}

function StatCard({ label, value, sub, positive, large }) {
  const isPos = positive === undefined ? !String(value).startsWith("-") : positive;
  return (
    <div style={{
      background: colors.card,
      border: `1px solid ${colors.border}`,
      borderRadius: 10,
      padding: large ? "24px 28px" : "18px 22px",
      flex: 1,
      minWidth: large ? 160 : 130,
    }}>
      <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: colors.textMuted, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>{label}</div>
      <div style={{
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: large ? 28 : 22,
        fontWeight: 600,
        color: String(value).includes("%") ? (isPos ? colors.accent : colors.red) : colors.text,
        lineHeight: 1.1,
      }}>{value}</div>
      {sub && <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: colors.textSecondary, marginTop: 6 }}>{sub}</div>}
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#14141e",
      border: `1px solid ${colors.border}`,
      borderRadius: 8,
      padding: "12px 16px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
    }}>
      <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 11, color: colors.textMuted, marginBottom: 8 }}>{formatDate(label)}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3, fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color }} />
          <span style={{ color: colors.textSecondary, minWidth: 65 }}>{p.name}</span>
          <span style={{ color: colors.text, fontWeight: 500 }}>{((p.value / 10) - 100).toFixed(1)}%</span>
        </div>
      ))}
    </div>
  );
}

/* ─────────────── LANDING PAGE ─────────────── */
function LandingPage({ onNavigate }) {
  const [hovered, setHovered] = useState(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { setTimeout(() => setLoaded(true), 50); }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: colors.bg,
      color: colors.text,
      fontFamily: "'Outfit', sans-serif",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Subtle grid background */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: `radial-gradient(${colors.border} 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
        opacity: 0.3,
      }} />

      {/* Header */}
      <header style={{
        position: "relative", zIndex: 10,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "28px 40px",
        opacity: loaded ? 1 : 0,
        transform: loaded ? "translateY(0)" : "translateY(-10px)",
        transition: "all 0.6s ease",
      }}>
        <div style={{ fontSize: 13, color: colors.textMuted, fontWeight: 400, letterSpacing: "0.02em" }}>
          Hayyan Khan
        </div>
        <div style={{ display: "flex", gap: 24, fontSize: 13, color: colors.textSecondary }}>
          <span style={{ cursor: "pointer", transition: "color 0.2s" }}>Research</span>
          <span style={{ cursor: "pointer", transition: "color 0.2s" }}>About</span>
        </div>
      </header>

      {/* Hero */}
      <div style={{
        position: "relative", zIndex: 10,
        maxWidth: 1100, margin: "0 auto",
        padding: "60px 40px 40px",
        opacity: loaded ? 1 : 0,
        transform: loaded ? "translateY(0)" : "translateY(20px)",
        transition: "all 0.8s ease 0.1s",
      }}>
        <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: colors.accent, boxShadow: `0 0 10px ${colors.accent}` }} />
          <span style={{ fontSize: 12, color: colors.accent, textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 500 }}>Portfolio</span>
        </div>
        <h1 style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: "clamp(36px, 5vw, 56px)",
          fontWeight: 500,
          lineHeight: 1.15,
          color: colors.text,
          margin: 0,
          letterSpacing: "-0.02em",
        }}>
          Research &<br />Strategy
        </h1>
        <p style={{
          fontSize: 15,
          color: colors.textSecondary,
          maxWidth: 480,
          lineHeight: 1.7,
          marginTop: 20,
          fontWeight: 300,
        }}>
          Quantitative and fundamental equity research. Exploring momentum, volatility, and value through systematic and discretionary approaches.
        </p>
      </div>

      {/* Project Cards */}
      <div style={{
        position: "relative", zIndex: 10,
        maxWidth: 1100, margin: "0 auto",
        padding: "20px 40px 80px",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: 16,
      }}>
        {projects.map((p, i) => (
          <div
            key={p.id}
            onClick={() => p.status === "Live" ? onNavigate(p.id) : null}
            onMouseEnter={() => setHovered(p.id)}
            onMouseLeave={() => setHovered(null)}
            style={{
              background: hovered === p.id ? colors.cardHover : colors.card,
              border: `1px solid ${hovered === p.id ? colors.borderLight : colors.border}`,
              borderRadius: 14,
              padding: "28px 28px 24px",
              cursor: p.status === "Live" ? "pointer" : "default",
              transition: "all 0.3s ease",
              transform: hovered === p.id ? "translateY(-2px)" : "translateY(0)",
              opacity: loaded ? 1 : 0,
              animation: loaded ? `fadeSlideIn 0.6s ease ${0.2 + i * 0.1}s both` : "none",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Status badge */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "4px 10px",
                borderRadius: 20,
                background: p.status === "Live" ? colors.accentDim : "rgba(74,74,92,0.15)",
                border: `1px solid ${p.status === "Live" ? "rgba(0,212,170,0.2)" : "rgba(74,74,92,0.2)"}`,
              }}>
                <div style={{ width: 5, height: 5, borderRadius: "50%", background: p.statusColor }} />
                <span style={{ fontSize: 10, color: p.statusColor, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 500 }}>{p.status}</span>
              </div>
              {p.metric !== "—" && (
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, fontWeight: 600, color: colors.accent }}>
                  {p.metric}
                </div>
              )}
            </div>

            <h3 style={{ fontSize: 20, fontWeight: 600, margin: "0 0 4px", letterSpacing: "-0.01em" }}>{p.title}</h3>
            <div style={{ fontSize: 12, color: colors.accent, marginBottom: 12, fontWeight: 500, letterSpacing: "0.02em" }}>{p.subtitle}</div>
            <p style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 1.65, margin: "0 0 20px", fontWeight: 300 }}>{p.desc}</p>

            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {p.tags.map(t => (
                <span key={t} style={{
                  fontSize: 10, color: colors.textMuted,
                  padding: "3px 8px", borderRadius: 4,
                  border: `1px solid ${colors.border}`,
                  textTransform: "uppercase", letterSpacing: "0.06em",
                }}>{t}</span>
              ))}
            </div>

            {p.status === "Live" && hovered === p.id && (
              <div style={{
                position: "absolute", bottom: 24, right: 24,
                fontSize: 18, color: colors.accent,
                transition: "all 0.3s ease",
              }}>→</div>
            )}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

/* ─────────────── MOMENTUM STRATEGY PAGE ─────────────── */
function MomentumPage({ onBack }) {
  const [timePeriod, setTimePeriod] = useState("all");
  const [activeLines, setActiveLines] = useState({ strategy: true, spx: true, ndx: true, vt: true });
  const [showPdf, setShowPdf] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("performance");
  useEffect(() => { setTimeout(() => setLoaded(true), 50); }, []);

  const toggleLine = (key) => setActiveLines(prev => ({ ...prev, [key]: !prev[key] }));

  const filteredData = useMemo(() => {
    const cutoffs = {
      "1m": new Date("2026-01-20"),
      "3m": new Date("2025-11-20"),
      "6m": new Date("2025-08-20"),
      all: new Date("2025-06-01"),
    };
    const cutoff = cutoffs[timePeriod];
    const filtered = vamiData.filter(d => new Date(d.date) >= cutoff);
    if (filtered.length === 0) return vamiData;
    const base = filtered[0];
    return filtered.map(d => ({
      date: d.date,
      strategy: +((d.strategy / base.strategy) * 1000).toFixed(1),
      spx: +((d.spx / base.spx) * 1000).toFixed(1),
      ndx: +((d.ndx / base.ndx) * 1000).toFixed(1),
      vt: +((d.vt / base.vt) * 1000).toFixed(1),
    }));
  }, [timePeriod]);

  const lineConfig = [
    { key: "strategy", name: "Strategy", color: colors.accent },
    { key: "spx", name: "S&P 500", color: colors.blue },
    { key: "ndx", name: "NASDAQ 100", color: colors.orange },
    { key: "vt", name: "VT World", color: colors.purple },
  ];

  const periods = [
    { key: "1m", label: "1M" },
    { key: "3m", label: "3M" },
    { key: "6m", label: "6M" },
    { key: "all", label: "All" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: colors.bg,
      color: colors.text,
      fontFamily: "'Outfit', sans-serif",
      position: "relative",
    }}>
      {/* Subtle background */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0,
        backgroundImage: `radial-gradient(${colors.border} 1px, transparent 1px)`,
        backgroundSize: "40px 40px", opacity: 0.2,
      }} />

      <div style={{ position: "relative", zIndex: 10, maxWidth: 1100, margin: "0 auto", padding: "0 40px" }}>
        {/* Top bar */}
        <header style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "28px 0",
          opacity: loaded ? 1 : 0,
          transition: "all 0.5s ease",
        }}>
          <button onClick={onBack} style={{
            background: "none", border: `1px solid ${colors.border}`, borderRadius: 8,
            color: colors.textSecondary, cursor: "pointer", padding: "8px 16px",
            fontFamily: "'Outfit', sans-serif", fontSize: 13,
            display: "flex", alignItems: "center", gap: 8,
            transition: "all 0.2s",
          }}
            onMouseEnter={e => { e.target.style.borderColor = colors.borderLight; e.target.style.color = colors.text; }}
            onMouseLeave={e => { e.target.style.borderColor = colors.border; e.target.style.color = colors.textSecondary; }}
          >
            ← Back
          </button>
          <div style={{ fontSize: 13, color: colors.textMuted }}>Hayyan Khan</div>
        </header>

        {/* Title section */}
        <div style={{
          marginBottom: 36,
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(16px)",
          transition: "all 0.6s ease 0.1s",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: colors.accent, boxShadow: `0 0 10px ${colors.accent}` }} />
            <span style={{ fontSize: 11, color: colors.accent, textTransform: "uppercase", letterSpacing: "0.12em", fontWeight: 500 }}>Live Strategy</span>
          </div>
          <h1 style={{
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: "clamp(28px, 4vw, 42px)",
            fontWeight: 500, margin: 0, letterSpacing: "-0.02em",
          }}>
            Market-Neutral Cross-Sectional Momentum
          </h1>
          <p style={{ fontSize: 14, color: colors.textSecondary, marginTop: 10, fontWeight: 300, lineHeight: 1.6 }}>
            Information Technology sector · XLK constituents · Equal $ weighted · 6-month formation · June 2025 — Present
          </p>
        </div>

        {/* Key Stats Row */}
        <div style={{
          display: "flex", gap: 12, marginBottom: 32, flexWrap: "wrap",
          opacity: loaded ? 1 : 0,
          transform: loaded ? "translateY(0)" : "translateY(16px)",
          transition: "all 0.6s ease 0.2s",
        }}>
          <StatCard label="Cumulative Return" value="+44.0%" large />
          <StatCard label="Sharpe Ratio" value="2.51" positive />
          <StatCard label="Sortino Ratio" value="4.27" positive />
          <StatCard label="Max Drawdown" value="-7.85%" positive={false} />
          <StatCard label="Alpha (vs SPX)" value="0.45" positive />
          <StatCard label="Beta" value="0.35" positive />
        </div>

        {/* Tab navigation */}
        <div style={{
          display: "flex", gap: 0, marginBottom: 24,
          borderBottom: `1px solid ${colors.border}`,
          opacity: loaded ? 1 : 0,
          transition: "all 0.6s ease 0.3s",
        }}>
          {[
            { key: "performance", label: "Performance" },
            { key: "positions", label: "Top Contributors" },
            { key: "rules", label: "Strategy Rules" },
            { key: "report", label: "Full Report" },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              background: "none", border: "none", color: tab === t.key ? colors.accent : colors.textSecondary,
              fontFamily: "'Outfit', sans-serif", fontSize: 13, fontWeight: 500,
              padding: "12px 20px", cursor: "pointer",
              borderBottom: tab === t.key ? `2px solid ${colors.accent}` : "2px solid transparent",
              transition: "all 0.2s",
              marginBottom: -1,
            }}>{t.label}</button>
          ))}
        </div>

        {/* ─── Performance Tab ─── */}
        {tab === "performance" && (
          <div style={{
            opacity: loaded ? 1 : 0,
            transition: "all 0.6s ease 0.35s",
          }}>
            {/* Chart container */}
            <div style={{
              background: colors.card,
              border: `1px solid ${colors.border}`,
              borderRadius: 14,
              padding: "24px 24px 16px",
              marginBottom: 24,
            }}>
              {/* Chart header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
                <div style={{ display: "flex", gap: 8 }}>
                  {lineConfig.map(l => (
                    <button key={l.key} onClick={() => toggleLine(l.key)} style={{
                      background: activeLines[l.key] ? `${l.color}15` : "transparent",
                      border: `1px solid ${activeLines[l.key] ? l.color + "40" : colors.border}`,
                      borderRadius: 6, padding: "5px 12px", cursor: "pointer",
                      display: "flex", alignItems: "center", gap: 6,
                      transition: "all 0.2s",
                    }}>
                      <div style={{ width: 8, height: 3, borderRadius: 2, background: activeLines[l.key] ? l.color : colors.textMuted }} />
                      <span style={{
                        fontFamily: "'Outfit', sans-serif", fontSize: 11,
                        color: activeLines[l.key] ? l.color : colors.textMuted,
                        fontWeight: 500,
                      }}>{l.name}</span>
                    </button>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 4, background: colors.bg, borderRadius: 8, padding: 3 }}>
                  {periods.map(p => (
                    <button key={p.key} onClick={() => setTimePeriod(p.key)} style={{
                      background: timePeriod === p.key ? colors.borderLight : "transparent",
                      border: "none", borderRadius: 6, padding: "6px 14px",
                      color: timePeriod === p.key ? colors.text : colors.textMuted,
                      fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
                      fontWeight: 500, cursor: "pointer", transition: "all 0.2s",
                    }}>{p.label}</button>
                  ))}
                </div>
              </div>

              {/* Chart */}
              <ResponsiveContainer width="100%" height={360}>
                <AreaChart data={filteredData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradStrategy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={colors.accent} stopOpacity={0.15} />
                      <stop offset="100%" stopColor={colors.accent} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={colors.border} opacity={0.4} />
                  <XAxis
                    dataKey="date" tickFormatter={formatDate}
                    tick={{ fill: colors.textMuted, fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }}
                    axisLine={{ stroke: colors.border }} tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: colors.textMuted, fontSize: 10, fontFamily: "'JetBrains Mono', monospace" }}
                    axisLine={false} tickLine={false}
                    tickFormatter={v => `${((v / 10) - 100).toFixed(0)}%`}
                    domain={["auto", "auto"]}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  {activeLines.strategy && (
                    <Area type="monotone" dataKey="strategy" name="Strategy" stroke={colors.accent} strokeWidth={2.5} fill="url(#gradStrategy)" dot={false} />
                  )}
                  {activeLines.spx && (
                    <Area type="monotone" dataKey="spx" name="S&P 500" stroke={colors.blue} strokeWidth={1.5} fill="none" dot={false} strokeDasharray="" />
                  )}
                  {activeLines.ndx && (
                    <Area type="monotone" dataKey="ndx" name="NASDAQ 100" stroke={colors.orange} strokeWidth={1.5} fill="none" dot={false} />
                  )}
                  {activeLines.vt && (
                    <Area type="monotone" dataKey="vt" name="VT World" stroke={colors.purple} strokeWidth={1.5} fill="none" dot={false} />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Benchmark comparison table */}
            <div style={{
              background: colors.card, border: `1px solid ${colors.border}`,
              borderRadius: 14, padding: 24, marginBottom: 40,
            }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, letterSpacing: "-0.01em" }}>Benchmark Comparison</h3>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}>
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${colors.border}` }}>
                      {["", "Return", "Sharpe", "Sortino", "Max DD", "Std Dev"].map(h => (
                        <th key={h} style={{ textAlign: h ? "right" : "left", padding: "10px 16px", color: colors.textMuted, fontWeight: 500, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { name: "Strategy", ...keyStats.strategy, highlight: true },
                      { name: "S&P 500", ...keyStats.spx },
                      { name: "NASDAQ 100", ...keyStats.ndx },
                      { name: "VT World", ...keyStats.vt },
                    ].map((row, i) => (
                      <tr key={i} style={{ borderBottom: `1px solid ${colors.border}` }}>
                        <td style={{ padding: "12px 16px", fontWeight: row.highlight ? 600 : 400, color: row.highlight ? colors.accent : colors.text, fontFamily: "'Outfit', sans-serif", fontSize: 13 }}>{row.name}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right", color: row.cumReturn > 0 ? colors.accent : colors.red }}>+{row.cumReturn}%</td>
                        <td style={{ padding: "12px 16px", textAlign: "right", color: colors.text }}>{row.sharpe}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right", color: colors.text }}>{row.sortino}</td>
                        <td style={{ padding: "12px 16px", textAlign: "right", color: colors.red }}>{row.maxDD}%</td>
                        <td style={{ padding: "12px 16px", textAlign: "right", color: colors.textSecondary }}>{row.stdDev}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ─── Top Contributors Tab ─── */}
        {tab === "positions" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 40 }}>
            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 14, padding: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: colors.accent }}>Top Contributors</h3>
              {topPerformers.map((p, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "12px 0",
                  borderBottom: i < topPerformers.length - 1 ? `1px solid ${colors.border}` : "none",
                }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 600 }}>{p.symbol}</span>
                      {p.short && <span style={{ fontSize: 9, color: colors.red, background: colors.redDim, padding: "2px 6px", borderRadius: 3, textTransform: "uppercase", letterSpacing: "0.06em" }}>Short</span>}
                    </div>
                    <div style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>{p.name}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: colors.accent, fontWeight: 500 }}>+{p.ctr}</div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: colors.textMuted }}>{p.ret}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 14, padding: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: colors.red }}>Bottom Contributors</h3>
              {bottomPerformers.map((p, i) => (
                <div key={i} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "12px 0",
                  borderBottom: i < bottomPerformers.length - 1 ? `1px solid ${colors.border}` : "none",
                }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, fontWeight: 600 }}>{p.symbol}</span>
                      {p.short && <span style={{ fontSize: 9, color: colors.red, background: colors.redDim, padding: "2px 6px", borderRadius: 3, textTransform: "uppercase", letterSpacing: "0.06em" }}>Short</span>}
                    </div>
                    <div style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>{p.name}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: colors.red, fontWeight: 500 }}>{p.ctr}</div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10, color: colors.textMuted }}>{p.ret}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Allocation summary */}
            <div style={{ gridColumn: "1 / -1", background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 14, padding: 24, marginBottom: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Current Allocation</h3>
              <div style={{ display: "flex", gap: 32, flexWrap: "wrap" }}>
                {[
                  { label: "Long Stocks", value: "£68,263", pct: "31.5%", color: colors.accent },
                  { label: "Short Stocks", value: "-£69,884", pct: "—", color: colors.red },
                  { label: "Treasury ETF (SGOV)", value: "£120,459", pct: "55.6%", color: colors.blue },
                  { label: "Cash", value: "£27,936", pct: "12.9%", color: colors.textSecondary },
                ].map((a, i) => (
                  <div key={i} style={{ flex: 1, minWidth: 150 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <div style={{ width: 10, height: 10, borderRadius: 3, background: a.color }} />
                      <span style={{ fontSize: 12, color: colors.textSecondary }}>{a.label}</span>
                    </div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 18, fontWeight: 600, color: colors.text }}>{a.value}</div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: colors.textMuted, marginTop: 2 }}>{a.pct} of gross</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ─── Strategy Rules Tab ─── */}
        {tab === "rules" && (
          <div style={{ marginBottom: 40 }}>
            <div style={{ background: colors.card, border: `1px solid ${colors.border}`, borderRadius: 14, padding: 28 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 24, fontFamily: "'Cormorant Garamond', serif", fontSize: 22 }}>Strategy Rules</h3>

              {[
                { label: "Universe", value: "XLK (Technology Select Sector SPDR) constituents" },
                { label: "Methodology", value: "Rank stocks within IT sector on trailing 6-month returns. Long top 10, short bottom 10." },
                { label: "Weighting", value: "Equal dollar weighting. Max position size 7.5% of gross. Initial target 5.0%." },
                { label: "Rebalancing", value: "Monthly (first day of month). Trim positions >7.5%; redeploy to new positions." },
                { label: "Holding Period", value: "3–6 months optimal. One-month skip between formation and holding period." },
                { label: "Entry Rule", value: "On rebalancing day at EOD, identify new target positions based on momentum rank." },
                { label: "Exit Rules", value: "Exit positions falling out of top/bottom 25% rank. Stop loss at 15% (higher for IT). Take profit on shorts at 40%." },
                { label: "Leverage", value: "1x (no leverage). Gross exposure ~144% long + 44% short." },
                { label: "Cash Management", value: "Portfolio cash parked in SGOV (0-3 month Treasury ETF) earning interest." },
                { label: "Constraints", value: "Avg daily dollar volume >$10M. Institutional ownership >30%." },
                { label: "Benchmark", value: "QMNIX (Equity Market Neutral Fund)" },
              ].map((r, i) => (
                <div key={i} style={{
                  display: "flex", gap: 20, padding: "14px 0",
                  borderBottom: `1px solid ${colors.border}`,
                }}>
                  <div style={{ fontSize: 12, color: colors.accent, fontWeight: 500, minWidth: 130, textTransform: "uppercase", letterSpacing: "0.04em" }}>{r.label}</div>
                  <div style={{ fontSize: 13, color: colors.textSecondary, lineHeight: 1.6 }}>{r.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── Full Report Tab ─── */}
        {tab === "report" && (
          <div style={{ marginBottom: 40 }}>
            <div style={{
              background: colors.card, border: `1px solid ${colors.border}`,
              borderRadius: 14, padding: 28, textAlign: "center",
            }}>
              <div style={{ fontSize: 40, marginBottom: 16 }}>📄</div>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>PortfolioAnalyst Report</h3>
              <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 24, maxWidth: 400, margin: "0 auto 24px", lineHeight: 1.6 }}>
                Full Interactive Brokers PortfolioAnalyst report including detailed position history, benchmark comparison, and risk analysis.
              </p>
              <p style={{ fontSize: 12, color: colors.textMuted, marginBottom: 12 }}>
                Analysis Period: June 16, 2025 — February 20, 2026
              </p>

              <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  onClick={() => setShowPdf(!showPdf)}
                  style={{
                    background: colors.accentDim,
                    border: `1px solid rgba(0,212,170,0.3)`,
                    borderRadius: 8, padding: "10px 24px",
                    color: colors.accent, cursor: "pointer",
                    fontFamily: "'Outfit', sans-serif", fontSize: 13, fontWeight: 500,
                    transition: "all 0.2s",
                  }}
                >
                  {showPdf ? "Hide Report Preview" : "View Report Details"}
                </button>
                <button style={{
                  background: "transparent",
                  border: `1px solid ${colors.border}`,
                  borderRadius: 8, padding: "10px 24px",
                  color: colors.textSecondary, cursor: "pointer",
                  fontFamily: "'Outfit', sans-serif", fontSize: 13, fontWeight: 500,
                }}>
                  Download PDF ↓
                </button>
              </div>

              {showPdf && (
                <div style={{
                  marginTop: 28, textAlign: "left",
                  background: colors.bg, borderRadius: 10, padding: 24,
                  border: `1px solid ${colors.border}`,
                }}>
                  <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: colors.accent }}>Report Summary</h4>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, fontSize: 13 }}>
                    <div>
                      <div style={{ color: colors.textMuted, fontSize: 11, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>Account Details</div>
                      <div style={{ color: colors.textSecondary, lineHeight: 1.8 }}>
                        <div>Beginning NAV: <span style={{ color: colors.text, fontFamily: "'JetBrains Mono', monospace" }}>£101,768.89</span></div>
                        <div>Ending NAV: <span style={{ color: colors.text, fontFamily: "'JetBrains Mono', monospace" }}>£146,544.10</span></div>
                        <div>Change in NAV: <span style={{ color: colors.accent, fontFamily: "'JetBrains Mono', monospace" }}>+£44,775.21</span></div>
                        <div>Mark-to-Market: <span style={{ color: colors.text, fontFamily: "'JetBrains Mono', monospace" }}>£43,182.98</span></div>
                        <div>Dividends: <span style={{ color: colors.text, fontFamily: "'JetBrains Mono', monospace" }}>£2,795.08</span></div>
                      </div>
                    </div>
                    <div>
                      <div style={{ color: colors.textMuted, fontSize: 11, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.06em" }}>Risk Metrics</div>
                      <div style={{ color: colors.textSecondary, lineHeight: 1.8 }}>
                        <div>Correlation (vs SPX): <span style={{ color: colors.text, fontFamily: "'JetBrains Mono', monospace" }}>0.19</span></div>
                        <div>Beta (vs SPX): <span style={{ color: colors.text, fontFamily: "'JetBrains Mono', monospace" }}>0.35</span></div>
                        <div>Alpha (vs SPX): <span style={{ color: colors.text, fontFamily: "'JetBrains Mono', monospace" }}>0.45</span></div>
                        <div>Peak-to-Valley: <span style={{ color: colors.text, fontFamily: "'JetBrains Mono', monospace" }}>08/05/25 – 09/01/25</span></div>
                        <div>Recovery: <span style={{ color: colors.text, fontFamily: "'JetBrains Mono', monospace" }}>14 Days</span></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer style={{
          borderTop: `1px solid ${colors.border}`,
          padding: "24px 0 40px",
          display: "flex", justifyContent: "space-between",
          fontSize: 11, color: colors.textMuted,
        }}>
          <span>Data as of February 20, 2026 · Performance measured TWR in GBP</span>
          <span>Past performance is not indicative of future results</span>
        </footer>
      </div>
    </div>
  );
}

/* ─────────────── PLACEHOLDER PAGE ─────────────── */
function ComingSoonPage({ title, onBack }) {
  return (
    <div style={{
      minHeight: "100vh", background: colors.bg, color: colors.text,
      fontFamily: "'Outfit', sans-serif",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
    }}>
      <button onClick={onBack} style={{
        position: "absolute", top: 28, left: 40,
        background: "none", border: `1px solid ${colors.border}`, borderRadius: 8,
        color: colors.textSecondary, cursor: "pointer", padding: "8px 16px",
        fontFamily: "'Outfit', sans-serif", fontSize: 13,
      }}>← Back</button>
      <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 36, fontWeight: 500, marginBottom: 12 }}>{title}</h1>
      <p style={{ color: colors.textMuted, fontSize: 14 }}>Coming soon — check back for updates.</p>
    </div>
  );
}

/* ─────────────── APP ROOT ─────────────── */
export default function App() {
  const [page, setPage] = useState("landing");

  return (
    <>
      <style>{fonts}</style>
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: ${colors.bg}; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${colors.bg}; }
        ::-webkit-scrollbar-thumb { background: ${colors.border}; border-radius: 3px; }
      `}</style>
      {page === "landing" && <LandingPage onNavigate={setPage} />}
      {page === "momentum" && <MomentumPage onBack={() => setPage("landing")} />}
      {page === "stockpitches" && <ComingSoonPage title="Fundamental Pitches" onBack={() => setPage("landing")} />}
      {page === "earnings" && <ComingSoonPage title="Earnings Calendar" onBack={() => setPage("landing")} />}
      {page === "volatility" && <ComingSoonPage title="Volatility Screener" onBack={() => setPage("landing")} />}
    </>
  );
}
