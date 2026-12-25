import { useState, useCallback, useMemo, useEffect } from "react";
import { DATA } from "../data";
import {
  Briefcase,
  Calendar,
  Clock,
  CheckCircle2,
  Cpu,
} from "lucide-react";

// Chronological order: starting year first (2023 -> 2025 -> 2026)
const EXPS = [...DATA.experience].reverse();

// Road scene logical coordinate space (1:1 aspect ratio locked via CSS)
const VB_W = 1100;
const VB_H = 440;

// Exact spline anchor points for the winding perspective S-curve road
// Pin feet sit directly on waypoints [2], [5], [8] (0px drift at any viewport width)
const ROAD_POINTS = [
  { x: -10, y: 418 },
  { x: 110, y: 404 },
  { x: 255, y: 374 }, // Pin 2: 2026 – Now (foreground left)
  { x: 465, y: 326 },
  { x: 645, y: 274 },
  { x: 545, y: 224 }, // Pin 1: 2025 – 2026 (middle curve)
  { x: 485, y: 174 },
  { x: 685, y: 138 },
  { x: 835, y: 114 }, // Pin 0: 2023 – 2025 (top-right)
  { x: 985, y: 88 },
  { x: 1090, y: 68 },
];

// Each desktop popover sits right next to its clicked pin (24–46px gap) at a uniform
// h-[22rem] (352px) height inside the padded wrapper (road 472px + pb 11rem = 648px),
// keeping all 3 pins and captions unobstructed and clear of the Projects section below.
const PIN_CONFIG = [
  {
    pointIdx: 8,
    scale: 0.78,
    labelSide: "left",
    popoverPos: "min-[1150px]:right-[2%] min-[1150px]:top-[10.5rem] min-[1150px]:left-auto min-[1150px]:bottom-auto",
    arrowStyle: { left: "41%" },
    arrowDir: "dir-up",
  },
  {
    pointIdx: 5,
    scale: 0.94,
    labelSide: "left",
    popoverPos: "min-[1150px]:left-[56%] min-[1150px]:top-[10.5rem] min-[1150px]:right-auto min-[1150px]:bottom-auto",
    arrowStyle: { top: "16%" },
    arrowDir: "dir-left",
  },
  {
    pointIdx: 2,
    scale: 1.1,
    labelSide: "left",
    popoverPos: "min-[1150px]:left-[30%] min-[1150px]:top-[18rem] min-[1150px]:right-auto min-[1150px]:bottom-auto",
    arrowStyle: { top: "32%" },
    arrowDir: "dir-left",
  },
];

// Sample a smooth Catmull-Rom spline and extrude a perspective-tapered road polygon
function buildTaperedRoadPath(pts, samplesPerSeg = 14) {
  const getPt = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const spine = [];

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = getPt(i - 1);
    const p1 = getPt(i);
    const p2 = getPt(i + 1);
    const p3 = getPt(i + 2);
    const steps = i === pts.length - 2 ? samplesPerSeg + 1 : samplesPerSeg;
    for (let s = 0; s < steps; s++) {
      const t = s / samplesPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 *
        (2 * p1.x +
          (-p0.x + p2.x) * t +
          (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
          (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
      const y =
        0.5 *
        (2 * p1.y +
          (-p0.y + p2.y) * t +
          (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
          (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
      spine.push({ x, y });
    }
  }

  const upper = [];
  const lower = [];
  const total = spine.length - 1;

  for (let i = 0; i < spine.length; i++) {
    const prev = spine[Math.max(0, i - 1)];
    const next = spine[Math.min(total, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const u = i / total;
    const halfW = 22 * Math.pow(1 - u, 1.35) + 2;
    upper.push(`${(spine[i].x + nx * halfW).toFixed(1)} ${(spine[i].y + ny * halfW).toFixed(1)}`);
    lower.push(`${(spine[i].x - nx * halfW).toFixed(1)} ${(spine[i].y - ny * halfW).toFixed(1)}`);
  }

  const forward = upper.map((p, i) => `${i === 0 ? "M" : "L"} ${p}`).join(" ");
  const backward = lower
    .reverse()
    .map((p) => `L ${p}`)
    .join(" ");
  return `${forward} ${backward} Z`;
}

function getYearRange(period) {
  const parts = period.split(/[–-]/).map((s) => s.trim());
  const startMatch = parts[0]?.match(/20\d{2}/);
  const startYear = startMatch ? startMatch[0] : parts[0];
  const endRaw = parts[1] || "";
  const endMatch = endRaw.match(/20\d{2}/);
  const endYear = endMatch
    ? endMatch[0]
    : /present/i.test(endRaw)
      ? "Now"
      : endRaw;
  return { startYear, endYear };
}

function formatHighlight(text) {
  const patterns = [
    /(\d+[\w%+]+(?:\s?ms|\s?%|\s?x)?)/g,
    /(React\.js|Vue\.js|Angular|Node\.js|NestJS|FastAPI|TypeScript|PostgreSQL|MySQL|Redis|Docker|AWS|WebSocket|RBAC|CI\/CD|WebdriverIO|Appium|Python|Express\.js|Microservices|Multi-Tenant Architecture|Multi-Tenant|TypeORM|SQLAlchemy|Socket\.IO|Keycloak|Nuxt 3|Vue 3)/g,
  ];
  let parts = [{ t: text, hi: false }];
  for (const pat of patterns) {
    parts = parts.flatMap((p) => {
      if (p.hi) return [p];
      const segs = [];
      let last = 0;
      let m;
      const re = new RegExp(pat.source, pat.flags);
      while ((m = re.exec(p.t)) !== null) {
        if (m.index > last) segs.push({ t: p.t.slice(last, m.index), hi: false });
        segs.push({ t: m[0], hi: true });
        last = m.index + m[0].length;
      }
      if (last < p.t.length) segs.push({ t: p.t.slice(last), hi: false });
      return segs.length ? segs : [p];
    });
  }
  return parts.map((p, i) =>
    p.hi ? (
      <mark
        key={i}
        className="text-[var(--accent)] font-semibold font-[var(--mono)] text-[0.76rem] bg-[#7c6eff]/[0.12] py-[0.04rem] px-1.5 rounded whitespace-nowrap border border-[#7c6eff]/20"
      >
        {p.t}
      </mark>
    ) : (
      <span key={i}>{p.t}</span>
    )
  );
}

// Smooth organic teardrop pin; bulb foot bottom sits precisely at y = 170
function TeardropPinSvg({ startYear, endYear, gradId, isActive }) {
  return (
    <svg className="block w-full h-full overflow-visible" viewBox="0 0 116 170" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--pin-c1)" />
          <stop offset="100%" stopColor="var(--pin-c2)" />
        </linearGradient>
      </defs>

      <ellipse
        cx="72"
        cy="165"
        rx={isActive ? 26 : 20}
        ry={isActive ? 6.5 : 5}
        fill="var(--pin-shadow)"
        transform="rotate(-12 72 165)"
      />

      <path
        d="M58 8
           C88 8 110 31 110 60
           C110 86 92 104 74 114
           C65 119 62 125 62 135
           L62 152
           C67 155 68 163 63 167
           C59 170 57 170 53 167
           C48 163 49 155 54 152
           L54 135
           C54 125 51 119 42 114
           C24 104 6 86 6 60
           C6 31 28 8 58 8 Z"
        fill={`url(#${gradId})`}
      />

      <path
        d="M26 42 C32 24 46 16 62 16"
        fill="none"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      <text
        x="58"
        y="53"
        textAnchor="middle"
        className="font-[var(--font-heading)] text-[21px] font-extrabold fill-white tracking-[-0.02em]"
      >
        {startYear}
      </text>
      <text
        x="58"
        y="74"
        textAnchor="middle"
        className="font-[var(--mono)] text-[13.5px] font-bold fill-white/90"
      >
        – {endYear}
      </text>
    </svg>
  );
}

export default function ExperienceSection({ sectionRef }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const roadPathD = useMemo(() => buildTaperedRoadPath(ROAD_POINTS), []);

  const activeExp = activeIdx !== null ? EXPS[activeIdx] : null;
  const activeRange = activeExp ? getYearRange(activeExp.period) : null;
  const activeCfg =
    activeIdx !== null
      ? PIN_CONFIG[activeIdx] ?? PIN_CONFIG[PIN_CONFIG.length - 1]
      : null;

  useEffect(() => {
    if (activeIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setActiveIdx(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((prev) =>
        prev === null ? 0 : (prev - 1 + EXPS.length) % EXPS.length
      );
    } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((prev) =>
        prev === null ? 0 : (prev + 1) % EXPS.length
      );
    }
  }, []);

  return (
    <section
      id="experience"
      className="section-reveal relative max-w-[1280px] mx-auto py-16 px-4 sm:py-[6.5rem] sm:px-8"
      ref={sectionRef}
      onKeyDown={handleKeyDown}
    >
      <h2 className="flex items-center gap-3.5 text-[1.85rem] md:text-[2.3rem] tracking-[-0.02em] font-[var(--font-heading)] font-bold mb-6">
        <Briefcase className="text-[var(--accent)] w-8 h-8 shrink-0 drop-shadow-[0_0_6px_var(--accent-glow)]" />
        Work Experience
      </h2>

      <div className="relative max-w-[1180px] mx-auto min-[1150px]:pb-[11rem]">
        <div
          className="road-scene relative w-full aspect-[1100/440] mt-6 min-[861px]:mt-0 overflow-visible z-[1]"
          role="tablist"
          aria-label="Work experience timeline"
        >
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-0"
            viewBox={`0 0 ${VB_W} ${VB_H}`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="roadFadeGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--road-fill-near)" />
                <stop offset="60%" stopColor="var(--road-fill-mid)" />
                <stop offset="100%" stopColor="var(--road-fill-far)" />
              </linearGradient>
            </defs>
            <path d={roadPathD} fill="url(#roadFadeGrad)" />
          </svg>

          {/* All 3 Teardrop Pins stay fully visible & clickable at all times */}
          {EXPS.map((exp, idx) => {
            const cfg = PIN_CONFIG[idx] || PIN_CONFIG[PIN_CONFIG.length - 1];
            const pt = ROAD_POINTS[cfg.pointIdx];
            const range = getYearRange(exp.period);
            const isActive = idx === activeIdx;

            return (
              <button
                key={exp.company + exp.period}
                type="button"
                role="tab"
                id={`road-tab-${idx}`}
                aria-selected={isActive}
                aria-controls={`road-popover-${idx}`}
                className={`road-tone-${idx % 3} absolute origin-bottom inline-flex items-start bg-transparent border-0 p-0 cursor-pointer outline-none transition-all duration-300 ${isActive
                  ? "opacity-100 z-[4] [transform:translate(-50%,-8px)_scale(calc(var(--pin-scale,1)*1.06))] drop-shadow-[0_12px_24px_var(--pin-glow)]"
                  : "opacity-75 hover:opacity-95 focus-visible:opacity-95 z-[2] [transform:translate(-50%,0)_scale(var(--pin-scale,1))]"
                  }`}
                style={{
                  left: `${(pt.x / VB_W) * 100}%`,
                  bottom: `${((VB_H - pt.y) / VB_H) * 100}%`,
                  "--pin-scale": cfg.scale,
                }}
                onClick={() => setActiveIdx((curr) => (curr === idx ? null : idx))}
              >
                <span className="block shrink-0 w-[58px] h-[85px] min-[521px]:w-[68px] min-[521px]:h-[100px] min-[769px]:w-[84px] min-[769px]:h-[123px] min-[981px]:w-[104px] min-[981px]:h-[152px]">
                  <TeardropPinSvg
                    startYear={range.startYear}
                    endYear={range.endYear}
                    gradId={`roadPinGrad-${idx}`}
                    isActive={isActive}
                  />
                </span>

                <span
                  className={`hidden min-[521px]:flex flex-col gap-0.5 pointer-events-none absolute top-2.5 min-[769px]:top-[26px] w-[112px] min-[769px]:w-[145px] min-[981px]:w-[196px] ${cfg.labelSide === "left"
                    ? "right-[calc(100%+14px)] text-right items-end"
                    : "left-[calc(100%+14px)] text-left items-start"
                    } ${isActive ? "opacity-0" : "opacity-100"}`}
                >
                  <span className="font-[var(--font-heading)] text-[0.72rem] min-[769px]:text-[0.95rem] font-extrabold text-[var(--pin-accent)] leading-[1.25]">
                    {exp.company}
                  </span>
                  <span
                    className={`hidden min-[769px]:block text-[0.78rem] font-medium leading-[1.38] ${isActive ? "text-[var(--text)]" : "text-[var(--text-2)]"
                      }`}
                  >
                    {exp.role}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Inline Floating Popover: fixed rem height, sits in open corners on desktop, flows below on mobile */}
        {activeExp && activeCfg && (
          <article
            key={activeIdx}
            id={`road-popover-${activeIdx}`}
            role="tabpanel"
            aria-labelledby={`road-tab-${activeIdx}`}
            className={`road-popover-anim road-tone-${activeIdx % 3} relative mt-3.5 w-full h-[30rem] min-[1150px]:mt-0 min-[1150px]:absolute min-[1150px]:w-[min(410px,37.5%)] min-[1150px]:h-[22rem] ${activeCfg.popoverPos} flex flex-col bg-[var(--card)] border-[1.5px] border-[var(--pin-c1)] rounded-2xl overflow-visible z-[8] shadow-[0_20px_50px_rgba(0,0,0,0.42),0_0_24px_var(--pin-glow)] light:shadow-[0_18px_42px_rgba(30,41,59,0.16),0_0_20px_var(--pin-glow)] backdrop-blur-md`}
            style={{ animation: "roadPopoverIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) both" }}
          >
            <span
              className={`road-popover-arrow hidden min-[1150px]:block ${activeCfg.arrowDir}`}
              style={activeCfg.arrowStyle}
              aria-hidden="true"
            />

            <div className="flex items-center justify-between gap-2 py-2.5 px-4 rounded-t-[14.5px] bg-gradient-to-br from-[var(--pin-c1)] to-[var(--pin-c2)] text-white shrink-0">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span className="font-[var(--mono)] text-[0.72rem] font-bold">
                  {activeExp.company}
                </span>
                <span className="font-[var(--mono)] text-[0.62rem] font-bold py-[0.08rem] px-2 rounded-full bg-white/20">
                  {activeRange.startYear} – {activeRange.endYear}
                </span>
              </div>
            </div>

            <div className="p-3.5 px-4 flex flex-col gap-2.5 overflow-y-auto flex-1 min-h-0">
              <div className="flex flex-col gap-1">
                <h3 className="text-[0.96rem] font-bold text-[var(--text)] leading-[1.25] m-0 font-[var(--font-heading)]">
                  {activeExp.role}
                </h3>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="inline-flex items-center gap-1 font-[var(--mono)] text-[0.65rem] text-[var(--text-2)]">
                    <Calendar size={11} /> {activeExp.period}
                  </span>
                  {activeExp.duration && (
                    <span className="inline-flex items-center gap-1 font-[var(--mono)] text-[0.65rem] text-[var(--text-2)]">
                      <Clock size={11} /> {activeExp.duration}
                    </span>
                  )}
                </div>
              </div>

              <ul className="list-none flex flex-col gap-1.5">
                {activeExp.highlights.map((h, hIdx) => (
                  <li
                    key={hIdx}
                    className="flex items-start gap-1.5 text-[0.74rem] text-[var(--text-2)] leading-[1.44]"
                  >
                    <CheckCircle2 size={12} className="text-[var(--pin-accent)] shrink-0 mt-0.5" />
                    <span>{formatHighlight(h)}</span>
                  </li>
                ))}
              </ul>

              {activeExp.stack && (
                <div className="pt-2 border-t border-dashed border-[var(--border)]">
                  <div className="flex flex-wrap gap-1.5">
                    {activeExp.stack.map((item) => (
                      <span
                        key={item}
                        className="font-[var(--mono)] text-[0.7rem] py-[0.22rem] px-2.5 rounded bg-[#7c6eff]/10 border border-[#7c6eff]/20 text-[var(--accent)] transition-all duration-200 hover:bg-[#7c6eff]/[0.22] hover:border-[var(--accent)] hover:-translate-y-0.5"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
