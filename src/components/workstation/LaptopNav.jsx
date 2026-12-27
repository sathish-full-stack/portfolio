import { WORKSTATION_SECTIONS } from "./sections";

export default function LaptopNav({
  activeSection,
  onSelectSection,
}) {
  return (
    <div
      className="w-[560px] h-[350px] flex flex-col overflow-hidden select-none rounded-[6px] border border-[var(--border)] bg-[#0b0918] light:bg-[#f4f1ff] text-[var(--text)]"
      style={{
        boxShadow: "inset 0 0 40px rgba(124, 110, 255, 0.14)",
        pointerEvents: "auto",
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      {/* Top Controller Bar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[var(--border)] bg-[#14102b] light:bg-[#e9e3ff] shrink-0">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]" />
          <span className="ml-2 font-[var(--mono)] text-[12px] font-bold tracking-[0.08em] text-[var(--accent)] uppercase">
            NAV DECK
          </span>
        </div>
      </div>

      {/* Prompt Line */}
      <div className="flex items-center justify-between px-4 py-2 shrink-0">
        <span className="font-[var(--mono)] text-[11px] text-[var(--text-2)]">
          Click a button to switch the monitor display
        </span>
        <span className="inline-flex items-center gap-1.5 font-[var(--mono)] text-[10px] text-[#22c55e]">
          <span
            className="w-1.5 h-1.5 rounded-full bg-[#22c55e] shadow-[0_0_6px_#22c55e]"
            style={{ animation: "pulseDot 2s infinite" }}
          />
          LINKED
        </span>
      </div>

      {/* 3x2 Navigation Button Grid */}
      <div className="grid grid-cols-3 grid-rows-2 gap-2.5 px-4 pb-3 flex-1 min-h-0">
        {WORKSTATION_SECTIONS.map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSection(sec.id)}
              aria-pressed={isActive}
              style={{
                "--nav-accent": sec.color,
                borderColor: isActive ? sec.color : "rgba(124,110,255,0.28)",
                background: isActive
                  ? `linear-gradient(145deg, color-mix(in srgb, ${sec.color} 28%, rgba(20,16,44,0.95)), rgba(15,12,34,0.96))`
                  : "rgba(22, 17, 46, 0.72)",
                boxShadow: isActive
                  ? `0 0 18px color-mix(in srgb, ${sec.color} 45%, transparent), inset 0 1px 0 rgba(255,255,255,0.18)`
                  : "inset 0 1px 0 rgba(255,255,255,0.05)",
              }}
              className="group relative flex flex-col justify-between p-3 rounded-xl border text-left cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:brightness-115 active:translate-y-0 active:scale-[0.98] light:bg-white/90"
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center border transition-transform duration-200 group-hover:scale-105"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${sec.color} 18%, transparent)`,
                    borderColor: `color-mix(in srgb, ${sec.color} 42%, transparent)`,
                  }}
                >
                  <Icon size={17} style={{ color: sec.color }} />
                </span>
                <span
                  className="font-[var(--mono)] text-[10px] font-bold px-1.5 py-0.5 rounded"
                  style={{
                    color: isActive ? "#ffffff" : "var(--text-2)",
                    backgroundColor: isActive
                      ? sec.color
                      : "rgba(255,255,255,0.07)",
                  }}
                >
                  {sec.keyNum}
                </span>
              </div>

              <div className="mt-2">
                <div
                  className="font-[var(--font-heading)] text-[14px] font-bold leading-tight"
                  style={{ color: isActive ? "#ffffff" : "var(--text)" }}
                >
                  {sec.label}
                </div>
                <div className="font-[var(--mono)] text-[10px] text-[var(--text-2)] mt-0.5 truncate">
                  {sec.subtitle}
                </div>
              </div>

              {isActive && (
                <span
                  className="absolute bottom-0 left-3 right-3 h-[2.5px] rounded-full"
                  style={{ backgroundColor: sec.color }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Keyboard Shortcut Hint Strip */}
      <div className="flex items-center justify-between px-4 py-1.5 border-t border-[var(--border)] bg-[#110d24] light:bg-[#e9e3ff] font-[var(--mono)] text-[10px] text-[var(--text-2)] shrink-0">
        <span>KEYS H · S · E · P · X · C  OR  ← →</span>
        <span className="text-[var(--accent)] font-semibold">SATHISH.OS</span>
      </div>
    </div>
  );
}
