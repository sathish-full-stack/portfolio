import { useState, useEffect, useRef } from "react";
import { DATA } from "../data";
import {
  Briefcase,
  Calendar,
  Clock,
  CheckCircle2,
  Cpu,
} from "lucide-react";

// Experience data in decreasing chronological order (newest to oldest: 2026 -> 2025 -> 2023)
const EXPS = [...DATA.experience];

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
      <mark key={i} className="exp-metric-highlight">
        {p.t}
      </mark>
    ) : (
      <span key={i}>{p.t}</span>
    )
  );
}

export default function ExperienceSection({ sectionRef }) {
  const [trackProgress, setTrackProgress] = useState(0);
  const [revealedRows, setRevealedRows] = useState(() => new Set([0]));
  const timelineRef = useRef(null);

  // Scroll observer: reveals cards when scrolling down,
  // and hides them in reverse (last in, first out) when scrolling back up
  useEffect(() => {
    const rows = document.querySelectorAll(".yr-milestone-row");
    if (!rows.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.getAttribute("data-idx"));
          if (isNaN(idx)) return;

          if (entry.isIntersecting) {
            // Revealed as user scrolls down into view
            setRevealedRows((prev) => {
              if (prev.has(idx)) return prev;
              const next = new Set(prev);
              next.add(idx);
              return next;
            });
          } else if (idx > 0 && entry.boundingClientRect.top > 0) {
            // Scrolling back up: element exited below viewport, disappear in reverse
            setRevealedRows((prev) => {
              if (!prev.has(idx)) return prev;
              const next = new Set(prev);
              next.delete(idx);
              return next;
            });
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    rows.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  }, []);

  // Central glowing timeline rail progress calculation (throttled with rAF to eliminate mobile scroll shaking)
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!timelineRef.current) {
            ticking = false;
            return;
          }
          const rect = timelineRef.current.getBoundingClientRect();
          const windowH = window.innerHeight;
          const totalH = rect.height;
          if (totalH > 0) {
            const currentScroll = windowH * 0.55 - rect.top;
            const p = Math.max(0, Math.min(1, currentScroll / totalH));
            setTrackProgress((prev) => (Math.abs(prev - p) > 0.005 ? p : prev));
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section id="experience" className="section yr-timeline-section" ref={sectionRef}>
      {/* Clean Title Only */}
      <h2 className="section-title">
        <Briefcase /> Work Experience
      </h2>

      {/* Central Interactive Timeline (Decreasing Order: 2026 -> 2025 -> 2023) */}
      <div className="yr-timeline-track-stage" ref={timelineRef}>
        {/* Central Vertical Glowing Rail */}
        <div className="yr-central-rail">
          <div className="yr-rail-bg" />
          <div
            className="yr-rail-glow-fill"
            style={{ height: `${Math.min(100, Math.max(0, trackProgress * 100))}%` }}
          />
        </div>

        {/* Timeline Milestones in Decreasing Order */}
        <div className="yr-milestones-container">
          {EXPS.map((exp, idx) => {
            const isLeft = idx % 2 === 0;
            const isRevealed = revealedRows.has(idx);
            const isPassed = (idx + 1) / EXPS.length <= trackProgress + 0.15;

            return (
              <div
                key={exp.company + exp.period}
                id={`milestone-item-${idx}`}
                data-idx={idx}
                className={`yr-milestone-row ${isLeft ? "row-left" : "row-right"} ${
                  isRevealed ? "row-loaded" : "row-pending"
                } ${isPassed ? "milestone-illuminated" : ""}`}
              >
                {/* Milestone Node on Central Rail */}
                <div className="yr-node-anchor">
                  <div className="yr-node-disc">
                    <span className="yr-node-pulse-ring" />
                    <span className="yr-node-core" />
                  </div>
                </div>

                {/* Big Year Stamp */}
                <div className="yr-year-stamp-col">
                  <div className="yr-stamp-card">
                    <span className="yr-stamp-date">{exp.period}</span>
                    <span className="yr-stamp-company">{exp.company}</span>
                    {exp.duration && (
                      <span className="yr-stamp-duration">
                        <Clock size={12} /> {exp.duration}
                      </span>
                    )}
                  </div>
                </div>

                {/* Main Milestone Experience Card - revealed smoothly on scroll */}
                <article className="yr-experience-card">
                  <header className="yr-card-header">
                    <div className="yr-company-badge">
                      <span className="status-dot" />
                      <span className="yr-company-name">{exp.company}</span>
                      <span className="yr-type-tag">{exp.type}</span>
                    </div>

                    <h3 className="yr-role-name">{exp.role}</h3>

                    <div className="yr-mobile-meta">
                      <span className="yr-meta-chip">
                        <Calendar size={13} /> {exp.period}
                      </span>
                      {exp.duration && (
                        <span className="yr-meta-chip">
                          <Clock size={13} /> {exp.duration}
                        </span>
                      )}
                    </div>
                  </header>

                  <div className="yr-card-body">
                    <div className="yr-highlights-heading">
                      <CheckCircle2 size={14} /> Key Deliverables & Engineering Impact:
                    </div>
                    <ul className="yr-highlights-list">
                      {exp.highlights.map((h, hIdx) => (
                        <li key={hIdx} className="yr-highlight-item">
                          <CheckCircle2 size={14} className="yr-check-icon" />
                          <span>{formatHighlight(h)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {exp.stack && (
                    <footer className="yr-card-footer">
                      <span className="yr-stack-title">
                        <Cpu size={13} /> Tech Stack:
                      </span>
                      <div className="yr-chips-group">
                        {exp.stack.map((item) => (
                          <span key={item} className="exp-tech-chip">
                            {item}
                          </span>
                        ))}
                      </div>
                    </footer>
                  )}
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
