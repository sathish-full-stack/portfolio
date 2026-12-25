import { useEffect, useRef } from "react";

export default function CursorGlow() {
  const glowRef = useRef(null);

  useEffect(() => {
    // Disable on touch devices to prevent mobile scroll lag, stutter, and shake
    const isTouchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    if (isTouchOnly) return;

    const glow = glowRef.current;
    if (!glow) return;

    let mouseX = 0, mouseY = 0;
    let ticking = false;

    const handleMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    };

    const update = () => {
      glow.style.left = `${mouseX}px`;
      glow.style.top = `${mouseY}px`;
      glow.style.opacity = mouseY < window.innerHeight * 1.2 ? "1" : "0.3";
      ticking = false;
    };

    const handleMouseLeave = () => {
      glow.style.opacity = "0";
    };

    document.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      document.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div
      id="glow-effect"
      ref={glowRef}
      className="fixed w-[50px] h-[50px] rounded-full bg-[var(--accent)] opacity-0 pointer-events-none -translate-x-1/2 -translate-y-1/2 -z-10 blur-[60px] transition-opacity duration-1000 mix-blend-screen"
    />
  );
}
