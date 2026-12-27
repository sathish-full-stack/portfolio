import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const CORE_HEIGHT = 5.4;
const CORE_RADIUS = 0.86;
const HALF_H = CORE_HEIGHT / 2;

const STRATA_PALETTE = {
  dark: [
    { core: 0x38bdf8, emissive: 0x0ea5e9, band: 0x7dd3fc }, // Glacial cyan
    { core: 0x8b5cf6, emissive: 0x7c6eff, band: 0xc4b5fd }, // Cosmic violet
    { core: 0xe879f9, emissive: 0xc026d3, band: 0xf5d0fe }, // Aurora magenta
    { core: 0x34d399, emissive: 0x10b981, band: 0xa7f3d0 }, // Arctic emerald
    { core: 0x60a5fa, emissive: 0x3b82f6, band: 0xbfdbfe }, // Ice blue
    { core: 0xf472b6, emissive: 0xdb2777, band: 0xfbcfe8 }, // Rose quartz
  ],
  light: [
    { core: 0x0284c7, emissive: 0x38bdf8, band: 0x7dd3fc },
    { core: 0x5b21b6, emissive: 0x7c3aed, band: 0xa78bfa },
    { core: 0xdb2777, emissive: 0xec4899, band: 0xf472b6 },
    { core: 0x059669, emissive: 0x10b981, band: 0x6ee7b7 },
    { core: 0x2563eb, emissive: 0x60a5fa, band: 0x93c5fd },
    { core: 0xbe185d, emissive: 0xf472b6, band: 0xf9a8d4 },
  ],
};

function getThemeMode() {
  return document.documentElement.getAttribute("data-theme") === "light"
    ? "light"
    : "dark";
}

function getShortYear(period) {
  const match = period.match(/20\d{2}/);
  return match ? match[0] : period;
}

function getShortCompany(company) {
  return company.split(/[\s-]/)[0];
}

function createFrostTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgb(128,128,128)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Horizontal ice striations (drilled core layers)
  for (let y = 0; y < canvas.height; y += 2) {
    const wave =
      Math.sin(y * 0.045) * 18 +
      Math.sin(y * 0.19) * 10 +
      (Math.random() - 0.5) * 26;
    const v = Math.max(40, Math.min(220, Math.round(128 + wave)));
    const alpha = 0.25 + Math.random() * 0.35;
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha})`;
    ctx.fillRect(0, y, canvas.width, 1 + Math.floor(Math.random() * 2));
  }

  // Subtle diagonal crystalline fractures
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  for (let i = 0; i < 24; i++) {
    ctx.lineWidth = 0.7 + Math.random() * 1.1;
    const sx = Math.random() * canvas.width;
    const sy = Math.random() * canvas.height;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + (Math.random() - 0.5) * 90, sy + (Math.random() - 0.5) * 70);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  return tex;
}

function createBubbleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(26, 24, 3, 32, 32, 28);
  grad.addColorStop(0, "rgba(255,255,255,0.95)");
  grad.addColorStop(0.35, "rgba(205,240,255,0.55)");
  grad.addColorStop(0.75, "rgba(140,210,255,0.12)");
  grad.addColorStop(1, "rgba(140,210,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function buildStrataLayout(count) {
  const gap = count > 4 ? 0.1 : 0.06;
  const totalGap = gap * Math.max(0, count - 1);
  const segH = (CORE_HEIGHT - totalGap) / Math.max(1, count);
  return Array.from({ length: count }, (_, idx) => {
    const top = HALF_H - idx * (segH + gap);
    const bottom = top - segH;
    return {
      idx,
      height: segH,
      top,
      bottom,
      centerY: (top + bottom) / 2,
    };
  });
}

function defaultGetTickInfo(item) {
  return {
    title: getShortYear(item.period || ""),
    subtitle: getShortCompany(item.company || ""),
  };
}

function detectWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export default function IceCoreCanvas({
  experiences,
  items,
  activeIdx,
  onSelect,
  getTickInfo = defaultGetTickInfo,
  topLabel = "NOW · 2026",
  bottomLabel = "DEC 2023",
  ariaLabel = "Career core layers",
  idPrefix = "ice",
}) {
  const list = items ?? experiences ?? [];
  const isDense = list.length > 4;
  const mountRef = useRef(null);
  const activeIdxRef = useRef(activeIdx);
  const onSelectRef = useRef(onSelect);
  const [labelYs, setLabelYs] = useState(() => ({
    top: 10,
    bottom: 90,
    items: list.map((_, i) => 18 + i * (64 / Math.max(1, list.length - 1))),
  }));
  const [webglFailed, setWebglFailed] = useState(() => !detectWebGL());

  useEffect(() => {
    activeIdxRef.current = activeIdx;
  }, [activeIdx]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || webglFailed) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0.18, 0.22, 10.2);
    camera.lookAt(0.14, -0.02, 0);

    // Lighting rig for crystalline ice highlights
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.2);
    keyLight.position.set(4.5, 5.5, 5.2);
    scene.add(keyLight);

    const rimLeft = new THREE.PointLight(0x38bdf8, 4.2, 16);
    rimLeft.position.set(-3.6, 2.1, -1.8);
    scene.add(rimLeft);

    const rimRight = new THREE.PointLight(0xa855f7, 3.6, 16);
    rimRight.position.set(3.4, -1.2, 2.2);
    scene.add(rimRight);

    const underGlow = new THREE.PointLight(0x7c6eff, 2.4, 10);
    underGlow.position.set(0, -3.1, 1.2);
    scene.add(underGlow);

    // Group holding the entire drilled ice-core sample
    const coreGroup = new THREE.Group();
    coreGroup.rotation.x = 0.08; // Slight hero tilt to reveal top ice cap
    scene.add(coreGroup);

    const frostTex = createFrostTexture();
    const bubbleTex = createBubbleTexture();
    const strataLayout = buildStrataLayout(list.length);
    const disposables = [frostTex, bubbleTex];

    // Era Strata Slices (each in its own Group so active slice slides out like a card)
    const strataMeshes = [];

    strataLayout.forEach((slot, idx) => {
      const group = new THREE.Group();
      group.position.set(0, slot.centerY, 0);
      coreGroup.add(group);

      const geo = new THREE.CylinderGeometry(
        CORE_RADIUS - 0.06,
        CORE_RADIUS - 0.06,
        slot.height,
        56
      );
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.36,
        transparent: true,
        opacity: 0.52,
        roughness: 0.22,
        metalness: 0.1,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
        bumpMap: frostTex,
        bumpScale: 0.045,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = 2;
      mesh.userData = { stratumIdx: idx };
      group.add(mesh);

      strataMeshes.push({ group, mesh, mat, slot });
      disposables.push(geo, mat);
    });

    // 4. Frozen air bubbles suspended inside the ice core
    const bubbleCount = 240;
    const bubblePositions = new Float32Array(bubbleCount * 3);
    for (let i = 0; i < bubbleCount; i++) {
      const r = Math.sqrt(Math.random()) * (CORE_RADIUS - 0.12);
      const theta = Math.random() * Math.PI * 2;
      bubblePositions[i * 3] = Math.cos(theta) * r;
      bubblePositions[i * 3 + 1] = (Math.random() - 0.5) * (CORE_HEIGHT - 0.2);
      bubblePositions[i * 3 + 2] = Math.sin(theta) * r;
    }
    const bubbleGeo = new THREE.BufferGeometry();
    bubbleGeo.setAttribute("position", new THREE.BufferAttribute(bubblePositions, 3));
    const bubbleMat = new THREE.PointsMaterial({
      map: bubbleTex,
      color: 0xe0f2fe,
      size: 0.068,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const bubbles = new THREE.Points(bubbleGeo, bubbleMat);
    bubbles.renderOrder = 2;
    coreGroup.add(bubbles);
    disposables.push(bubbleGeo, bubbleMat);

    // Sync material tints with portfolio dark/light theme
    let themeMode = getThemeMode();
    const applyTheme = () => {
      themeMode = getThemeMode();
      const palette = STRATA_PALETTE[themeMode];
      if (themeMode === "light") {
        ambient.intensity = 1.15;
        bubbleMat.color.setHex(0x6366f1);
        bubbleMat.opacity = 0.45;
        bubbleMat.blending = THREE.NormalBlending;
      } else {
        ambient.intensity = 0.85;
        bubbleMat.color.setHex(0xe0f2fe);
        bubbleMat.opacity = 0.72;
        bubbleMat.blending = THREE.AdditiveBlending;
      }
      strataMeshes.forEach(({ mat }, idx) => {
        const swatch = palette[idx % palette.length];
        mat.color.setHex(swatch.core);
        mat.emissive.setHex(swatch.emissive);
      });
      bubbleMat.needsUpdate = true;
    };
    applyTheme();

    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // Project 3D strata centers to percentage Y coordinates for side tick labels
    const updateProjectedLabels = () => {
      const projectY = (localY) => {
        const v = new THREE.Vector3(0, localY, 0);
        coreGroup.updateMatrixWorld();
        v.applyMatrix4(coreGroup.matrixWorld);
        v.project(camera);
        return (1 - v.y) * 50;
      };
      setLabelYs({
        top: projectY(HALF_H + 0.04),
        bottom: projectY(-HALF_H - 0.04),
        items: strataLayout.map((s) => projectY(s.centerY)),
      });
    };

    // Fluid sizing
    const resize = () => {
      const w = container.clientWidth || 340;
      const h = container.clientHeight || 460;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w / 16}rem`;
      renderer.domElement.style.height = `${h / 16}rem`;
      camera.aspect = w / h;
      camera.position.z = w < 300 ? 11.2 : 10.2;
      camera.updateProjectionMatrix();
      updateProjectedLabels();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Raycasting & drag interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const hitTargets = strataMeshes.map((s) => s.mesh);
    let isDragging = false;
    let dragMoved = false;
    let lastX = 0;
    let rotVel = 0;
    let userRotY = 0;
    let pointerClientDown = { x: 0, y: 0 };

    const getHitIdx = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) return hits[0].object.userData.stratumIdx;

      // Forgiving vertical band hit check anywhere across the cylinder column
      if (Math.abs(pointer.x) < 0.72) {
        const hitPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        const worldPt = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(hitPlane, worldPt)) {
          let best = null;
          let bestDist = Infinity;
          strataLayout.forEach((s) => {
            const d = Math.abs(worldPt.y - s.centerY);
            if (d < s.height * 0.75 && d < bestDist) {
              bestDist = d;
              best = s.idx;
            }
          });
          return best;
        }
      }
      return null;
    };

    const onPointerDown = (e) => {
      isDragging = true;
      dragMoved = false;
      lastX = e.clientX;
      pointerClientDown = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        if (Math.hypot(e.clientX - pointerClientDown.x, e.clientY - pointerClientDown.y) > 12) {
          dragMoved = true;
        }
        if (dragMoved) {
          userRotY += dx * 0.009;
          rotVel = dx * 0.0022;
        }
        lastX = e.clientX;
        return;
      }
      const hit = getHitIdx(e.clientX, e.clientY);
      renderer.domElement.style.cursor = hit !== null ? "pointer" : "grab";
    };

    const onPointerUp = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (!dragMoved) {
        const hit = getHitIdx(e.clientX, e.clientY);
        if (hit !== null && onSelectRef.current) {
          onSelectRef.current(hit);
        }
      }
    };

    const onPointerLeave = () => {
      if (!isDragging) renderer.domElement.style.cursor = "grab";
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.style.touchAction = "pan-y";
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);

    // Animation loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        if (!reducedMotion) userRotY += 0.0022 + rotVel;
        rotVel *= 0.94;
      }
      coreGroup.rotation.y = userRotY;
      coreGroup.position.y = reducedMotion ? 0 : Math.sin(t * 0.95) * 0.045;

      const focusIdx = activeIdxRef.current;

      const cosY = Math.cos(coreGroup.rotation.y);
      const sinY = Math.sin(coreGroup.rotation.y);
      const toLocalXZ = (wx, wz) => ({
        x: wx * cosY - wz * sinY,
        z: wx * sinY + wz * cosY,
      });

      strataMeshes.forEach(({ group, mat }, idx) => {
        const isActive = idx === focusIdx;

        // Pull the clicked active slice physically out toward the front-right like a drawer/card
        const pullX = isActive ? 0.56 : 0;
        const pullZ = isActive ? 0.28 : 0;
        const localTarget = toLocalXZ(pullX, pullZ);
        const lerpRate = reducedMotion ? 1 : 0.12;

        group.position.x += (localTarget.x - group.position.x) * lerpRate;
        group.position.z += (localTarget.z - group.position.z) * lerpRate;

        const targetScale = isActive ? 1.07 : 0.96;
        group.scale.x += (targetScale - group.scale.x) * lerpRate;
        group.scale.z += (targetScale - group.scale.z) * lerpRate;

        const targetOpacity = isActive ? 0.86 : 0.26;
        const targetEmissive = isActive ? 0.92 : 0.16;
        mat.opacity += (targetOpacity - mat.opacity) * lerpRate;
        mat.emissiveIntensity += (targetEmissive - mat.emissiveIntensity) * lerpRate;
      });

      if (!reducedMotion) {
        bubbles.rotation.y = t * 0.06;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      themeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [list.length, webglFailed]);

  return (
    <div
      className={`ice-core-glow relative w-full flex items-center justify-center max-w-[20rem] sm:max-w-[22.5rem] min-[60.0625rem]:max-w-[26.25rem] h-[28rem] sm:h-[32rem] ${
        isDense ? "min-[60.0625rem]:h-[42.5rem]" : "min-[60.0625rem]:h-[38.75rem]"
      }`}
    >
      {/* Crisp Top Chronology Anchor */}
      {topLabel && (
        <div
          className="absolute left-1/2 -translate-y-1/2 [transform:translate(calc(-50%-5.125rem),-50%)] sm:[transform:translate(calc(-50%-5.75rem),-50%)] min-[60.0625rem]:[transform:translate(calc(-50%-6.875rem),-50%)] inline-flex items-center gap-1.5 font-[var(--mono)] text-[0.6rem] sm:text-[0.66rem] font-bold tracking-[0.08em] text-[var(--text-2)] pointer-events-none whitespace-nowrap z-[2]"
          style={{ top: `${labelYs.top}%` }}
          aria-hidden="true"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] shadow-[0_0_0.5rem_rgba(56,189,248,0.8)]" />
          <span>{topLabel}</span>
        </div>
      )}

      {/* Interactive 3D Ice Core Layers */}
      {!webglFailed ? (
        <div
          ref={mountRef}
          className="relative w-full h-full z-[1] [&_canvas]:block"
          aria-hidden="true"
        />
      ) : (
        <div
          className="w-[8.75rem] h-[22.5rem] rounded-[1.375rem] border border-[#38bdf8]/45 bg-gradient-to-b from-[#38bdf8]/25 via-[#8b5cf6]/22 to-[#e879f9]/20 flex flex-col overflow-hidden z-[1]"
          aria-hidden="true"
        >
          {list.map((item, idx) => {
            const info = getTickInfo(item, idx);
            return (
              <button
                key={`${info.title}-${idx}`}
                type="button"
                className={`flex-1 font-[var(--mono)] text-[0.8rem] font-bold text-[var(--text)] border-b border-white/20 transition-colors ${
                  idx === activeIdx ? "bg-[#38bdf8]/30" : ""
                }`}
                onClick={() => onSelect(idx)}
              >
                {info.title}
              </button>
            );
          })}
        </div>
      )}

      {/* Side Timeline Tick Markers Aligned Directly to 3D Strata */}
      <div className="absolute inset-0 pointer-events-none z-[3]" role="tablist" aria-label={ariaLabel}>
        {list.map((item, idx) => {
          const isActive = idx === activeIdx;
          const yPct = labelYs.items[idx] ?? 50;
          const info = getTickInfo(item, idx);

          return (
            <button
              key={`${info.title}-${idx}`}
              type="button"
              role="tab"
              id={`${idPrefix}-tab-${idx}`}
              aria-selected={isActive}
              aria-controls={`${idPrefix}-panel-${idx}`}
              className={`ice-layer-tone-${idx % 6} absolute left-[calc(50%+2.625rem)] sm:left-[calc(50%+3rem)] min-[60.0625rem]:left-[calc(50%+3.625rem)] inline-flex items-center gap-2 py-1.5 pr-2.5 pl-0 rounded-lg pointer-events-auto text-left cursor-pointer transition-all duration-200 ${
                isActive
                  ? "opacity-100 [transform:translate(1.125rem,-50%)]"
                  : "opacity-70 -translate-y-1/2"
              }`}
              style={{ top: `${yPct}%` }}
              onClick={() => onSelect(idx)}
            >
              <span
                className={`ice-tick-line h-[0.09375rem] rounded-sm transition-all duration-200 ${
                  isActive
                    ? "w-6 sm:w-[2.125rem] bg-[var(--layer-color)] shadow-[0_0_0.625rem_var(--layer-color)]"
                    : "w-4 sm:w-6 bg-[var(--border)]"
                }`}
                aria-hidden="true"
              />
              <span className="flex flex-col leading-[1.2]">
                <span
                  className={`font-[var(--mono)] font-bold ${
                    isDense ? "text-[0.7rem] whitespace-nowrap" : "text-[0.74rem]"
                  } ${isActive ? "text-[var(--layer-color)]" : "text-[var(--text)]"}`}
                >
                  {info.title}
                </span>
                {info.subtitle && (
                  <span
                    className={`font-[var(--mono)] text-[var(--text-2)] ${
                      isDense ? "text-[0.6rem] whitespace-nowrap" : "text-[0.64rem]"
                    }`}
                  >
                    {info.subtitle}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {bottomLabel && (
        <div
          className="absolute left-1/2 -translate-y-1/2 [transform:translate(calc(-50%-5.125rem),-50%)] sm:[transform:translate(calc(-50%-5.75rem),-50%)] min-[60.0625rem]:[transform:translate(calc(-50%-6.875rem),-50%)] inline-flex items-center gap-1.5 font-[var(--mono)] text-[0.6rem] sm:text-[0.66rem] font-bold tracking-[0.08em] text-[var(--text-2)] pointer-events-none whitespace-nowrap z-[2]"
          style={{ top: `${labelYs.bottom}%` }}
          aria-hidden="true"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent2)] shadow-[0_0_0.5rem_var(--accent2)]" />
          <span>{bottomLabel}</span>
        </div>
      )}
    </div>
  );
}
