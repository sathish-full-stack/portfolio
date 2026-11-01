import { useEffect, useRef } from "react";

export default function CursorGlow() {
  const glowRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    // Disable on touch devices to prevent mobile scroll lag, stutter, and shake
    const isTouchOnly = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    if (isTouchOnly) return;

    const glow = glowRef.current;
    const ring = ringRef.current;
    if (!glow || !ring) return;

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

      ring.style.left = `${mouseX}px`;
      ring.style.top = `${mouseY}px`;
      ring.style.opacity = "1";

      const el = document.elementFromPoint(mouseX, mouseY);
      const isInteractive = el && el.closest("a, button, .flip-card, .skill-chip, input, textarea, label");
      ring.classList.toggle("over-link", !!isInteractive);
      ticking = false;
    };

    const handleMouseLeave = () => {
      ring.style.opacity = "0";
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
    <>
      <div id="glow-effect" ref={glowRef} />
      <div id="cursor-ring" ref={ringRef} />
    </>
  );
}
