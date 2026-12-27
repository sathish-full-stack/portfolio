import { useState, useEffect, useRef } from "react";
import { DATA } from "../data";
import {
  MapPin,
  Calendar,
  Building2,
  GraduationCap,
  LayoutGrid,
  Download,
  Terminal,
  FileCode2,
  Braces,
  ArrowUpRight,
} from "lucide-react";

const META_ICONS = {
  MapPin,
  Calendar,
  Building2,
  GraduationCap,
};

const techStackPicks = [
  ...DATA.skills.frontend.items.slice(0, 3),
  ...DATA.skills.backend.items.slice(0, 3),
];

const METRICS = [
  { value: "3+", label: "Years Experience" },
  { value: "200+", label: "Tests Automated" },
  { value: "40%", label: "Faster APIs" },
  { value: "99.9%", label: "Live Uptime" },
];

const TERMINAL_TABS = [
  { id: "profile", label: "profile.ts", icon: FileCode2 },
  { id: "stack", label: "stack.sh", icon: Terminal },
  { id: "impact", label: "impact.json", icon: Braces },
];

function MetaIcon({ name }) {
  const Icon = META_ICONS[name];
  return Icon ? <Icon size={14} className="text-[var(--accent)] shrink-0" /> : null;
}

function TerminalPanel({ tab }) {
  const currentExp = DATA.experience[0];

  if (tab === "stack") {
    return (
      <div className="space-y-3 text-[0.76rem] sm:text-[0.8rem] leading-[1.65]">
        <div>
          <span className="text-[#22d3ee] light:text-[#0e7490]">❯</span>{" "}
          <span className="text-[var(--text)]">stack --core --by-layer</span>
        </div>
        <div className="space-y-1.5 pl-3 border-l border-[var(--border)]">
          {Object.entries(DATA.skills).slice(0, 4).map(([key, group]) => (
            <div key={key} className="flex flex-wrap gap-x-2">
              <span className="text-[var(--accent2)] min-w-[76px] shrink-0">
                {key}:
              </span>
              <span className="text-[var(--text-2)]">
                {group.items.slice(0, 4).map((i) => i.name).join(" · ")}
              </span>
            </div>
          ))}
        </div>
        <div className="pt-1 text-[#22c55e] light:text-[#15803d]">
          ✓ Ready for production scale
          <span className="inline-block w-[7px] h-[14px] bg-[var(--accent)] ml-1.5 align-middle animate-pulse" />
        </div>
      </div>
    );
  }

  if (tab === "impact") {
    return (
      <pre className="m-0 whitespace-pre-wrap break-words text-[0.76rem] sm:text-[0.8rem] leading-[1.68] text-[var(--text-2)]">
        <span className="text-[var(--text-2)]">{"{"}</span>
        {"\n"}
        {"  "}
        <span className="text-[#22d3ee] light:text-[#0e7490]">"latency"</span>:{" "}
        <span className="text-[#22c55e] light:text-[#15803d]">"sub-100ms WebSockets"</span>,
        {"\n"}
        {"  "}
        <span className="text-[#22d3ee] light:text-[#0e7490]">"queryTuning"</span>:{" "}
        <span className="text-[#22c55e] light:text-[#15803d]">"-40% avg API time"</span>,
        {"\n"}
        {"  "}
        <span className="text-[#22d3ee] light:text-[#0e7490]">"qaAutomation"</span>:{" "}
        <span className="text-[#22c55e] light:text-[#15803d]">"200+ cases (-70% effort)"</span>,
        {"\n"}
        {"  "}
        <span className="text-[#22d3ee] light:text-[#0e7490]">"reliability"</span>:{" "}
        <span className="text-[#22c55e] light:text-[#15803d]">"99.9% SLA uptime"</span>,
        {"\n"}
        {"  "}
        <span className="text-[#22d3ee] light:text-[#0e7490]">"focus"</span>:{" "}
        <span className="text-[var(--accent2)]">
          ["Multi-Tenant SaaS", "Realtime"]
        </span>
        {"\n"}
        <span className="text-[var(--text-2)]">{"}"}</span>
      </pre>
    );
  }

  return (
    <pre className="m-0 whitespace-pre-wrap break-words text-[0.76rem] sm:text-[0.8rem] leading-[1.68] text-[var(--text-2)]">
      <span className="text-[var(--accent2)]">const</span>{" "}
      <span className="text-[#22d3ee] light:text-[#0e7490]">developer</span> = {"{"}
      {"\n"}
      {"  "}
      <span className="text-[var(--text)]">name</span>:{" "}
      <span className="text-[#22c55e] light:text-[#15803d]">"{DATA.personal.name}"</span>,
      {"\n"}
      {"  "}
      <span className="text-[var(--text)]">role</span>:{" "}
      <span className="text-[#22c55e] light:text-[#15803d]">"{DATA.personal.role}"</span>,
      {"\n"}
      {"  "}
      <span className="text-[var(--text)]">company</span>:{" "}
      <span className="text-[#22c55e] light:text-[#15803d]">"{currentExp?.company || "Independent"}"</span>,
      {"\n"}
      {"  "}
      <span className="text-[var(--text)]">location</span>:{" "}
      <span className="text-[#22c55e] light:text-[#15803d]">"{DATA.personal.location}"</span>,
      {"\n"}
      {"  "}
      <span className="text-[var(--text)]">architecture</span>:{" "}
      <span className="text-[var(--accent)]">
        ["Multi-Tenant", "Microservices"]
      </span>
      ,
      {"\n"}
      {"  "}
      <span className="text-[var(--text)]">openToWork</span>:{" "}
      <span className="text-[var(--accent2)]">
        {String(DATA.personal.available)}
      </span>
      {"\n"}
      {"};"}
      <span className="inline-block w-[7px] h-[14px] bg-[var(--accent)] ml-1.5 align-middle animate-pulse" />
    </pre>
  );
}

export default function HeroSection({ sectionRef }) {
  const [activeTab, setActiveTab] = useState("profile");
  const badgesRef = useRef([]);

  useEffect(() => {
    badgesRef.current.forEach((el, i) => {
      if (el) {
        el.style.animation = `heroReveal .7s cubic-bezier(.16,1,.3,1) ${i * 0.08 + 0.35}s forwards`;
      }
    });
  }, []);

  const handleProjectsClick = (e) => {
    e.preventDefault();
    document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="section-reveal min-h-[calc(100vh-2rem)] flex flex-col justify-center max-w-[1280px] mx-auto pt-22 pb-10 px-4 sm:pt-24 sm:pb-12 sm:px-8"
      ref={sectionRef}
    >
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.95fr] items-center gap-10 xl:gap-14">
        {/* Left Column: Bold Intro, Meta, CTAs & Core Stack */}
        <div className="text-left">
          {DATA.personal.available && (
            <div className="inline-flex items-center gap-2.5 py-1.5 px-4 border border-[var(--accent)]/35 rounded-full text-[0.76rem] font-[var(--mono)] text-[var(--accent)] mb-6 bg-[var(--accent)]/[0.08] tracking-[0.03em] backdrop-blur-sm">
              <span
                className="w-[7px] h-[7px] rounded-full bg-[#22c55e] shadow-[0_0_8px_#22c55e]"
                style={{ animation: "pulseDot 2s infinite" }}
              />
              Available for opportunities
            </div>
          )}

          <h1 className="text-[clamp(2.6rem,8vw,3.6rem)] md:text-[4.2rem] xl:text-[5.2rem] leading-[1.03] tracking-[-0.045em] mb-4 font-[var(--font-heading)] font-bold">
            <span className="shimmer-text">{DATA.personal.name}</span>
          </h1>

          <div className="flex items-center gap-3 mb-5">
            <span
              className="w-8 h-[2px] rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)]"
              aria-hidden="true"
            />
            <p className="font-[var(--mono)] text-[0.98rem] sm:text-[1.08rem] text-[var(--accent)] tracking-[0.04em] m-0">
              {DATA.personal.role}
            </p>
          </div>

          <p className="text-[0.98rem] sm:text-[1.04rem] text-[var(--text-2)] max-w-[560px] mb-6 leading-[1.82]">
            {DATA.personal.tagline}
          </p>

          <div className="flex flex-wrap gap-2.5 mb-8 font-[var(--mono)] text-[0.73rem] text-[var(--text-2)]">
            {DATA.personal.meta.map((m) => (
              <div
                className="inline-flex items-center gap-2 py-1.5 px-3 rounded-md bg-[var(--glass)] border border-[var(--border)] backdrop-blur-sm"
                key={m.label}
              >
                <MetaIcon name={m.icon} />
                <span>{m.label}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 mb-8">
            <a
              href="#projects"
              className="inline-flex items-center justify-center gap-2.5 py-3.5 px-7 rounded-lg font-semibold text-[0.86rem] font-[var(--mono)] tracking-[0.02em] bg-gradient-to-r from-[var(--accent)] to-[#9b5cff] text-white light:text-white shadow-[0_0_24px_var(--accent-glow)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_36px_rgba(124,110,255,0.48)]"
              onClick={handleProjectsClick}
            >
              <LayoutGrid size={16} /> View Projects
            </a>
            <a
              href="sathish-resume.pdf"
              download="Sathish_P_Resume.pdf"
              className="inline-flex items-center justify-center gap-2.5 py-3.5 px-7 rounded-lg font-semibold text-[0.86rem] font-[var(--mono)] tracking-[0.02em] border border-[var(--border)] text-[var(--text)] bg-[var(--glass)] backdrop-blur-md transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:-translate-y-0.5"
            >
              <Download size={16} /> Download Resume
            </a>
            <a
              href={DATA.personal.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-3.5 px-4 rounded-lg font-[var(--mono)] text-[0.82rem] text-[var(--text-2)] transition-colors duration-200 hover:text-[var(--accent)]"
            >
              LinkedIn <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {techStackPicks.map((skill, i) => (
              <div
                className="flex items-center gap-2 py-1.5 px-3 bg-[var(--glass)] border border-[var(--border)] rounded-md font-[var(--mono)] text-[0.74rem] text-[var(--text)] transition-all duration-300 opacity-0 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:-translate-y-0.5"
                key={skill.name}
                ref={(el) => (badgesRef.current[i] = el)}
              >
                <i className={skill.devicon} style={{ fontSize: "1rem" }} />
                {skill.name}
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Interactive Terminal Card + Key Metrics */}
        <div className="relative flex flex-col gap-4">
          {/* Ambient glow behind terminal */}
          <div
            className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[var(--accent)]/20 via-transparent to-[var(--accent2)]/20 blur-2xl pointer-events-none -z-10"
            aria-hidden="true"
          />

          <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)]/95 backdrop-blur-xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.42),0_0_28px_var(--accent-glow)] light:shadow-[0_20px_50px_rgba(26,10,46,0.12),0_0_24px_var(--accent-glow)]">
            {/* Terminal Top Bar */}
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border)] bg-[var(--bg2)]/75">
              <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]/85" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]/85" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]/85" />
              </div>

              <div
                className="flex items-center gap-1 overflow-x-auto no-scrollbar"
                role="tablist"
                aria-label="Developer profile views"
              >
                {TERMINAL_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  const TabIcon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-[var(--mono)] text-[0.7rem] whitespace-nowrap transition-all duration-200 cursor-pointer border ${
                        isActive
                          ? "bg-[var(--accent)]/15 border-[var(--accent)]/40 text-[var(--accent)]"
                          : "bg-transparent border-transparent text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--accent)]/[0.06]"
                      }`}
                    >
                      <TabIcon size={12} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Terminal Body */}
            <div className="p-5 sm:p-6 font-[var(--mono)] min-h-[212px] flex items-center">
              <div className="w-full">
                <TerminalPanel tab={activeTab} />
              </div>
            </div>

            {/* Terminal Footer */}
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-t border-[var(--border)] bg-[var(--bg2)]/60 font-[var(--mono)] text-[0.69rem] text-[var(--text-2)]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#22c55e]" />
                <span>UTF-8 · TypeScript</span>
              </div>
              <span className="text-[var(--text-2)]">{activeTab === "stack" ? "zsh" : activeTab === "impact" ? "JSON" : "TSX"}</span>
            </div>
          </div>

          {/* Key Impact Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3">
            {METRICS.map((item) => (
              <div
                key={item.label}
                className="group p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] backdrop-blur-md transition-all duration-300 hover:border-[var(--accent)]/60 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_var(--accent-glow)]"
              >
                <div className="font-[var(--font-heading)] text-[1.4rem] sm:text-[1.55rem] font-extrabold leading-none bg-gradient-to-r from-[var(--text)] to-[var(--accent)] bg-clip-text text-transparent mb-1.5">
                  {item.value}
                </div>
                <div className="font-[var(--mono)] text-[0.69rem] text-[var(--text-2)] tracking-[0.02em]">
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Summary Strip */}
      <div
        className="hero-summary-html mt-10 lg:mt-12 bg-[var(--card)] border border-[var(--border)] border-l-[3px] border-l-[var(--accent)] rounded-r-2xl p-5 sm:py-6 sm:px-8 text-[0.88rem] sm:text-[0.92rem] leading-[1.88] text-[var(--text-2)] backdrop-blur-md"
        dangerouslySetInnerHTML={{ __html: `<p>${DATA.personal.summary}</p>` }}
      />
    </section>
  );
}
