import { useState, useEffect, useCallback } from "react";
import WorkstationScene from "./components/workstation/WorkstationScene";
import WorkstationHud from "./components/workstation/WorkstationHud";
import MonitorContent from "./components/workstation/MonitorContent";
import { WORKSTATION_SECTIONS, getSectionMeta } from "./components/workstation/sections";
import "./index.css";

function getIsMobile() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(max-width: 767px)").matches;
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [activeSection, setActiveSection] = useState("hero");
  const [signalToken, setSignalToken] = useState(0);
  const [isMobile, setIsMobile] = useState(getIsMobile);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const meta = getSectionMeta(activeSection);
    document.title = `Sathish P | ${meta.label}`;
  }, [activeSection]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  const handleSelectSection = useCallback((sectionId) => {
    setActiveSection(sectionId);
    setSignalToken((n) => n + 1);
  }, []);

  // Keyboard shortcuts (H/S/E/P/X/C or ArrowLeft/ArrowRight) navigate the monitor
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveSection((cur) => {
          const idx = WORKSTATION_SECTIONS.findIndex((s) => s.id === cur);
          return WORKSTATION_SECTIONS[(idx + 1) % WORKSTATION_SECTIONS.length].id;
        });
        setSignalToken((n) => n + 1);
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveSection((cur) => {
          const idx = WORKSTATION_SECTIONS.findIndex((s) => s.id === cur);
          return WORKSTATION_SECTIONS[
            (idx - 1 + WORKSTATION_SECTIONS.length) % WORKSTATION_SECTIONS.length
          ].id;
        });
        setSignalToken((n) => n + 1);
        return;
      }
      const keyUpper = e.key.toUpperCase();
      const match = WORKSTATION_SECTIONS.find((s) => s.keyNum === keyUpper);
      if (match) {
        handleSelectSection(match.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSelectSection]);

  return (
    <div className="relative h-[100dvh] w-screen overflow-hidden bg-[radial-gradient(ellipse_at_50%_38%,#1b1536_0%,#0b0818_58%,#06040d_100%)] light:bg-[radial-gradient(ellipse_at_50%_38%,#f5f2ff_0%,#e6e0f8_60%,#d8d0ef_100%)]">
      {/* Soft ambient studio backdrop glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_58%_42%,rgba(124,110,255,0.18),transparent_44%),radial-gradient(circle_at_24%_64%,rgba(34,211,238,0.1),transparent_38%)]"
      />

      <WorkstationHud
        theme={theme}
        onToggleTheme={toggleTheme}
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
      />

      <main className="relative w-full h-full">
        {isMobile ? (
          <div className="w-full h-[100dvh] pt-[4.5rem] pb-[5.25rem] px-3 flex flex-col">
            <div className="flex-1 min-h-0">
              <MonitorContent
                activeSection={activeSection}
                onSelectSection={handleSelectSection}
                fullWidth
              />
            </div>
          </div>
        ) : (
          <WorkstationScene
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
            viewMode="desk"
            theme={theme}
            signalToken={signalToken}
          />
        )}
      </main>
    </div>
  );
}
