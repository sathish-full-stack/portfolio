import { useMemo, useState } from "react";
import { Code2 } from "lucide-react";
import { DATA } from "../data";
import SkillSphere from "./SkillSphere";

export default function SkillsSection({ sectionRef }) {
  const [activeCategory, setActiveCategory] = useState("all");

  const { categories, allSkills } = useMemo(() => {
    const entries = Object.entries(DATA.skills);
    const flat = entries.flatMap(([key, cat]) =>
      cat.items.map((item) => ({
        name: item.name,
        devicon: item.devicon,
        category: key,
      }))
    );

    const tabs = [
      { key: "all", label: "All", count: flat.length },
      ...entries.map(([key, cat]) => ({
        key,
        label: cat.label,
        count: cat.items.length,
      })),
    ];

    return { categories: tabs, allSkills: flat };
  }, []);

  const visibleSkills = useMemo(() => {
    if (activeCategory === "all") return allSkills;
    return allSkills.filter((skill) => skill.category === activeCategory);
  }, [activeCategory, allSkills]);

  const activeCategoryObj = categories.find((c) => c.key === activeCategory) || categories[0];

  return (
    <section
      id="skills"
      className="section-reveal max-w-[1280px] mx-auto py-16 px-4 sm:py-[6.5rem] sm:px-8"
      ref={sectionRef}
    >
      <h2 className="flex items-center gap-3.5 text-[1.85rem] md:text-[2.3rem] tracking-[-0.02em] font-[var(--font-heading)] font-bold">
        <Code2 className="text-[var(--accent)] w-8 h-8 shrink-0 drop-shadow-[0_0_6px_var(--accent-glow)]" />
        Technical Expertise
      </h2>

      <div className="flex flex-col items-center gap-6 mt-9 w-full max-w-full">
        <div
          className="no-scrollbar flex flex-wrap md:flex-nowrap justify-center md:justify-start gap-2 w-full md:w-fit max-w-full mx-auto md:py-1.5 md:px-1.5 md:overflow-x-auto"
          role="group"
          aria-label="Filter skills by category"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                className={`inline-flex items-center shrink-0 whitespace-nowrap gap-2 py-2 px-3.5 md:py-2 md:px-4 rounded-full border font-[var(--mono)] text-[0.72rem] md:text-[0.78rem] font-semibold tracking-[0.01em] backdrop-blur-md transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-[3px] ${
                  isActive
                    ? "bg-[var(--accent)] border-[var(--accent)] text-[var(--btn-fg)] shadow-[0_0_22px_var(--accent-glow)]"
                    : "bg-[var(--glass)] border-[var(--border)] text-[var(--text-2)] hover:text-[var(--accent)] hover:border-[var(--accent)] hover:-translate-y-0.5"
                }`}
                aria-pressed={isActive}
                onClick={() => setActiveCategory(cat.key)}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[0.7rem] py-0.5 px-1.5 rounded-full leading-[1.3] ${
                    isActive
                      ? "bg-black/20 light:bg-white/25 text-[var(--btn-fg)]"
                      : "bg-[#7c6eff]/[0.14] text-[var(--accent)]"
                  }`}
                  aria-hidden="true"
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="sr-only" aria-live="polite">
          Showing {visibleSkills.length}{" "}
          {visibleSkills.length === 1 ? "skill" : "skills"}
          {activeCategory === "all" ? " across all categories" : ` in ${activeCategoryObj.label}`}
        </p>

        <SkillSphere
          skills={visibleSkills}
          totalCount={allSkills.length}
          activeLabel={activeCategoryObj.label}
        />
      </div>
    </section>
  );
}
