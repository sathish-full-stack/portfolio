import { useState, useRef } from "react";
import { DATA } from "../data";
import {
  Send,
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  ArrowRight,
  Clock,
  Terminal,
} from "lucide-react";

function LinkedinIcon({ className = "", style }) {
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
      className={className}
      style={style}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const p = DATA.personal;

const quickChannels = [
  {
    icon: Mail,
    href: `mailto:${p.email}`,
    label: "Email",
    color: "#7c6eff",
    tint: "rgba(124, 110, 255, 0.14)",
  },
  {
    icon: Phone,
    href: `tel:${p.phone.replace(/\s/g, "")}`,
    label: "Phone",
    color: "#22d3ee",
    tint: "rgba(34, 211, 238, 0.14)",
  },
  {
    icon: LinkedinIcon,
    href: p.linkedin,
    label: "LinkedIn",
    color: "#38bdf8",
    tint: "rgba(56, 189, 248, 0.14)",
  },
  {
    icon: MapPin,
    href: null,
    label: p.location,
    color: "#34d399",
    tint: "rgba(52, 211, 153, 0.14)",
  },
];

const lineInputCls =
  "w-full py-3 px-0 bg-transparent border-0 border-b border-[var(--border)] rounded-none text-[var(--text)] font-[var(--font-sans)] text-[0.95rem] placeholder:text-[var(--text-2)]/50 outline-none transition-colors duration-200 focus:border-[var(--accent)]";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkFormComplete(data) {
  return (
    data.name.trim().length > 0 &&
    EMAIL_RE.test(data.email.trim()) &&
    data.subject.trim().length > 0 &&
    data.message.trim().length > 0
  );
}

export default function ContactSection({ sectionRef }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState("");
  const [dodge, setDodge] = useState({ x: 0, y: 0 });
  const actionsRef = useRef(null);
  const btnRef = useRef(null);

  const isComplete = checkFormComplete(form);

  const dodgeButton = () => {
    const container = actionsRef.current;
    const btn = btnRef.current;
    if (!container || !btn) return;

    const cRect = container.getBoundingClientRect();
    const bRect = btn.getBoundingClientRect();
    // Recover resting coordinates before current transform offset
    const restLeft = bRect.left - dodge.x;
    const restRight = bRect.right - dodge.x;
    const minX = Math.min(0, cRect.left - restLeft);
    const maxX = Math.max(0, cRect.right - restRight);
    const span = maxX - minX;

    let nextX = 0;
    let nextY = 0;

    if (span >= 80) {
      // Jump to the opposite side across the action bar, staying cleanly inside the card
      const minJump = Math.min(180, span * 0.55);
      const mid = (minX + maxX) * 0.5;
      if (dodge.x > mid) {
        const range = Math.max(0, dodge.x - minJump - minX);
        nextX = minX + Math.random() * range;
      } else {
        const start = Math.min(maxX, dodge.x + minJump);
        nextX = start + Math.random() * Math.max(0, maxX - start);
      }
      nextY = dodge.y >= 0 ? -8 : 8;
    } else {
      // Narrow mobile layout fallback: crisp side-to-side hop
      nextX = dodge.x > 0 ? -18 : 18;
      nextY = dodge.y < 0 ? 4 : -14;
    }

    setDodge({ x: Math.round(nextX), y: Math.round(nextY) });
  };

  const handleChange = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    if (checkFormComplete(next)) {
      if (dodge.x !== 0 || dodge.y !== 0) setDodge({ x: 0, y: 0 });
    }
    if (status) setStatus("");
  };

  const handleButtonHover = () => {
    if (!isComplete) {
      dodgeButton();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isComplete) {
      dodgeButton();
      return;
    }
    const { name, email, subject, message } = form;
    const mailSubject = encodeURIComponent(subject);
    const mailBody = encodeURIComponent(
      `Hi Sathish,\n\nYou have received a new message from your portfolio website.\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n\nRegards,\n${name}`
    );
    setDodge({ x: 0, y: 0 });
    setStatus("Opening your email client...");
    window.location.href = `mailto:sathish2001p@gmail.com?subject=${mailSubject}&body=${mailBody}`;
  };

  return (
    <section
      id="contact"
      className="section-reveal relative max-w-[1280px] mx-auto py-14 px-4 sm:py-20 sm:px-8 overflow-x-clip"
      ref={sectionRef}
    >
      {/* Centered spotlight ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[min(920px,100%)] h-[460px] bg-[radial-gradient(ellipse_at_50%_28%,rgba(124,110,255,0.22),transparent_60%),radial-gradient(ellipse_at_50%_75%,rgba(34,211,238,0.12),transparent_62%)] blur-3xl -z-10"
      />

      <h2 className="flex items-center gap-3.5 text-[1.85rem] md:text-[2.3rem] tracking-[-0.02em] font-[var(--font-heading)] font-bold mb-10">
        <Send className="text-[var(--accent)] w-8 h-8 shrink-0 drop-shadow-[0_0_6px_var(--accent-glow)]" />
        Get In Touch
      </h2>

      {/* Floating Inline Channel Dock */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-10 sm:mb-12">
        {quickChannels.map((ch, idx) => {
          const IconComp = ch.icon;
          const isLink = Boolean(ch.href);
          const Tag = isLink ? "a" : "span";
          return (
            <Tag
              key={ch.label}
              href={ch.href || undefined}
              target={isLink ? "_blank" : undefined}
              rel={isLink ? "noreferrer" : undefined}
              style={{
                "--ch-accent": ch.color,
                "--ch-tint": ch.tint,
                animationDelay: `${0.04 + idx * 0.06}s`,
              }}
              className={`reveal-card group inline-flex items-center gap-2.5 py-2.5 px-4 sm:px-5 rounded-full border border-[var(--border)] bg-[var(--glass)] backdrop-blur-md font-[var(--mono)] text-[0.78rem] text-[var(--text)] transition-all duration-300 ${
                isLink
                  ? "hover:-translate-y-0.5 hover:border-[var(--ch-accent)] hover:shadow-[0_10px_24px_rgba(0,0,0,0.22),0_0_18px_var(--ch-tint)] cursor-pointer"
                  : "text-[var(--text-2)]"
              }`}
            >
              <span
                className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: "var(--ch-tint)" }}
              >
                <IconComp
                  size={13}
                  className="w-[13px] h-[13px]"
                  style={{ color: "var(--ch-accent)" }}
                />
              </span>
              <span>{ch.label}</span>
              {isLink && (
                <ArrowUpRight
                  size={13}
                  className="text-[var(--text-2)] transition-all duration-200 group-hover:text-[var(--ch-accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              )}
            </Tag>
          );
        })}
      </div>

      {/* Minimalist Developer Composer Sheet */}
      <form
        id="contact-form"
        noValidate
        onSubmit={handleSubmit}
        className="relative max-w-[780px] mx-auto overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--card)]/85 backdrop-blur-xl shadow-[0_28px_72px_rgba(0,0,0,0.34)]"
      >
        {/* Top Window Chrome */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-3.5 border-b border-[var(--border)] bg-[var(--bg2)]/65">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b]/75" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]/75" />
            <span className="ml-2 inline-flex items-center gap-1.5 font-[var(--mono)] text-[0.72rem] text-[var(--text-2)]">
              <Terminal size={12} className="text-[var(--accent)]" />
              ~/contact/new-message
            </span>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 font-[var(--mono)] text-[0.68rem] text-[var(--text-2)]">
            <Clock size={12} className="text-[var(--accent)]" />
            ~24h reply
          </span>
        </div>

        {/* Flush Underline Form Body */}
        <div className="p-6 sm:p-9 md:p-11 flex flex-col gap-7">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
            <div className="group flex flex-col gap-1">
              <label
                htmlFor="sender-name"
                className="font-[var(--mono)] text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-[var(--text-2)] transition-colors group-focus-within:text-[var(--accent)]"
              >
                Name
              </label>
              <input
                type="text"
                id="sender-name"
                name="name"
                placeholder="John Doe"
                required
                value={form.name}
                onChange={handleChange}
                className={lineInputCls}
              />
            </div>

            <div className="group flex flex-col gap-1">
              <label
                htmlFor="sender-email"
                className="font-[var(--mono)] text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-[var(--text-2)] transition-colors group-focus-within:text-[var(--accent)]"
              >
                Email
              </label>
              <input
                type="email"
                id="sender-email"
                name="email"
                placeholder="john@example.com"
                required
                value={form.email}
                onChange={handleChange}
                className={lineInputCls}
              />
            </div>
          </div>

          <div className="group flex flex-col gap-1">
            <label
              htmlFor="msg-subject"
              className="font-[var(--mono)] text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-[var(--text-2)] transition-colors group-focus-within:text-[var(--accent)]"
            >
              Subject
            </label>
            <input
              type="text"
              id="msg-subject"
              name="subject"
              placeholder="Opportunity, collaboration, or just saying hi"
              required
              value={form.subject}
              onChange={handleChange}
              className={lineInputCls}
            />
          </div>

          <div className="group flex flex-col gap-1">
            <label
              htmlFor="msg-body"
              className="font-[var(--mono)] text-[0.68rem] font-semibold uppercase tracking-[0.1em] text-[var(--text-2)] transition-colors group-focus-within:text-[var(--accent)]"
            >
              Message
            </label>
            <textarea
              id="msg-body"
              name="message"
              rows={4}
              placeholder="Tell me a bit about what you're building..."
              required
              value={form.message}
              onChange={handleChange}
              className={`${lineInputCls} resize-y min-h-[116px]`}
            />
          </div>

          {/* Action Footer */}
          <div
            ref={actionsRef}
            className="relative flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-3 min-h-[58px]"
          >
            {status && (
              <span
                role="status"
                className="font-[var(--mono)] text-[0.74rem] text-[var(--accent)]"
              >
                {status}
              </span>
            )}

            <button
              ref={btnRef}
              type="submit"
              aria-disabled={!isComplete}
              onMouseEnter={handleButtonHover}
              onClick={(e) => {
                if (!isComplete) {
                  e.preventDefault();
                  dodgeButton();
                }
              }}
              style={{
                transform: `translate3d(${dodge.x}px, ${dodge.y}px, 0)`,
              }}
              className={`group/btn relative z-10 sm:ml-auto inline-flex items-center justify-center gap-2.5 py-3.5 px-7 rounded-full font-semibold text-[0.86rem] font-[var(--mono)] tracking-[0.02em] bg-gradient-to-r from-[var(--accent)] via-[#8b5cf6] to-[#22d3ee] text-white shadow-[0_0_26px_var(--accent-glow)] transition-[transform,box-shadow,opacity] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isComplete
                  ? "cursor-pointer hover:shadow-[0_0_38px_rgba(124,110,255,0.52)]"
                  : "cursor-not-allowed opacity-90"
              }`}
            >
              <Send size={15} />
              <span>Send Message</span>
              <ArrowRight
                size={15}
                className="transition-transform duration-200 group-hover/btn:translate-x-1"
              />
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
