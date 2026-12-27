import { DATA } from "../data";
import HeroLaptop3D from "./HeroLaptop3D";
import {
  MapPin,
  Calendar,
  Building2,
  GraduationCap,
  LayoutGrid,
  Download,
} from "lucide-react";

const META_ITEMS = [
  { icon: MapPin, label: DATA.personal.location },
  { icon: Calendar, label: "3 Years Exp." },
  { icon: Building2, label: DATA.experience[0]?.company || "Independent" },
  { icon: GraduationCap, label: "B.E. ECE · 2023" },
];

const techStackPicks = [
  ...DATA.skills.frontend.items.slice(0, 3),
  ...DATA.skills.backend.items.slice(0, 3),
];

export default function HeroSection({ sectionRef }) {
  const handleProjectsClick = (e) => {
    e.preventDefault();
    document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="section-reveal relative min-h-[calc(100vh-4.75rem)] flex flex-col justify-center max-w-[80rem] mx-auto pt-0 pb-10 px-4 sm:pb-12 sm:px-8 overflow-x-clip"
      ref={sectionRef}
    >
      {/* Subtle ambient glow wash */}
      <div
        className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[min(71.875rem,100%)] h-[28.75rem] bg-[radial-gradient(ellipse_at_72%_45%,rgba(124,110,255,0.2),transparent_56%),radial-gradient(ellipse_at_24%_38%,rgba(34,211,238,0.12),transparent_54%)] blur-3xl -z-10"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1.02fr_1.08fr] items-center gap-6 lg:gap-10">
        {/* Left Column: Clean Bold Intro (no box) */}
        <div className="text-left">
          {DATA.personal.available && (
            <div className="inline-flex items-center gap-2.5 py-1.5 px-4 rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/[0.08] backdrop-blur-md text-[0.75rem] font-[var(--mono)] text-[var(--accent)] mb-6 tracking-[0.03em]">
              <span
                className="w-[0.4375rem] h-[0.4375rem] rounded-full bg-[#22c55e] shadow-[0_0_0.5rem_#22c55e]"
                style={{ animation: "pulseDot 2s infinite" }}
              />
              Available for opportunities
            </div>
          )}

          <h1 className="text-[clamp(2.8rem,8.5vw,4rem)] md:text-[4.4rem] xl:text-[5.2rem] leading-[1.06] font-[var(--font-heading)] font-extrabold mb-6">
            <span className="hero-chrome-name" data-text={DATA.personal.name}>
              <span className="hero-chrome-name-face">{DATA.personal.name}</span>
            </span>
          </h1>

          <div className="flex items-center gap-3.5 mb-6">
            <span
              className="hero-chrome-dash w-9 h-[0.1875rem] rounded-full shrink-0"
              aria-hidden="true"
            />
            <p className="font-[var(--font-heading)] text-[1.02rem] sm:text-[1.24rem] font-extrabold tracking-[0.05em] uppercase m-0">
              <span className="hero-chrome-role" data-text={DATA.personal.role}>
                <span className="hero-chrome-role-face">{DATA.personal.role}</span>
              </span>
            </p>
          </div>

          <p className="text-[0.96rem] sm:text-[1.04rem] text-[var(--text-2)] max-w-[33.75rem] leading-[1.82] mb-6">
            {DATA.personal.tagline}
          </p>

          {/* Clean Inline Meta Row (no email shown) */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 mb-8 font-[var(--mono)] text-[0.75rem] text-[var(--text-2)]">
            {META_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <span key={item.label} className="inline-flex items-center gap-1.5">
                  <Icon size={14} className="text-[var(--accent)] shrink-0" />
                  {item.label}
                </span>
              );
            })}
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 mb-8">
            <a
              href="#projects"
              onClick={handleProjectsClick}
              className="inline-flex items-center justify-center gap-2.5 py-3.5 px-7 rounded-lg font-semibold text-[0.86rem] font-[var(--mono)] bg-gradient-to-r from-[var(--accent)] to-[#9b5cff] text-white shadow-[0_0_1.5rem_var(--accent-glow)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_2.25rem_rgba(124,110,255,0.48)]"
            >
              <LayoutGrid size={16} /> View Projects
            </a>
            <a
              href="sathish-resume.pdf"
              download="Sathish_P_Resume.pdf"
              className="inline-flex items-center justify-center gap-2.5 py-3.5 px-7 rounded-lg font-semibold text-[0.86rem] font-[var(--mono)] border border-[var(--border)] bg-[var(--glass)] text-[var(--text)] backdrop-blur-md transition-all duration-300 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:-translate-y-0.5"
            >
              <Download size={16} /> Download Resume
            </a>
          </div>

          {/* Core Stack Badges */}
          <div className="flex flex-wrap gap-2.5">
            {techStackPicks.map((skill) => (
              <span
                key={skill.name}
                className="inline-flex items-center gap-2 py-1.5 px-3 rounded-md bg-[var(--glass)] border border-[var(--border)] font-[var(--mono)] text-[0.73rem] text-[var(--text)] transition-all duration-200 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:-translate-y-0.5"
              >
                <i className={skill.devicon} style={{ fontSize: "1rem" }} />
                {skill.name}
              </span>
            ))}
          </div>
        </div>

        {/* Right Column: Interactive 3D Floating Developer Laptop */}
        <div className="relative w-full">
          <HeroLaptop3D />
        </div>
      </div>

      {/* Bottom Summary Strip */}
      <div
        className="hero-summary-html mt-8 bg-[var(--card)]/85 border border-[var(--border)] border-l-[0.1875rem] border-l-[var(--accent)] rounded-r-2xl p-5 sm:py-5 sm:px-7 text-[0.86rem] sm:text-[0.9rem] leading-[1.82] text-[var(--text-2)] backdrop-blur-md"
        dangerouslySetInnerHTML={{ __html: `<p>${DATA.personal.summary}</p>` }}
      />
    </section>
  );
}
