import { useState } from "react";
import { DATA } from "../data";
import { Send, Mail, Phone, MapPin } from "lucide-react";

function LinkedinIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--accent)] shrink-0 w-[22px] h-[22px]">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const p = DATA.personal;

const pills = [
  { icon: Mail, href: `mailto:${p.email}`, label: "Email", val: p.email },
  { icon: Phone, href: `tel:${p.phone.replace(/\s/g, "")}`, label: "Phone", val: p.phone },
  { icon: LinkedinIcon, href: p.linkedin, label: "LinkedIn", val: p.linkedin },
  { icon: MapPin, href: null, label: "Location", val: p.location },
];

const inputCls =
  "py-3 px-4 bg-[var(--form-bg)] border border-[var(--border)] rounded-md text-[var(--text)] font-[var(--font-sans)] text-[0.9rem] transition-all duration-300 outline-none w-full resize-y focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-glow)]";

export default function ContactSection({ sectionRef }) {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { name, email, subject, message } = form;
    const mailSubject = encodeURIComponent(subject);
    const mailBody = encodeURIComponent(
      `Hi Sathish,\n\nYou have received a new message from your portfolio website.\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}\n\nRegards,\n${name}`
    );
    window.location.href = `mailto:sathish2001p@gmail.com?subject=${mailSubject}&body=${mailBody}`;
  };

  return (
    <section
      id="contact"
      className="section-reveal max-w-[1280px] mx-auto py-16 px-4 sm:py-[6.5rem] sm:px-8"
      ref={sectionRef}
    >
      <h2 className="flex items-center gap-3.5 text-[1.85rem] md:text-[2.3rem] tracking-[-0.02em] font-[var(--font-heading)] font-bold mb-10">
        <Send className="text-[var(--accent)] w-8 h-8 shrink-0 drop-shadow-[0_0_6px_var(--accent-glow)]" />
        Get In Touch
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-12 items-start">
        {/* Info Panel */}
        <div className="flex flex-col gap-5">
          {pills.map((pill, idx) => {
            const IconComp = pill.icon;
            const Tag = pill.href ? "a" : "div";
            return (
              <Tag
                key={pill.label}
                className="reveal-card flex items-center gap-5 py-4 px-5 sm:py-5 sm:px-7 bg-[var(--card)] border border-[var(--border)] rounded-[14px] transition-all duration-300 hover:border-[var(--accent)] hover:translate-x-1"
                style={{ animationDelay: `${0.05 + idx * 0.07}s` }}
                href={pill.href || undefined}
                target={pill.href ? "_blank" : undefined}
                rel={pill.href ? "noreferrer" : undefined}
              >
                <IconComp className="text-[var(--accent)] shrink-0 w-[22px] h-[22px]" />
                <div>
                  <strong className="block mb-0.5 text-[var(--text)]">{pill.label}</strong>
                  {!pill.href && (
                    <span className="text-[0.8rem] text-[var(--text-2)] font-[var(--mono)]">
                      {pill.val}
                    </span>
                  )}
                </div>
              </Tag>
            );
          })}

          <div className="bg-[var(--card)] border border-[var(--border)] border-l-[3px] border-l-[var(--accent)] rounded-r-[14px] p-7 text-[0.88rem] leading-[1.8] text-[var(--text-2)]">
            <strong className="text-[var(--text)] block mb-3 text-[1.1rem]">
              Open to Opportunities
            </strong>
            Currently open to full-time roles and engineering opportunities in enterprise SaaS platforms, real-time
            applications, and scalable web systems. Prefer remote or hybrid work arrangements.
          </div>
        </div>

        {/* Form Panel */}
        <div>
          <form
            id="contact-form"
            className="bg-[var(--card)] border border-[var(--border)] rounded-[14px] p-5 sm:p-10 flex flex-col gap-6"
            onSubmit={handleSubmit}
          >
            <h3 className="flex items-center gap-3 text-[1.3rem] font-[var(--font-heading)] font-bold">
              <Mail className="w-5 h-5 text-[var(--accent)]" /> Send a Message
            </h3>

            <div className="flex flex-col gap-2">
              <label htmlFor="sender-name" className="text-[0.78rem] font-semibold font-[var(--mono)] text-[var(--text-2)]">
                Your Name
              </label>
              <input type="text" id="sender-name" name="name" placeholder="John Doe" required value={form.name} onChange={handleChange} className={inputCls} />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="sender-email" className="text-[0.78rem] font-semibold font-[var(--mono)] text-[var(--text-2)]">
                Your Email
              </label>
              <input type="email" id="sender-email" name="email" placeholder="john@example.com" required value={form.email} onChange={handleChange} className={inputCls} />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="msg-subject" className="text-[0.78rem] font-semibold font-[var(--mono)] text-[var(--text-2)]">
                Subject
              </label>
              <input type="text" id="msg-subject" name="subject" placeholder="Let's collaborate on..." required value={form.subject} onChange={handleChange} className={inputCls} />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="msg-body" className="text-[0.78rem] font-semibold font-[var(--mono)] text-[var(--text-2)]">
                Message
              </label>
              <textarea id="msg-body" name="message" rows={5} placeholder="I'd love to discuss..." required value={form.message} onChange={handleChange} className={inputCls} />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-8 rounded-md font-semibold text-[0.9rem] font-[var(--mono)] tracking-[0.02em] bg-[var(--accent)] text-[var(--btn-fg)] shadow-[0_0_20px_rgba(0,229,160,0.25)] transition-all duration-300 cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_0_35px_rgba(0,229,160,0.4)]"
            >
              <Send size={16} /> Send Message
            </button>
            <p id="form-status" className="text-center font-[var(--mono)] text-[0.82rem] text-[var(--accent)] min-h-[1.4rem]" />
          </form>
        </div>
      </div>
    </section>
  );
}
