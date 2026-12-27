import { useRef, useEffect } from "react";
import HeroSection from "../HeroSection";
import SkillsSection from "../SkillsSection";
import ExperienceSection from "../ExperienceSection";
import ProjectsSection from "../ProjectsSection";
import ExpertiseSection from "../ExpertiseSection";
import ContactSection from "../ContactSection";
import { WORKSTATION_SECTIONS, getSectionMeta } from "./sections";

export default function MonitorContent({
  activeSection,
  onSelectSection,
  fullWidth = false,
}) {
  const scrollRef = useRef(null);
  const sectionRef = useRef(null);
  const meta = getSectionMeta(activeSection);

  // Reveal the active original portfolio section immediately & scroll monitor back to top
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    const el = sectionRef.current;
    if (el) {
      el.classList.add("reveal");
    }
  }, [activeSection]);

  // Redirect in-page hash links (e.g. "View Projects" in HeroSection) to monitor navigation
  const handleLinkCapture = (e) => {
    const anchor = e.target.closest?.('a[href^="#"]');
    if (!anchor) return;
    const hash = anchor.getAttribute("href")?.slice(1);
    if (hash && WORKSTATION_SECTIONS.some((s) => s.id === hash)) {
      e.preventDefault();
      e.stopPropagation();
      onSelectSection(hash);
    }
  };

  return (
    <div
      className={`relative flex flex-col overflow-hidden border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] ${
        fullWidth
          ? "w-full h-full rounded-2xl shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
          : "w-[1280px] h-[720px] rounded-[6px]"
      }`}
      style={{
        borderColor: fullWidth
          ? `color-mix(in srgb, ${meta.color} 45%, var(--border))`
          : undefined,
        boxShadow: `inset 0 0 60px color-mix(in srgb, ${meta.color} 10%, transparent)`,
        pointerEvents: "auto",
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
      onClickCapture={handleLinkCapture}
    >
      {/* Original subtle grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-60 light:opacity-35"
        style={{
          backgroundImage:
            "linear-gradient(rgba(124,110,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(124,110,255,0.04) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
        aria-hidden="true"
      />

      {/* Clean minimal window title bar showing active section name */}
      <div className="relative z-10 h-[40px] px-4 flex items-center justify-between border-b border-[var(--border)] bg-[#0f0b20]/95 light:bg-[#efeaff]/95 shrink-0 select-none">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]" />
        </div>

        <div className="inline-flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: meta.color,
              boxShadow: `0 0 8px ${meta.color}`,
            }}
          />
          <span className="font-[var(--font-heading)] text-[14px] font-bold tracking-[0.02em] text-[var(--text)]">
            {meta.label}
          </span>
        </div>

        <div className="w-[46px]" aria-hidden="true" />
      </div>

      {/* Pure scrollable monitor display — exact existing desktop portfolio sections */}
      <div
        ref={scrollRef}
        key={activeSection}
        className="monitor-screen-body relative z-10 flex-1 min-h-0 overflow-y-auto overflow-x-hidden"
        style={{
          animation: "icePanelIn 0.28s cubic-bezier(0.22, 1, 0.36, 1) both",
        }}
      >
        <div>
          {activeSection === "hero" && <HeroSection sectionRef={sectionRef} />}
          {activeSection === "skills" && <SkillsSection sectionRef={sectionRef} />}
          {activeSection === "experience" && (
            <ExperienceSection sectionRef={sectionRef} />
          )}
          {activeSection === "projects" && (
            <ProjectsSection sectionRef={sectionRef} />
          )}
          {activeSection === "expertise" && (
            <ExpertiseSection sectionRef={sectionRef} />
          )}
          {activeSection === "contact" && (
            <ContactSection sectionRef={sectionRef} />
          )}
        </div>
      </div>
    </div>
  );
}
