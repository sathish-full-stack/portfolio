import { useState, useCallback, useEffect } from "react";
import { Sun, Moon, Menu, X } from "lucide-react";

function LinkedinIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const NAV_LINKS = [
  { href: "#hero", label: "Home" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#expertise", label: "Expertise" },
  { href: "#contact", label: "Contact" },
];

export default function Header({ theme, onToggleTheme, activeSection }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = useCallback((e, href) => {
    e.preventDefault();
    setMenuOpen(false);
    const target = document.querySelector(href);
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }, []);

  const ctrlBtn =
    "w-9 h-9 rounded-lg bg-[var(--card)] border border-[var(--border)] text-[var(--text)] flex items-center justify-center backdrop-blur-md transition-all duration-300 cursor-pointer text-xs font-[var(--mono)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:shadow-[0_0_0.75rem_rgba(124,110,255,0.3)]";

  return (
    <header
      id="site-header"
      className={`fixed top-0 left-0 w-full z-[1000] transition-all duration-300 ${
        isScrolled || menuOpen
          ? "bg-[#07050f]/92 light:bg-[#faf9ff]/95 backdrop-blur-xl border-b border-[var(--border)] shadow-[0_0.625rem_1.875rem_rgba(0,0,0,0.3)]"
          : ""
      }`}
    >
      <nav className="max-w-[80rem] mx-auto px-8 py-5 flex items-center justify-between">
        <div className="font-[var(--mono)] font-extrabold text-[1.35rem] text-[var(--accent)] tracking-[-0.04em] flex items-center">
          SATHISH
        </div>

        <ul className="hidden md:flex list-none gap-10">
          {NAV_LINKS.map((link) => {
            const active = activeSection === link.href.slice(1);
            return (
              <li key={link.href}>
                <a
                  href={link.href}
                  className={`nav-link-item relative pb-1 text-[0.825rem] font-medium font-[var(--mono)] transition-colors duration-200 hover:text-[var(--accent)] ${
                    active ? "active text-[var(--accent)]" : "text-[var(--text-2)]"
                  }`}
                  onClick={(e) => scrollTo(e, link.href)}
                >
                  {link.label}
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2 shrink-0">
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
            id="theme-toggle"
            type="button"
            className={ctrlBtn}
            aria-label="Toggle Theme"
            title="Switch Theme"
            onClick={onToggleTheme}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <button
            id="nav-toggle"
            type="button"
            className={`${ctrlBtn} md:hidden`}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <ul
        className={`md:hidden list-none flex-col bg-[#07050f]/96 light:bg-[#faf9ff]/96 backdrop-blur-xl border-t border-[var(--border)] shadow-[0_1.125rem_2.5rem_rgba(0,0,0,0.45)] overflow-hidden transition-all duration-300 ${
          menuOpen ? "flex max-h-[25rem] py-2" : "hidden max-h-0 py-0"
        }`}
        aria-hidden={!menuOpen}
      >
        {NAV_LINKS.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="block py-3.5 px-8 text-[0.9rem] font-[var(--mono)] text-[var(--text-2)] transition-colors hover:text-[var(--accent)] hover:bg-[#7c6eff]/[0.06]"
              onClick={(e) => scrollTo(e, link.href)}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </header>
  );
}
