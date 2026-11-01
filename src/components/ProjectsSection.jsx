import { useState, useCallback, useEffect, useRef } from "react";
import { DATA } from "../data";
import { Folders } from "lucide-react";

const PROJECTS = DATA.projects;
const TOTAL = PROJECTS.length;

export default function ProjectsSection({ sectionRef }) {
  const [active, setActive] = useState(0);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);
  const mouseStartX = useRef(null);
  const isMouseDown = useRef(false);
  const lastWheelTime = useRef(0);

  // Circular rotation: wrapping next & prev (loops from last to first, and first to last)
  const prev = useCallback(() => {
    setActive((curr) => (curr - 1 + TOTAL) % TOTAL);
  }, []);

  const next = useCallback(() => {
    setActive((curr) => (curr + 1) % TOTAL);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [prev, next]);

  // Touch swipe with horizontal dominance check
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const diffX = e.changedTouches[0].clientX - touchStartX.current;
    const diffY = e.changedTouches[0].clientY - touchStartY.current;

    // Only rotate when horizontal swipe is clearly dominant over vertical scroll
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 35) {
      if (diffX < 0) next();
      else prev();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const onTouchCancel = () => {
    touchStartX.current = null;
    touchStartY.current = null;
  };

  // Horizontal wheel scroll (trackpad horizontal swipe / shift+wheel)
  const onWheel = (e) => {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (Math.abs(delta) > 20) {
      const now = Date.now();
      if (now - lastWheelTime.current > 320) {
        if (delta > 0) next();
        else prev();
        lastWheelTime.current = now;
      }
    }
  };

  // Desktop mouse drag to rotate horizontally
  const onMouseDown = (e) => {
    mouseStartX.current = e.clientX;
    isMouseDown.current = true;
  };

  const onMouseUp = (e) => {
    if (!isMouseDown.current || mouseStartX.current === null) return;
    const diffX = e.clientX - mouseStartX.current;
    if (Math.abs(diffX) > 40) {
      if (diffX < 0) next();
      else prev();
    }
    isMouseDown.current = false;
    mouseStartX.current = null;
  };

  const onMouseLeave = () => {
    isMouseDown.current = false;
    mouseStartX.current = null;
  };

  return (
    <section id="projects" className="section" ref={sectionRef}>
      <div className="proj-header-row">
        <h2 className="section-title">
          <Folders /> Featured Projects
        </h2>
      </div>

      {/* Rotating 3D Circular Orbit Stage (Scroll/Swipe/Drag horizontally instead of buttons) */}
      <div
        className="proj-circ-orbit-stage"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchCancel}
        onWheel={onWheel}
        onMouseDown={onMouseDown}
        onMouseMove={(e) => {
          if (isMouseDown.current) e.preventDefault();
        }}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseLeave}
      >
        <div className="proj-circ-cylinder">
          {PROJECTS.map((proj, idx) => {
            // Infinite circular rotation offset: if reach next, first is shown (5 -> 0, 0 -> 5)
            let offset = idx - active;
            if (offset > TOTAL / 2) offset -= TOTAL;
            if (offset < -TOTAL / 2) offset += TOTAL;

            const isActive = offset === 0;

            let posClass = "card-pos-hidden";
            if (offset === 0) posClass = "card-pos-0";
            else if (offset === 1) posClass = "card-pos-1";
            else if (offset === -1) posClass = "card-pos-neg-1";
            else if (offset === 2) posClass = "card-pos-2";
            else if (offset === -2) posClass = "card-pos-neg-2";

            const typeParts = proj.type.split(" · ");
            const categoryTag = typeParts[0];
            const subCategory = typeParts.slice(1).join(" · ");

            return (
              <div
                key={proj.title}
                className={`proj-circ-card ${posClass} ${isActive ? "card-center-active" : "card-orbit-side"}`}
                onClick={() => {
                  if (!isActive) setActive(idx);
                }}
                aria-label={isActive ? proj.title : `Rotate to ${proj.title}`}
              >
                {/* Fixed Card Header */}
                <div className="proj-card-header">
                  <div className="proj-card-top-tags">
                    <span className="proj-category-pill">{categoryTag}</span>
                    {subCategory && (
                      <span className="proj-subcategory-tag">{subCategory}</span>
                    )}
                  </div>
                  <h3 className="proj-circ-name">{proj.title}</h3>
                </div>

                {/* Standard Height Scrollable Inner Body */}
                <div className="proj-circ-scroll-body">
                  <p className="proj-circ-summary">{proj.overview}</p>

                  <ul className="proj-circ-highlights">
                    {proj.tasks.map((task, tIdx) => (
                      <li key={tIdx} className="proj-circ-highlight-item">
                        <span className="proj-bullet-arrow">▸</span>
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="proj-circ-chips">
                    {proj.stack.map((item) => (
                      <span key={item} className="exp-tech-chip">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pagination Dial Indicators (Dots show position and jump on click) */}
      <div className="proj-circ-controls-row">
        <div className="proj-circular-dial">
          {PROJECTS.map((p, i) => (
            <button
              key={p.title}
              type="button"
              className={`proj-dial-dot ${i === active ? "dial-dot--active" : ""}`}
              onClick={() => setActive(i)}
              aria-label={`Go to project 0${i + 1}`}
            >
              <span className="dial-dot-inner" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
