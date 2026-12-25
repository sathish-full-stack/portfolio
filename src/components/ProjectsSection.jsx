import { useState, useCallback } from "react";
import { DATA } from "../data";
import IceCoreCanvas from "./IceCoreCanvas";
import { Folders, CheckCircle2, Cpu } from "lucide-react";

const PROJECTS = DATA.projects;
const TOTAL = PROJECTS.length;

function getProjectTickInfo(proj, idx) {
  const shortTitles = {
    "Bug Tracking System": "Bug Tracker",
    "Multi-Tenant SaaS Collaboration Platform": "Healthcare SaaS",
    "Medical Real-Time Diagnostic Web Application": "Medical SaMD",
    "Attendance & Workforce Management Platform": "Attendance App",
    "Learning Management Application": "LMS Platform",
    "Mobile & Web Application Automation Testing": "QA Automation",
  };
  const category = proj.type.split(" · ")[0];
  return {
    title: shortTitles[proj.title] || proj.title.split(" ").slice(0, 2).join(" "),
    subtitle: `0${idx + 1} · ${category}`,
  };
}

export default function ProjectsSection({ sectionRef }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const activeProj = PROJECTS[activeIdx];
  const typeParts = activeProj.type.split(" · ");
  const categoryTag = typeParts[0];
  const subCategory = typeParts.slice(1).join(" · ");

  const handleKeyDown = useCallback((e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + TOTAL) % TOTAL);
    } else if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % TOTAL);
    }
  }, []);

  return (
    <section
      id="projects"
      className="section-reveal relative max-w-[1280px] mx-auto py-16 px-4 sm:py-[6.5rem] sm:px-8"
      ref={sectionRef}
      onKeyDown={handleKeyDown}
    >
      <h2 className="flex items-center gap-3.5 text-[1.85rem] md:text-[2.3rem] tracking-[-0.02em] font-[var(--font-heading)] font-bold mb-9">
        <Folders className="text-[var(--accent)] w-8 h-8 shrink-0 drop-shadow-[0_0_6px_var(--accent-glow)]" />
        Featured Projects
      </h2>

      <div className="max-w-[1180px] mx-auto grid grid-cols-1 min-[961px]:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.18fr)] gap-8 min-[961px]:gap-12 items-center">
        {/* Left Column: 3D Floating Project Layers Stack */}
        <div className="flex justify-center items-center w-full">
          <IceCoreCanvas
            items={PROJECTS}
            activeIdx={activeIdx}
            onSelect={setActiveIdx}
            getTickInfo={getProjectTickInfo}
            topLabel={null}
            bottomLabel={null}
            ariaLabel="Featured projects layers"
            idPrefix="proj"
          />
        </div>

        {/* Right Column: Active Project Details */}
        <div className="flex flex-col gap-5 min-w-0">
          <article
            key={activeIdx}
            id={`proj-panel-${activeIdx}`}
            role="tabpanel"
            aria-labelledby={`proj-tab-${activeIdx}`}
            className={`ice-panel-anim ice-layer-tone-${activeIdx % 6} relative bg-[var(--card)] border border-[var(--border)] rounded-[14px] md:rounded-[18px] p-5 sm:p-6 md:py-8 md:px-9 flex flex-col gap-5 shadow-[0_20px_60px_rgba(0,0,0,0.28),0_0_36px_var(--accent-glow)] overflow-hidden`}
            style={{ animation: "icePanelIn 0.42s cubic-bezier(0.22, 1, 0.36, 1) both" }}
          >
            <div
              className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[var(--layer-color)] to-[var(--accent2)]"
              aria-hidden="true"
            />

            <header className="flex flex-col gap-2">
              <div className="inline-flex items-center gap-2 font-[var(--mono)] text-[0.68rem] font-bold tracking-[0.08em] text-[var(--layer-color)] uppercase">
                <span className="w-[7px] h-[7px] rounded-full bg-[var(--layer-color)] shadow-[0_0_10px_var(--layer-color)]" />
                <span>
                  PROJECT 0{activeIdx + 1} &middot; {categoryTag}
                </span>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-[var(--mono)] text-[0.85rem] font-bold text-[var(--accent)]">
                  {categoryTag}
                </span>
                {subCategory && (
                  <span className="font-[var(--mono)] text-[0.65rem] py-[0.18rem] px-2.5 rounded-full border border-[var(--accent)] text-[var(--accent)] bg-[#7c6eff]/[0.08]">
                    {subCategory}
                  </span>
                )}
              </div>

              <h3 className="text-[1.18rem] sm:text-[1.45rem] font-bold text-[var(--text)] leading-[1.3] m-0 font-[var(--font-heading)]">
                {activeProj.icon && (
                  <span className="mr-2" aria-hidden="true">
                    {activeProj.icon}
                  </span>
                )}
                {activeProj.title}
              </h3>

              <p className="text-[0.92rem] text-[var(--text-2)] leading-[1.62] mt-1">
                {activeProj.overview}
              </p>
            </header>

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center gap-2 font-[var(--mono)] text-[0.78rem] font-semibold text-[var(--text-2)]">
                <CheckCircle2 size={14} className="text-[var(--accent)]" /> Key Deliverables & Architecture:
              </div>
              <ul className="list-none flex flex-col gap-2.5">
                {activeProj.tasks.map((task, tIdx) => (
                  <li
                    key={tIdx}
                    className="flex items-start gap-2.5 text-[0.83rem] sm:text-[0.9rem] text-[var(--text-2)] leading-[1.62]"
                  >
                    <CheckCircle2 size={14} className="text-[var(--accent)] shrink-0 mt-[3px]" />
                    <span>{task}</span>
                  </li>
                ))}
              </ul>
            </div>

            {activeProj.stack && (
              <footer className="flex items-center gap-3 flex-wrap pt-4 border-t border-dashed border-[var(--border)] mt-auto">
                <span className="inline-flex items-center gap-1.5 font-[var(--mono)] text-[0.72rem] text-[var(--text-2)]">
                  <Cpu size={13} /> Tech Stack:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {activeProj.stack.map((item) => (
                    <span
                      key={item}
                      className="font-[var(--mono)] text-[0.7rem] py-[0.22rem] px-2.5 rounded bg-[#7c6eff]/10 border border-[#7c6eff]/20 text-[var(--accent)] transition-all duration-200 hover:bg-[#7c6eff]/[0.22] hover:border-[var(--accent)] hover:-translate-y-0.5"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </footer>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
