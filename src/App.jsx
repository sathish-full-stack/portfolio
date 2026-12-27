import { useState, useEffect, useRef, useCallback } from "react";
import ParticleCanvas from "./components/ParticleCanvas";
import CursorGlow from "./components/CursorGlow";
import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import SkillsSection from "./components/SkillsSection";
import ExperienceSection from "./components/ExperienceSection";
import ProjectsSection from "./components/ProjectsSection";
import ExpertiseSection from "./components/ExpertiseSection";
import ContactSection from "./components/ContactSection";
import "./index.css";

function ScrollProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const el = document.documentElement;
          const scrolled = el.scrollTop || document.body.scrollTop;
          const max = el.scrollHeight - el.clientHeight;
          const newPct = max > 0 ? (scrolled / max) * 100 : 0;
          setPct((prev) => (Math.abs(prev - newPct) > 0.2 ? newPct : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div
      className="fixed top-0 left-0 h-[0.1875rem] bg-gradient-to-r from-[var(--accent)] to-[var(--accent2)] z-[2000] transition-[width] duration-100 ease-linear shadow-[0_0_0.625rem_var(--accent)]"
      style={{ width: `${pct}%` }}
      aria-hidden="true"
    />
  );
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [activeSection, setActiveSection] = useState("hero");

  const heroRef = useRef(null);
  const skillsRef = useRef(null);
  const expRef = useRef(null);
  const projRef = useRef(null);
  const expertiseRef = useRef(null);
  const contactRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  useEffect(() => {
    const sections = [heroRef, skillsRef, expRef, projRef, expertiseRef, contactRef];
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal");
            setActiveSection(entry.target.id);
          }
        }
      },
      { threshold: 0.12 }
    );
    sections.forEach((r) => {
      if (r.current) io.observe(r.current);
    });
    return () => io.disconnect();
  }, []);

  return (
    <>
      {/* Fixed 3D multi-monitor workstation background image */}
      <div className="fixed inset-0 -z-30 pointer-events-none overflow-hidden" aria-hidden="true">
        <img
          src="./desk-3d-bg.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-[0.60] light:opacity-[0.20]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07050f]/78 via-[#07050f]/70 to-[#07050f]/90 light:from-[#faf9ff]/88 light:via-[#faf9ff]/82 light:to-[#faf9ff]/94" />
      </div>

      <ScrollProgress />
      <ParticleCanvas />
      <CursorGlow />

      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        activeSection={activeSection}
      />

      <main className="pt-[4.75rem]">
        <HeroSection sectionRef={heroRef} />
        <SkillsSection sectionRef={skillsRef} />
        <ExperienceSection sectionRef={expRef} />
        <ProjectsSection sectionRef={projRef} />
        <ExpertiseSection sectionRef={expertiseRef} />
        <ContactSection sectionRef={contactRef} />
      </main>

      <footer className="py-10 px-8 border-t border-[var(--border)] text-center">
        <div className="flex flex-col items-center gap-2.5">
          <div className="font-[var(--mono)] font-extrabold text-[1.15rem] text-[var(--accent)] tracking-[-0.04em]">
            SATHISH
          </div>
          <p className="text-[var(--text-2)]">
            Full Stack Developer &mdash; Building systems that scale and heal.
          </p>
          <p className="text-[0.78rem] text-[var(--text-2)] font-[var(--mono)]">
            &copy; 2024 Sathish P. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
