import { DATA } from "../data";
import * as Icons from "lucide-react";
import { Award } from "lucide-react";

function ExpertiseIcon({ name }) {
  const Icon = Icons[name];
  return Icon ? (
    <Icon
      size={40}
      className="text-[var(--accent)] mb-5 w-10 h-10 mx-auto drop-shadow-[0_0_6px_var(--accent-glow)]"
    />
  ) : null;
}

export default function ExpertiseSection({ sectionRef }) {
  return (
    <section
      id="expertise"
      className="section-reveal max-w-[1280px] mx-auto py-16 px-4 sm:py-[6.5rem] sm:px-8"
      ref={sectionRef}
    >
      <h2 className="flex items-center gap-3.5 text-[1.85rem] md:text-[2.3rem] tracking-[-0.02em] font-[var(--font-heading)] font-bold mb-10">
        <Award className="text-[var(--accent)] w-8 h-8 shrink-0 drop-shadow-[0_0_6px_var(--accent-glow)]" />
        Core Expertise
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {DATA.expertise.map((item, idx) => (
          <div
            key={item.name}
            className="reveal-card bg-[var(--card)] border border-[var(--border)] rounded-[14px] py-10 px-7 text-center transition-all duration-300 hover:border-[var(--accent)] hover:-translate-y-2 hover:shadow-[0_0_25px_rgba(0,229,160,0.1)]"
            style={{ animationDelay: `${0.05 * (idx + 1)}s` }}
          >
            <ExpertiseIcon name={item.icon} />
            <h4 className="text-[1rem] mb-2 font-[var(--mono)] font-bold text-[var(--text)]">
              {item.name}
            </h4>
            <p className="text-[0.82rem] text-[var(--text-2)] leading-[1.6]">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
