import { Sun, Moon } from "lucide-react";
import { WORKSTATION_SECTIONS, getSectionMeta } from "./sections";

function LinkedinIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export default function WorkstationHud({
  theme,
  onToggleTheme,
  activeSection,
  onSelectSection,
}) {
  const meta = getSectionMeta(activeSection);

  const ctrlBtn =
    "w-9 h-9 rounded-lg bg-[var(--glass)] border border-[var(--border)] text-[var(--text)] flex items-center justify-center backdrop-blur-xl transition-all duration-200 cursor-pointer hover:border-[var(--accent)] hover:text-[var(--accent)]";

  return (
    <>
      {/* Minimal Top Floating HUD */}
      <header className="pointer-events-none fixed top-0 left-0 right-0 z-40 px-4 sm:px-7 py-4 flex items-center justify-between gap-3">
        {/* Brand + Active Section Pill */}
        <div className="pointer-events-auto flex items-center gap-3 px-3.5 py-2 rounded-xl bg-[var(--glass)] border border-[var(--border)] backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.28)]">
          <span className="font-[var(--mono)] font-extrabold text-[1rem] text-[var(--accent)] tracking-[-0.04em]">
            SATHISH
          </span>
          <span className="hidden sm:inline-block h-4 w-px bg-[var(--border)]" />
          <span className="hidden sm:inline-flex items-center gap-1.5 font-[var(--mono)] text-[0.72rem] text-[var(--text-2)]">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: meta.color, boxShadow: `0 0 8px ${meta.color}` }}
            />
            {meta.route}
          </span>
        </div>

        {/* Right Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <a
            href="https://www.linkedin.com/in/sathish-p-a15128255/"
            target="_blank"
            rel="noreferrer"
            className={ctrlBtn}
            aria-label="LinkedIn"
            title="LinkedIn"
          >
            <LinkedinIcon />
          </a>
          <button
            type="button"
            onClick={onToggleTheme}
            className={ctrlBtn}
            aria-label="Toggle Theme"
            title="Switch Theme"
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Dock (compact controller matching laptop nav) */}
      <nav
        aria-label="Portfolio sections"
        className="md:hidden fixed bottom-3 left-3 right-3 z-40 flex items-center justify-between gap-1 p-1.5 rounded-2xl bg-[var(--glass)] border border-[var(--border)] backdrop-blur-xl shadow-[0_12px_32px_rgba(0,0,0,0.42)]"
      >
        {WORKSTATION_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          const active = activeSection === sec.id;
          const shortLabels = {
            hero: "Home",
            skills: "Skills",
            experience: "Exp",
            projects: "Work",
            expertise: "Core",
            contact: "Contact",
          };
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSection(sec.id)}
              aria-label={sec.label}
              aria-pressed={active}
              style={{
                backgroundColor: active ? `color-mix(in srgb, ${sec.color} 22%, transparent)` : "transparent",
                color: active ? sec.color : "var(--text-2)",
              }}
              className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <Icon size={17} />
              <span className="font-[var(--mono)] text-[0.58rem] font-semibold leading-none">
                {shortLabels[sec.id] || sec.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
