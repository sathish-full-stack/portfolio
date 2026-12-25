import { useEffect, useRef } from "react";
import { DATA } from "../data";
import * as Icons from "lucide-react";
import { LayoutGrid, Download } from "lucide-react";

const techStackPicks = [
  ...DATA.skills.frontend.items.slice(0, 3),
  ...DATA.skills.backend.items.slice(0, 3),
];

function MetaIcon({ name }) {
  const Icon = Icons[name];
  return Icon ? <Icon size={16} className="text-[var(--accent)] w-4 h-4 shrink-0" /> : null;
}

export default function HeroSection({ sectionRef }) {
  const badgesRef = useRef([]);

  useEffect(() => {
    badgesRef.current.forEach((el, i) => {
      if (el) {
        el.style.animation = `heroReveal .8s cubic-bezier(.16,1,.3,1) ${i * 0.1 + 0.5}s forwards`;
      }
    });
  }, []);

  const handleContactClick = (e) => {
    e.preventDefault();
    document.querySelector("#projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="section-reveal min-h-screen flex items-center justify-center max-w-[1280px] mx-auto py-16 px-4 sm:py-[6.5rem] sm:px-8"
      ref={sectionRef}
    >
      <div className="text-center">
        <div className="inline-flex items-center gap-2.5 py-2 px-5 border border-[#00e5a0]/30 rounded text-[0.8rem] font-[var(--mono)] text-[var(--accent)] mb-8 bg-[#00e5a0]/[0.05] tracking-[0.04em]">
          <span
            className="w-[7px] h-[7px] rounded-full bg-[#22c55e] shadow-[0_0_8px_#22c55e]"
            style={{ animation: "pulseDot 2s infinite" }}
          />
          Available for opportunities
        </div>

        <h1 className="text-[clamp(2.4rem,8vw,3.2rem)] md:text-[4rem] lg:text-[5.5rem] leading-[1.05] tracking-[-0.05em] mb-5 font-[var(--font-heading)] font-bold">
          <span className="shimmer-text">{DATA.personal.name}</span>
        </h1>

        <p className="font-[var(--mono)] text-[1.1rem] text-[var(--accent)] tracking-[0.05em] mb-3">
          {DATA.personal.role}
        </p>
        <p className="text-[1.05rem] text-[var(--text-2)] max-w-[680px] mx-auto mb-8 leading-[1.9]">
          {DATA.personal.tagline}
        </p>

        <div className="flex justify-center flex-wrap gap-4 sm:gap-8 mb-10 font-[var(--mono)] text-[0.78rem] text-[var(--text-2)]">
          {DATA.personal.meta.map((m) => (
            <div className="flex items-center gap-2" key={m.label}>
              <MetaIcon name={m.icon} />
              <span>{m.label}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row justify-center items-stretch sm:items-center gap-5 mb-14 w-full">
          <a
            href="#projects"
            className="inline-flex items-center justify-center gap-2.5 py-3.5 px-8 rounded-md font-semibold text-[0.9rem] font-[var(--mono)] tracking-[0.02em] bg-[var(--accent)] text-[var(--btn-fg)] shadow-[0_0_20px_rgba(0,229,160,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_35px_rgba(0,229,160,0.4)]"
            onClick={handleContactClick}
          >
            <LayoutGrid size={16} /> View Projects
          </a>
          <a
            href="sathish-resume.pdf"
            download="Sathish_P_Resume.pdf"
            className="inline-flex items-center justify-center gap-2.5 py-3.5 px-8 rounded-md font-semibold text-[0.9rem] font-[var(--mono)] tracking-[0.02em] border border-[var(--border)] text-[var(--text)] bg-[var(--glass)] backdrop-blur-md transition-all duration-300 hover:border-[var(--accent)] hover:-translate-y-0.5"
          >
            <Download size={16} /> Download Resume
          </a>
        </div>

        <div className="flex justify-center flex-wrap gap-3 mb-12">
          {techStackPicks.map((skill, i) => (
            <div
              className="flex items-center gap-2 py-2 px-4 bg-[var(--glass)] border border-[var(--border)] rounded-md font-[var(--mono)] text-[0.78rem] transition-all duration-300 opacity-0 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:-translate-y-0.5"
              key={skill.name}
              ref={(el) => (badgesRef.current[i] = el)}
            >
              <i className={skill.devicon} style={{ fontSize: "1.1rem" }} />
              {skill.name}
            </div>
          ))}
        </div>

        <div
          className="hero-summary-html inline-block text-left bg-[var(--card)] border border-[var(--border)] border-l-[3px] border-l-[var(--accent)] rounded-r-[14px] p-5 sm:py-7 sm:px-9 max-w-[780px] text-[0.9rem] leading-[1.9] text-[var(--text-2)] mt-4"
          dangerouslySetInnerHTML={{ __html: `<p>${DATA.personal.summary}</p>` }}
        />
      </div>
    </section>
  );
}
