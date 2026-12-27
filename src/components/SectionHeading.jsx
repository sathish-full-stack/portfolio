import { createElement } from "react";

export default function SectionHeading({
  icon,
  title,
  accent,
  className = "mb-10",
}) {
  return (
    <div className={`heading-3d-wrap relative ${className}`}>
      <div className="flex items-center gap-4 pb-3.5 sm:pb-4">
        {/* 3D tilted extruded icon cube */}
        <span
          aria-hidden="true"
          className="heading-3d-badge inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl shrink-0 backdrop-blur-md"
        >
          {createElement(icon, {
            className:
              "text-[var(--accent)] w-5 h-5 sm:w-6 sm:h-6 drop-shadow-[0_0_0.5rem_var(--accent-glow)]",
          })}
        </span>

        {/* 3D extruded heading text */}
        <h2 className="heading-3d-text text-[clamp(1.5rem,4.2vw,2.35rem)] leading-[1.12] tracking-[-0.025em] font-[var(--font-heading)] font-bold m-0">
          {title} {accent}
        </h2>
      </div>

      {/* Perspective-tilted 3D glowing shelf / floor line */}
      <span
        aria-hidden="true"
        className="heading-3d-shelf pointer-events-none block w-full rounded-full"
      />
    </div>
  );
}
