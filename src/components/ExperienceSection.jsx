import { useState, useCallback, useMemo, useEffect } from "react";
import { DATA } from "../data";
import SectionHeading from "./SectionHeading";
import {
  Briefcase,
  Calendar,
  Clock,
  CheckCircle2,
} from "lucide-react";

// Chronological order: starting year first -> current/newest last
const EXPS = [...DATA.experience].reverse();

// Road scene logical width (height adapts dynamically to entry count)
const VB_W = 1100;

// Dynamically generate winding perspective road waypoints, pin placements,
// and desktop popover coordinates for any number of experience entries.
function buildRoadLayout(count) {
  if (count <= 0) {
    return { vbH: 320, wrapperPb: "", roadPoints: [], pins: [] };
  }

  // Single experience: gentle scenic sweep with centered foreground pin
  if (count === 1) {
    const roadPoints = [
      { x: -10, y: 295 },
      { x: 220, y: 268 },
      { x: 550, y: 242 },
      { x: 860, y: 184 },
      { x: 1110, y: 120 },
    ];
    return {
      vbH: 320,
      wrapperPb: "min-[71.875rem]:pb-16",
      roadPoints,
      pins: [
        {
          pointIdx: 2,
          scale: 1.08,
          labelSide: "left",
          arrowDir: "dir-left",
          arrowStyle: { top: "30%" },
          popVars: { "--pop-left": "57%", "--pop-top": "1.25rem" },
        },
      ],
    };
  }

  // Two experiences: clean sweeping diagonal S-curve
  if (count === 2) {
    const roadPoints = [
      { x: -10, y: 368 },
      { x: 130, y: 348 },
      { x: 280, y: 318 }, // k=0 (newest / foreground left)
      { x: 550, y: 256 },
      { x: 790, y: 174 }, // k=1 (oldest / top-right)
      { x: 960, y: 126 },
      { x: 1105, y: 92 },
    ];
    return {
      vbH: 390,
      wrapperPb: "min-[71.875rem]:pb-24",
      roadPoints,
      pins: [
        // idx 0 = oldest
        {
          pointIdx: 4,
          scale: 0.84,
          labelSide: "left",
          arrowDir: "dir-right",
          arrowStyle: { top: "24%" },
          popVars: { "--pop-right": "33%", "--pop-top": "1.75rem" },
        },
        // idx 1 = newest
        {
          pointIdx: 2,
          scale: 1.06,
          labelSide: "right",
          arrowDir: "dir-left",
          arrowStyle: { top: "38%" },
          popVars: { "--pop-left": "32%", "--pop-top": "6.5rem" },
        },
      ],
    };
  }

  // Three experiences: exact original classic S-curve composition
  if (count === 3) {
    const roadPoints = [
      { x: -10, y: 418 },
      { x: 110, y: 404 },
      { x: 255, y: 374 }, // Pin 2: newest (foreground left)
      { x: 465, y: 326 },
      { x: 645, y: 274 },
      { x: 545, y: 224 }, // Pin 1: middle curve
      { x: 485, y: 174 },
      { x: 685, y: 138 },
      { x: 835, y: 114 }, // Pin 0: oldest (top-right)
      { x: 985, y: 88 },
      { x: 1090, y: 68 },
    ];
    return {
      vbH: 440,
      wrapperPb: "min-[71.875rem]:pb-[11rem]",
      roadPoints,
      pins: [
        {
          pointIdx: 8,
          scale: 0.78,
          labelSide: "left",
          arrowDir: "dir-up",
          arrowStyle: { left: "41%" },
          popVars: { "--pop-right": "2%", "--pop-top": "10.5rem" },
        },
        {
          pointIdx: 5,
          scale: 0.94,
          labelSide: "left",
          arrowDir: "dir-left",
          arrowStyle: { top: "16%" },
          popVars: { "--pop-left": "56%", "--pop-top": "10.5rem" },
        },
        {
          pointIdx: 2,
          scale: 1.1,
          labelSide: "left",
          arrowDir: "dir-left",
          arrowStyle: { top: "32%" },
          popVars: { "--pop-left": "30%", "--pop-top": "18rem" },
        },
      ],
    };
  }

  // Four or more experiences: dynamic winding perspective serpentine S-curve
  // Road climbs from foreground bottom-left (k=0, newest) to horizon (k=count-1, oldest)
  const yStepBase = Math.max(96, 126 - Math.max(0, count - 4) * 4);
  const yBottomPad = 62;
  const yTopPad = 128; // Keeps the smallest/topmost pin completely unclipped
  const vbH = Math.round(yTopPad + (count - 1) * yStepBase + yBottomPad);
  const yStart = vbH - yBottomPad;
  const ySpan = yStart - yTopPad;

  const anchors = [];
  for (let k = 0; k < count; k++) {
    const t = k / (count - 1); // 0 = foreground/newest, 1 = horizon/oldest
    // Slight perspective foreshortening so lower switchbacks feel taller
    const y = yStart - ySpan * Math.pow(t, 0.9);
    const isLeft = k % 2 === 0;
    // Perspective convergence: foreground pins sit wider apart, horizon narrows smoothly
    const edgeInset = 225 + t * 85;
    const x = isLeft ? edgeInset : VB_W - edgeInset;
    const scale = Number((1.06 - t * 0.32).toFixed(2)); // 1.06 front -> 0.74 far
    anchors.push({ x, y, scale, isLeft, t });
  }

  const roadPoints = [];
  const pinPointIndices = new Array(count);

  // Entry segment sweeping in from off-screen bottom-left
  roadPoints.push({ x: -16, y: Math.min(vbH + 4, anchors[0].y + 42) });
  roadPoints.push({ x: anchors[0].x * 0.48, y: anchors[0].y + 22 });

  for (let k = 0; k < count; k++) {
    pinPointIndices[k] = roadPoints.length;
    roadPoints.push({ x: anchors[k].x, y: anchors[k].y });

    if (k < count - 1) {
      const a = anchors[k];
      const b = anchors[k + 1];
      const midY = (a.y + b.y) / 2;
      const midX = (a.x + b.x) / 2;

      // For pins after the first, push a smooth outer hairpin apex beyond the pin
      // so the road rounds each curve naturally without sharp cusps.
      if (k > 0) {
        const apexDir = a.isLeft ? -1 : 1;
        const apexX = Math.max(48, Math.min(VB_W - 48, a.x + apexDir * 88));
        const apexY = a.y + (b.y - a.y) * 0.42;
        roadPoints.push({ x: apexX, y: apexY });
      }

      roadPoints.push({ x: midX, y: midY + (k === 0 ? 12 : -4) });
    }
  }

  // Exit segment continuing smoothly past the topmost pin toward the horizon
  const last = anchors[count - 1];
  const exitDir = last.isLeft ? -1 : 1;
  roadPoints.push({
    x: last.x + exitDir * 175,
    y: Math.max(38, last.y - 34),
  });
  roadPoints.push({
    x: last.x + exitDir * 330,
    y: Math.max(16, last.y - 62),
  });

  // Map anchors back into EXPS chronological order (idx 0 = oldest, count-1 = newest)
  const pins = new Array(count);
  for (let k = 0; k < count; k++) {
    const expIdx = count - 1 - k;
    const a = anchors[k];
    const pointIdx = pinPointIndices[k];
    const pinXPct = (a.x / VB_W) * 100;
    const pinYPct = (a.y / vbH) * 100;

    // Captions and popovers open into the center lane away from the road edges
    const labelSide = a.isLeft ? "right" : "left";
    const arrowDir = a.isLeft ? "dir-left" : "dir-right";
    const pinClearancePct = 5.4 * a.scale + 1.6;
    const popVars = a.isLeft
      ? { "--pop-left": `${(pinXPct + pinClearancePct).toFixed(1)}%` }
      : { "--pop-right": `${(100 - pinXPct + pinClearancePct).toFixed(1)}%` };

    // Clamp popover vertically within the road wrapper so it stays clear of adjacent sections
    const topTargetPct = Math.max(0, Math.min(100, pinYPct - 12));
    popVars["--pop-top"] = `clamp(0.5rem, calc(${topTargetPct.toFixed(1)}% - 7rem), calc(100% - 22.5rem))`;

    // Position the directional pointer to match the pin head height
    const arrowTopPct = a.t < 0.25 ? 56 : a.t > 0.72 ? 20 : 38;

    pins[expIdx] = {
      pointIdx,
      scale: a.scale,
      labelSide,
      arrowDir,
      arrowStyle: { top: `${arrowTopPct}%` },
      popVars,
    };
  }

  return { vbH, wrapperPb: "min-[71.875rem]:pb-8", roadPoints, pins };
}

// Sample a smooth Catmull-Rom spline and extrude perspective-tapered neon highway geometry
function buildRoadGeometry(pts, samplesPerSeg = 16) {
  if (!pts || pts.length < 2) {
    return {
      roadPathD: "",
      glowPathD: "",
      centerPathD: "",
      topRailPathD: "",
      botRailPathD: "",
    };
  }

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
  const glowUpper = [];
  const glowLower = [];
  const center = [];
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
    const halfW = 24 * Math.pow(1 - u, 1.1) + 5;
    const glowHalfW = halfW + 10 * (1 - u * 0.45);

    center.push(`${spine[i].x.toFixed(1)} ${spine[i].y.toFixed(1)}`);
    upper.push(`${(spine[i].x + nx * halfW).toFixed(1)} ${(spine[i].y + ny * halfW).toFixed(1)}`);
    lower.push(`${(spine[i].x - nx * halfW).toFixed(1)} ${(spine[i].y - ny * halfW).toFixed(1)}`);
    glowUpper.push(`${(spine[i].x + nx * glowHalfW).toFixed(1)} ${(spine[i].y + ny * glowHalfW).toFixed(1)}`);
    glowLower.push(`${(spine[i].x - nx * glowHalfW).toFixed(1)} ${(spine[i].y - ny * glowHalfW).toFixed(1)}`);
  }

  const toLinePath = (arr) => arr.map((p, i) => `${i === 0 ? "M" : "L"} ${p}`).join(" ");
  const toClosedPath = (top, bot) =>
    `${toLinePath(top)} ${[...bot].reverse().map((p) => `L ${p}`).join(" ")} Z`;

  return {
    roadPathD: toClosedPath(upper, lower),
    glowPathD: toClosedPath(glowUpper, glowLower),
    centerPathD: toLinePath(center),
    topRailPathD: toLinePath(upper),
    botRailPathD: toLinePath(lower),
  };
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
        className="font-[var(--font-heading)] text-[1.3125rem] font-extrabold fill-white tracking-[-0.02em]"
      >
        {startYear}
      </text>
      <text
        x="58"
        y="74"
        textAnchor="middle"
        className="font-[var(--mono)] text-[0.84375rem] font-bold fill-white/90"
      >
        – {endYear}
      </text>
    </svg>
  );
}

export default function ExperienceSection({ sectionRef }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const layout = useMemo(() => buildRoadLayout(EXPS.length), []);
  const roadGeo = useMemo(
    () => buildRoadGeometry(layout.roadPoints),
    [layout.roadPoints]
  );
  const gradX1 = EXPS.length >= 4 ? "50%" : "0%";
  const gradX2 = EXPS.length >= 4 ? "50%" : "100%";

  const safeActiveIdx =
    activeIdx !== null && activeIdx >= 0 && activeIdx < EXPS.length
      ? activeIdx
      : null;
  const activeExp = safeActiveIdx !== null ? EXPS[safeActiveIdx] : null;
  const activeRange = activeExp ? getYearRange(activeExp.period) : null;
  const activeCfg =
    safeActiveIdx !== null ? layout.pins[safeActiveIdx] ?? null : null;

  useEffect(() => {
    if (safeActiveIdx === null) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setActiveIdx(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [safeActiveIdx]);

  const handleKeyDown = useCallback((e) => {
    if (!EXPS.length) return;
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

  if (!EXPS.length) return null;

  return (
    <section
      id="experience"
      className="section-reveal relative max-w-[80rem] mx-auto py-10 px-4 sm:py-14 sm:px-8"
      ref={sectionRef}
      onKeyDown={handleKeyDown}
    >
      <SectionHeading
        icon={Briefcase}
        title="Work"
        accent="Experience"
        className="mb-6"
      />

      <div className={`relative max-w-[73.75rem] mx-auto ${layout.wrapperPb}`}>
        <div
          className="road-scene relative w-full mt-6 min-[53.8125rem]:mt-0 overflow-visible z-[1]"
          style={{ aspectRatio: `${VB_W} / ${layout.vbH}` }}
          role="tablist"
          aria-label="Work experience timeline"
        >
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-0"
            viewBox={`0 0 ${VB_W} ${layout.vbH}`}
            aria-hidden="true"
          >
            <defs>
              <filter id="roadNeonBlur" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
              <filter id="roadRailBlur" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="2.8" />
              </filter>

              <linearGradient id="roadGlowGrad" x1={gradX1} y1="100%" x2={gradX2} y2="0%">
                <stop offset="0%" stopColor="var(--road-glow-a)" />
                <stop offset="52%" stopColor="var(--road-glow-b)" />
                <stop offset="100%" stopColor="var(--road-glow-c)" />
              </linearGradient>

              <linearGradient id="roadAsphaltGrad" x1={gradX1} y1="100%" x2={gradX2} y2="0%">
                <stop offset="0%" stopColor="var(--road-asphalt-near)" />
                <stop offset="62%" stopColor="var(--road-asphalt-mid)" />
                <stop offset="100%" stopColor="var(--road-asphalt-far)" />
              </linearGradient>

              <linearGradient id="roadSheenGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--road-sheen-near)" />
                <stop offset="100%" stopColor="var(--road-sheen-far)" />
              </linearGradient>

              <linearGradient id="roadRailTopGrad" x1={gradX1} y1="100%" x2={gradX2} y2="0%">
                <stop offset="0%" stopColor="var(--road-rail-top-a)" />
                <stop offset="55%" stopColor="var(--road-rail-top-b)" />
                <stop offset="100%" stopColor="var(--road-rail-top-c)" />
              </linearGradient>

              <linearGradient id="roadRailBotGrad" x1={gradX1} y1="100%" x2={gradX2} y2="0%">
                <stop offset="0%" stopColor="var(--road-rail-bot-a)" />
                <stop offset="55%" stopColor="var(--road-rail-bot-b)" />
                <stop offset="100%" stopColor="var(--road-rail-bot-c)" />
              </linearGradient>

              <linearGradient id="roadDashGrad" x1={gradX1} y1="100%" x2={gradX2} y2="0%">
                <stop offset="0%" stopColor="var(--road-dash-a)" />
                <stop offset="55%" stopColor="var(--road-dash-b)" />
                <stop offset="100%" stopColor="var(--road-dash-c)" />
              </linearGradient>

              <linearGradient id="roadCoreFade" x1={gradX1} y1="100%" x2={gradX2} y2="0%">
                <stop offset="0%" stopColor="var(--road-rail-core)" stopOpacity="0.9" />
                <stop offset="70%" stopColor="var(--road-rail-core)" stopOpacity="0.5" />
                <stop offset="100%" stopColor="var(--road-rail-core)" stopOpacity="0.08" />
              </linearGradient>
            </defs>

            {/* Ambient neon underglow */}
            <path
              d={roadGeo.glowPathD}
              fill="url(#roadGlowGrad)"
              filter="url(#roadNeonBlur)"
              opacity="0.7"
            />

            {/* Dark perspective-tapered asphalt deck + subtle sheen */}
            <path d={roadGeo.roadPathD} fill="url(#roadAsphaltGrad)" />
            <path d={roadGeo.roadPathD} fill="url(#roadSheenGrad)" />

            {/* Outer glowing side guardrails */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path
                d={roadGeo.topRailPathD}
                stroke="url(#roadRailTopGrad)"
                strokeWidth="5"
                opacity="0.55"
                filter="url(#roadRailBlur)"
              />
              <path
                d={roadGeo.botRailPathD}
                stroke="url(#roadRailBotGrad)"
                strokeWidth="5"
                opacity="0.55"
                filter="url(#roadRailBlur)"
              />
              <path
                d={roadGeo.topRailPathD}
                stroke="url(#roadRailTopGrad)"
                strokeWidth="2.4"
              />
              <path
                d={roadGeo.botRailPathD}
                stroke="url(#roadRailBotGrad)"
                strokeWidth="2.4"
              />
              <path
                d={roadGeo.topRailPathD}
                stroke="url(#roadCoreFade)"
                strokeWidth="0.9"
              />
              <path
                d={roadGeo.botRailPathD}
                stroke="url(#roadCoreFade)"
                strokeWidth="0.9"
              />
            </g>

            {/* Animated flowing neon center dashes */}
            <path
              d={roadGeo.centerPathD}
              fill="none"
              stroke="url(#roadDashGrad)"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.88"
              className="neon-dash-flow"
            />

            {/* Waypoint glowing pads anchored directly beneath each pin foot */}
            {EXPS.map((exp, idx) => {
              const cfg = layout.pins[idx];
              if (!cfg) return null;
              const pt = layout.roadPoints[cfg.pointIdx];
              if (!pt) return null;
              const isActive = idx === safeActiveIdx;
              const rx = 18 * cfg.scale;
              const ry = 5.4 * cfg.scale;

              return (
                <g
                  key={`pad-${exp.company}-${exp.period}-${idx}`}
                  className={`road-tone-${idx % 3}`}
                >
                  {isActive && (
                    <ellipse
                      cx={pt.x}
                      cy={pt.y}
                      rx={rx * 1.15}
                      ry={ry * 1.25}
                      fill="none"
                      stroke="var(--pin-c1)"
                      strokeWidth="2"
                      className="neon-ring-pulse"
                    />
                  )}
                  <ellipse
                    cx={pt.x}
                    cy={pt.y}
                    rx={rx}
                    ry={ry}
                    fill={isActive ? "var(--pin-c1)" : "var(--road-rail-core)"}
                    fillOpacity={isActive ? 0.36 : 0.16}
                    stroke={isActive ? "var(--pin-c1)" : "url(#roadDashGrad)"}
                    strokeWidth={isActive ? 1.8 : 1.1}
                  />
                  <ellipse
                    cx={pt.x}
                    cy={pt.y}
                    rx={rx * 0.42}
                    ry={ry * 0.45}
                    fill="var(--road-rail-core)"
                    fillOpacity={isActive ? 0.92 : 0.55}
                  />
                </g>
              );
            })}
          </svg>

          {/* All Teardrop Pins stay fully visible & clickable at all times */}
          {EXPS.map((exp, idx) => {
            const cfg = layout.pins[idx];
            if (!cfg) return null;
            const pt = layout.roadPoints[cfg.pointIdx];
            if (!pt) return null;
            const range = getYearRange(exp.period);
            const isActive = idx === safeActiveIdx;

            return (
              <button
                key={`${exp.company}-${exp.period}-${idx}`}
                type="button"
                role="tab"
                id={`road-tab-${idx}`}
                aria-selected={isActive}
                aria-controls={`road-popover-${idx}`}
                className={`road-tone-${idx % 3} absolute origin-bottom inline-flex items-start bg-transparent border-0 p-0 cursor-pointer outline-none transition-all duration-300 ${isActive
                  ? "opacity-100 z-[4] [transform:translate(-50%,-0.5rem)_scale(calc(var(--pin-scale,1)*1.06))] drop-shadow-[0_0.75rem_1.5rem_var(--pin-glow)]"
                  : "opacity-75 hover:opacity-95 focus-visible:opacity-95 z-[2] [transform:translate(-50%,0)_scale(var(--pin-scale,1))]"
                  }`}
                style={{
                  left: `${(pt.x / VB_W) * 100}%`,
                  bottom: `${((layout.vbH - pt.y) / layout.vbH) * 100}%`,
                  "--pin-scale": cfg.scale,
                }}
                onClick={() => setActiveIdx((curr) => (curr === idx ? null : idx))}
              >
                <span className="block shrink-0 w-[3.625rem] h-[5.3125rem] min-[32.5625rem]:w-[4.25rem] min-[32.5625rem]:h-[6.25rem] min-[48.0625rem]:w-[5.25rem] min-[48.0625rem]:h-[7.6875rem] min-[61.3125rem]:w-[6.5rem] min-[61.3125rem]:h-[9.5rem]">
                  <TeardropPinSvg
                    startYear={range.startYear}
                    endYear={range.endYear}
                    gradId={`roadPinGrad-${idx}`}
                    isActive={isActive}
                  />
                </span>

                <span
                  className={`hidden min-[32.5625rem]:flex flex-col gap-0.5 pointer-events-none absolute top-2.5 min-[48.0625rem]:top-[1.625rem] w-[7rem] min-[48.0625rem]:w-[9.0625rem] min-[61.3125rem]:w-[12.25rem] ${cfg.labelSide === "left"
                    ? "right-[calc(100%+0.875rem)] text-right items-end"
                    : "left-[calc(100%+0.875rem)] text-left items-start"
                    } ${isActive ? "opacity-0" : "opacity-100"}`}
                >
                  <span className="font-[var(--font-heading)] text-[0.72rem] min-[48.0625rem]:text-[0.95rem] font-extrabold text-[var(--pin-accent)] leading-[1.25]">
                    {exp.company}
                  </span>
                  <span
                    className={`hidden min-[48.0625rem]:block text-[0.78rem] font-medium leading-[1.38] ${isActive ? "text-[var(--text)]" : "text-[var(--text-2)]"
                      }`}
                  >
                    {exp.role}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Inline Floating Popover: fixed rem height, positioned dynamically beside active pin on desktop, flows below on mobile */}
        {activeExp && activeCfg && (
          <article
            key={safeActiveIdx}
            id={`road-popover-${safeActiveIdx}`}
            role="tabpanel"
            aria-labelledby={`road-tab-${safeActiveIdx}`}
            className={`road-popover-anim road-popover-pos road-tone-${safeActiveIdx % 3} relative mt-3.5 w-full h-[30rem] min-[71.875rem]:mt-0 min-[71.875rem]:absolute min-[71.875rem]:w-[min(25.625rem,37.5%)] min-[71.875rem]:h-[22rem] flex flex-col bg-[var(--card)] border-[0.09375rem] border-[var(--pin-c1)] rounded-2xl overflow-visible z-[8] shadow-[0_1.25rem_3.125rem_rgba(0,0,0,0.42),0_0_1.5rem_var(--pin-glow)] light:shadow-[0_1.125rem_2.625rem_rgba(30,41,59,0.16),0_0_1.25rem_var(--pin-glow)] backdrop-blur-md`}
            style={{
              ...activeCfg.popVars,
              animation: "roadPopoverIn 0.26s cubic-bezier(0.22, 1, 0.36, 1) both",
            }}
          >
            <span
              className={`road-popover-arrow hidden min-[71.875rem]:block ${activeCfg.arrowDir}`}
              style={activeCfg.arrowStyle}
              aria-hidden="true"
            />

            <div className="flex items-center justify-between gap-2 py-2.5 px-4 rounded-t-[0.90625rem] bg-gradient-to-br from-[var(--pin-c1)] to-[var(--pin-c2)] text-white shrink-0">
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
