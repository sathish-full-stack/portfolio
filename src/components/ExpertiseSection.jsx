import { useEffect, useRef, useState, useCallback } from "react";
import { DATA } from "../data";
import * as Icons from "lucide-react";
import { Award } from "lucide-react";
import SectionHeading from "./SectionHeading";

const CARDS = DATA.expertise;
const TOTAL = CARDS.length;
const TWO_PI = Math.PI * 2;

const CARD_TONES = [
  { color: "#7c6eff", tint: "rgba(124, 110, 255, 0.14)", tag: "REAL-TIME" },
  { color: "#22d3ee", tint: "rgba(34, 211, 238, 0.13)", tag: "ARCHITECTURE" },
  { color: "#34d399", tint: "rgba(52, 211, 153, 0.13)", tag: "PERFORMANCE" },
  { color: "#e879f9", tint: "rgba(232, 121, 249, 0.13)", tag: "AUTOMATION" },
  { color: "#f59e0b", tint: "rgba(245, 158, 11, 0.13)", tag: "RELIABILITY" },
  { color: "#38bdf8", tint: "rgba(56, 189, 248, 0.13)", tag: "COMPLIANCE" },
  { color: "#a78bfa", tint: "rgba(167, 139, 250, 0.14)", tag: "DEVOPS" },
];

// Timing (seconds) — seamless continuous angular speed across rotation & peel-off
const INTRO_EXPAND_DURATION = 0.55; // fan out into 3D front ring
const STAGGER = 0.38; // time between each card peeling off (and 1 card spacing on ring)
const ROTATE_DURATION = STAGGER * TOTAL; // full 360° showcase rotation (2.66s)
const LAND_DURATION = 0.72; // curved return flight back to grid slot
const RING_SPEED = TWO_PI / ROTATE_DURATION; // rad/s — exact match so each card reaches back-center on cue

function ExpertiseIcon({ name }) {
  const Icon = Icons[name];
  return Icon ? (
    <Icon
      size={24}
      className="w-6 h-6 transition-transform duration-300 group-hover:scale-110"
      style={{ color: "var(--exp-accent)" }}
    />
  ) : null;
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutBackSoft(t) {
  const c1 = 1.1;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function getPrefersReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function ExpertiseSection({ sectionRef }) {
  const gridRef = useRef(null);
  const slotRefs = useRef([]);
  const cardRefs = useRef([]);
  const orbitRef = useRef(null);
  const rafRef = useRef(null);
  const hasAutoPlayedRef = useRef(false);
  const landedSetRef = useRef(new Set());

  const [phase, setPhase] = useState(() =>
    getPrefersReducedMotion() ? "settled" : "waiting"
  );
  const [playToken, setPlayToken] = useState(0);

  const clearInlineStyles = useCallback(() => {
    for (let i = 0; i < TOTAL; i += 1) {
      const slot = slotRefs.current[i];
      const card = cardRefs.current[i];
      if (slot) {
        slot.style.zIndex = "";
      }
      if (card) {
        card.style.transform = "";
        card.style.opacity = "";
        card.style.filter = "";
        card.style.boxShadow = "";
        card.style.borderColor = "";
        card.style.pointerEvents = "";
        card.style.willChange = "";
        card.style.transition = "";
      }
    }
    if (orbitRef.current) {
      orbitRef.current.style.opacity = "0";
      orbitRef.current.style.transform = "";
    }
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startSequence = useCallback(() => {
    if (getPrefersReducedMotion()) {
      clearInlineStyles();
      setPhase("settled");
      return;
    }
    stopLoop();
    landedSetRef.current = new Set();
    for (let i = 0; i < TOTAL; i += 1) {
      cardRefs.current[i]?.classList.remove("expertise-card-land");
    }
    setPhase("playing");
    setPlayToken((prev) => prev + 1);
  }, [clearInlineStyles, stopLoop]);

  // Trigger automatically the first time Core Expertise enters the viewport
  useEffect(() => {
    const sectionEl = sectionRef?.current;
    if (!sectionEl || hasAutoPlayedRef.current) return undefined;

    if (getPrefersReducedMotion()) {
      hasAutoPlayedRef.current = true;
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !hasAutoPlayedRef.current) {
            hasAutoPlayedRef.current = true;
            observer.disconnect();
            startSequence();
            break;
          }
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [sectionRef, startSequence]);

  // Pre-hide cards slightly before first viewport trigger so they emerge cleanly into the ring
  useEffect(() => {
    if (phase !== "waiting") return;
    for (let i = 0; i < TOTAL; i += 1) {
      const card = cardRefs.current[i];
      if (card) {
        card.style.opacity = "0";
        card.style.transform = "scale(0.85)";
      }
    }
  }, [phase]);

  // Main 60fps 3D front-rotation -> sequential return-to-grid choreography
  useEffect(() => {
    if (phase !== "playing" || playToken === 0) return undefined;

    const gridEl = gridRef.current;
    if (!gridEl) return undefined;

    const measure = () => {
      // Use layout offset dimensions so coordinates stay exact inside CSS 3D transforms
      const width = gridEl.offsetWidth || 960;
      const height = gridEl.offsetHeight || 520;
      const isMobile = width < 640;
      const isTablet = width >= 640 && width < 1024;

      const centerX = width * 0.5;
      // Keep carousel comfortably visible near the upper viewport on stacked mobile layouts
      const centerY = isMobile
        ? Math.min(height * 0.26, 210)
        : height * 0.5 - 12;

      const rx = isMobile
        ? Math.min(width * 0.28, 108)
        : isTablet
          ? Math.min(width * 0.36, 250)
          : Math.min(width * 0.38, 400);

      const ry = isMobile ? 38 : isTablet ? 48 : 56;
      const liftY = isMobile ? -12 : -18;

      const offsets = [];
      for (let i = 0; i < TOTAL; i += 1) {
        const slot = slotRefs.current[i];
        if (!slot) {
          offsets.push({ dx: 0, dy: 0 });
          continue;
        }
        const slotCx = slot.offsetLeft + slot.offsetWidth * 0.5;
        const slotCy = slot.offsetTop + slot.offsetHeight * 0.5;
        offsets.push({
          dx: centerX - slotCx,
          dy: centerY - slotCy,
        });
      }

      return { offsets, rx, ry, liftY, isMobile, centerX, centerY };
    };

    let layout = measure();
    const startTimes = CARDS.map((_, i) => ROTATE_DURATION + i * STAGGER);
    const totalDuration = startTimes[TOTAL - 1] + LAND_DURATION;

    // Position the subtle glowing orbital halo at the ring center
    const syncOrbitEl = (opacity) => {
      const orbit = orbitRef.current;
      if (!orbit) return;
      orbit.style.opacity = opacity.toFixed(3);
      orbit.style.transform = `translate3d(${(layout.centerX / 16).toFixed(3)}rem, ${((layout.centerY + layout.liftY) / 16).toFixed(3)}rem, 0) translate(-50%, -50%)`;
      orbit.style.width = `${((layout.rx * 2.25) / 16).toFixed(3)}rem`;
      orbit.style.height = `${((layout.ry * 2.6 + 130) / 16).toFixed(3)}rem`;
    };

    // Disable CSS transitions on cards while JS drives exact per-frame transforms
    for (let i = 0; i < TOTAL; i += 1) {
      const card = cardRefs.current[i];
      if (card) {
        card.style.transition = "none";
        card.style.pointerEvents = "none";
        card.style.willChange = "transform, opacity";
      }
    }

    const computeRingPose = (i, elapsed) => {
      const expand = easeOutCubic(Math.min(1, elapsed / INTRO_EXPAND_DURATION));
      const baseAngle = Math.PI - (i / TOTAL) * TWO_PI;
      const ringAngle = elapsed * RING_SPEED;
      const theta = baseAngle + ringAngle;

      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const depth = (cosT + 1) * 0.5; // 0 = back, 1 = front

      const ringX = sinT * layout.rx * expand;
      const ringY = (cosT * layout.ry + layout.liftY) * expand;
      const scaleTarget = layout.isMobile
        ? 0.54 + depth * 0.34
        : 0.66 + depth * 0.46; // 0.66 back -> 1.12 front
      const scale = 0.25 + (scaleTarget - 0.25) * expand;
      const opacity = (0.36 + depth * 0.64) * Math.min(1, elapsed / 0.32);
      const rotY = sinT * (layout.isMobile ? 16 : 22) * expand;
      const rotX = -cosT * 6 * expand;
      const brightness = 0.72 + depth * 0.36;
      const zIndex = Math.round(20 + depth * 40);

      return {
        x: layout.offsets[i].dx + ringX,
        y: layout.offsets[i].dy + ringY,
        scale,
        opacity,
        rotY,
        rotX,
        brightness,
        zIndex,
        depth,
      };
    };

    const onResize = () => {
      layout = measure();
    };
    window.addEventListener("resize", onResize, { passive: true });

    let cancelled = false;
    const t0 = performance.now();

    const frame = (now) => {
      if (cancelled) return;
      const elapsed = (now - t0) / 1000;

      // Subtle orbital ring fades in during front spin and out as final cards land
      const orbitIn = easeOutCubic(Math.min(1, elapsed / 0.45));
      const orbitOutStart = startTimes[TOTAL - 1] - 0.1;
      const orbitOut =
        elapsed > orbitOutStart
          ? 1 - easeInOutCubic(Math.min(1, (elapsed - orbitOutStart) / 0.65))
          : 1;
      syncOrbitEl(orbitIn * orbitOut * 0.9);

      for (let i = 0; i < TOTAL; i += 1) {
        const slot = slotRefs.current[i];
        const card = cardRefs.current[i];
        if (!slot || !card) continue;

        const leaveAt = startTimes[i];

        if (elapsed < leaveAt) {
          // Phase 1: rotating smoothly in front of the section
          const pose = computeRingPose(i, elapsed);
          slot.style.zIndex = String(pose.zIndex);
          card.style.transform = `translate3d(${(pose.x / 16).toFixed(3)}rem, ${(pose.y / 16).toFixed(3)}rem, 0) rotateY(${pose.rotY.toFixed(1)}deg) rotateX(${pose.rotX.toFixed(1)}deg) scale(${pose.scale.toFixed(3)})`;
          card.style.opacity = pose.opacity.toFixed(3);
          card.style.filter = `brightness(${pose.brightness.toFixed(2)})`;
          card.style.boxShadow =
            pose.depth > 0.72
              ? `0 1.375rem 3rem rgba(0, 0, 0, 0.38), 0 0 1.75rem var(--exp-tint)`
              : "0 0.625rem 1.625rem rgba(0, 0, 0, 0.22)";
          card.style.borderColor =
            pose.depth > 0.84 ? "var(--exp-accent)" : "";
        } else {
          // Phase 2: detached once it reaches the back, gliding behind & aligning into its grid slot one by one
          const rawP = Math.min(1, (elapsed - leaveAt) / LAND_DURATION);
          const p = easeInOutCubic(rawP);
          const scaleP = easeOutBackSoft(rawP);
          const startPose = computeRingPose(i, leaveAt);

          // Subtle depth-consistent arc as it slides behind the ring into place
          const arcLift = -Math.sin(rawP * Math.PI) * (layout.isMobile ? 16 : 24);
          const x = startPose.x * (1 - p);
          const y = startPose.y * (1 - p) + arcLift;
          const rotY = startPose.rotY * (1 - p);
          const rotX = startPose.rotX * (1 - p);
          const scale = startPose.scale + (1 - startPose.scale) * scaleP;
          const brightness = startPose.brightness + (1 - startPose.brightness) * p;
          // Stay behind still-rotating front cards while aligning from the back
          const zIndex = 8 + i;

          if (rawP >= 1) {
            slot.style.zIndex = "";
            card.style.transform = "";
            card.style.opacity = "1";
            card.style.filter = "";
            card.style.boxShadow = "";
            card.style.borderColor = "";
            card.style.pointerEvents = "";
            card.style.willChange = "";
            card.style.transition = "";

            if (!landedSetRef.current.has(i)) {
              landedSetRef.current.add(i);
              card.classList.add("expertise-card-land");
            }
          } else {
            slot.style.zIndex = String(zIndex);
            card.style.transform = `translate3d(${(x / 16).toFixed(3)}rem, ${(y / 16).toFixed(3)}rem, 0) rotateY(${rotY.toFixed(1)}deg) rotateX(${rotX.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
            card.style.opacity = (startPose.opacity + (1 - startPose.opacity) * p).toFixed(3);
            card.style.filter = `brightness(${brightness.toFixed(2)})`;
            card.style.boxShadow = `0 0.875rem 2rem rgba(0, 0, 0, ${(0.28 * (1 - p)).toFixed(2)}), 0 0 1.5rem var(--exp-tint)`;
            card.style.borderColor = "var(--exp-accent)";
          }
        }
      }

      if (elapsed < totalDuration) {
        rafRef.current = window.requestAnimationFrame(frame);
      } else {
        rafRef.current = null;
        clearInlineStyles();
        setPhase("settled");
      }
    };

    rafRef.current = window.requestAnimationFrame(frame);

    return () => {
      cancelled = true;
      stopLoop();
      window.removeEventListener("resize", onResize);
    };
  }, [phase, playToken, clearInlineStyles, stopLoop]);

  useEffect(() => {
    return () => stopLoop();
  }, [stopLoop]);

  return (
    <section
      id="expertise"
      className="section-reveal relative max-w-[80rem] mx-auto py-10 px-4 sm:py-14 sm:px-8 overflow-x-clip"
      ref={sectionRef}
    >
      <SectionHeading
        icon={Award}
        title="Core"
        accent="Expertise"
        className="mb-10"
      />

      <div className="relative">
        {/* Subtle glowing orbital backdrop visible only while cards spin in front */}
        <div
          ref={orbitRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 rounded-[50%] border border-[var(--accent)]/35 bg-[radial-gradient(ellipse_at_center,rgba(124,110,255,0.16)_0%,rgba(232,121,249,0.06)_48%,transparent_72%)] shadow-[0_0_3.75rem_var(--accent-glow),inset_0_0_2.5rem_rgba(124,110,255,0.08)] opacity-0 z-[5]"
        />

        <div
          ref={gridRef}
          className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {CARDS.map((item, idx) => {
            const tone = CARD_TONES[idx % CARD_TONES.length];
            return (
              <div
                key={item.name}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                className="relative h-full"
              >
                <article
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  style={{
                    "--exp-accent": tone.color,
                    "--exp-tint": tone.tint,
                  }}
                  className="group relative h-full flex flex-col overflow-hidden rounded-[1.125rem] bg-[var(--card)] border border-[var(--border)] p-6 sm:p-7 text-left backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:border-[var(--exp-accent)] hover:shadow-[0_1.125rem_2.5rem_rgba(0,0,0,0.28),0_0_1.625rem_var(--exp-tint)]"
                >
                  {/* Accent top bar */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 right-0 h-[0.125rem] opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        "linear-gradient(90deg, var(--exp-accent) 0%, transparent 90%)",
                    }}
                  />

                  {/* Subtle corner radial aura */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl opacity-55 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(circle, var(--exp-tint) 0%, transparent 72%)",
                    }}
                  />

                  {/* Top row: Icon badge */}
                  <div className="relative flex items-start mb-5">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-300 group-hover:shadow-[0_0_1.25rem_var(--exp-tint)]"
                      style={{
                        backgroundColor: "var(--exp-tint)",
                        borderColor:
                          "color-mix(in srgb, var(--exp-accent) 35%, transparent)",
                      }}
                    >
                      <ExpertiseIcon name={item.icon} />
                    </div>
                  </div>

                  {/* Category micro-label */}
                  <span
                    className="relative font-[var(--mono)] text-[0.64rem] font-bold tracking-[0.1em] uppercase mb-1.5"
                    style={{ color: "var(--exp-accent)" }}
                  >
                    {tone.tag}
                  </span>

                  {/* Title & description */}
                  <h4 className="relative text-[1.02rem] leading-[1.35] mb-2.5 font-[var(--font-heading)] font-bold text-[var(--text)]">
                    {item.name}
                  </h4>
                  <p className="relative text-[0.83rem] text-[var(--text-2)] leading-[1.68] m-0">
                    {item.desc}
                  </p>

                  {/* Bottom hairline indicator */}
                  <div
                    aria-hidden="true"
                    className="relative mt-auto pt-5"
                  >
                    <div className="h-px w-full bg-[var(--border)] overflow-hidden rounded-full">
                      <div
                        className="h-full w-1/3 rounded-full transition-all duration-500 group-hover:w-full"
                        style={{ backgroundColor: "var(--exp-accent)" }}
                      />
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
