import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const CAMERA_FOV = 42;
const IDLE_YAW = 0.0046;
const IDLE_PITCH = 0.0014;
const MAX_MOUSE_SPEED = 0.032;
const TOUCH_DRAG_SENSITIVITY = 0.0075;
const AXIS_LOCK_THRESHOLD = 6;
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const X_AXIS = new THREE.Vector3(1, 0, 0);

function buildSphereVectors(count) {
  if (count <= 0) return [];
  if (count === 1) return [new THREE.Vector3(0, 0, 1)];

  return Array.from({ length: count }, (_, i) => {
    const y = 1 - ((i + 0.5) / count) * 2;
    const ringRadius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;

    return new THREE.Vector3(
      Math.cos(theta) * ringRadius,
      y,
      Math.sin(theta) * ringRadius
    );
  });
}

function computeSphereRadius(count, stageWidth) {
  const isCompact = stageWidth < 520;
  const minR = isCompact ? 86 : 108;
  const maxR = isCompact ? 132 : 235;
  const baseR = isCompact ? 48 : 58;
  const stepR = isCompact ? 20 : 36;

  const idealRadius = Math.round(
    Math.max(minR, Math.min(maxR, baseR + Math.sqrt(Math.max(count, 1)) * stepR))
  );

  // Reserve room on both sides so rounded boxes never cause horizontal overflow
  const sideAllowance = isCompact ? 116 : 164;
  const maxByWidth = Math.max(76, Math.floor((stageWidth - sideAllowance) / 2));
  return Math.min(idealRadius, maxByWidth);
}

function computeSphereLayout(count, totalCount, stageWidth) {
  const isCompact = stageWidth < 520;
  const radius = computeSphereRadius(count, stageWidth);
  const fullRadius = computeSphereRadius(Math.max(totalCount, count), stageWidth);
  // Keep container height locked to the full skill set so filtering never causes layout shift
  const height = Math.round(fullRadius * 2 + (isCompact ? 96 : 124));

  return { radius, height };
}

function getInitialReducedMotion() {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function readThemeColors() {
  if (typeof window === "undefined") {
    return { accent: "#7c6eff", accent2: "#e879f9", isLight: false };
  }
  const styles = window.getComputedStyle(document.documentElement);
  const accent = styles.getPropertyValue("--accent").trim() || "#7c6eff";
  const accent2 = styles.getPropertyValue("--accent2").trim() || "#e879f9";
  const isLight = document.documentElement.getAttribute("data-theme") === "light";
  return { accent, accent2, isLight };
}

function disposeGroupChildren(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else {
        child.material.dispose();
      }
    }
  }
}

export default function SkillSphere({ skills, totalCount, activeLabel }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const itemRefs = useRef([]);

  // Persist Three.js scene/group/orientation across filter changes
  const threeRef = useRef({
    renderer: null,
    scene: null,
    camera: null,
    sphereGroup: null,
    materials: [],
  });
  const quatRef = useRef(new THREE.Quaternion());
  const velocityRef = useRef({ yaw: IDLE_YAW, pitch: IDLE_PITCH });
  const pointerRef = useRef({ active: false, nx: 0, ny: 0 });
  const touchRef = useRef({
    active: false,
    lockAxis: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    inertiaYaw: 0,
  });

  const [stageWidth, setStageWidth] = useState(720);
  const [reducedMotion, setReducedMotion] = useState(getInitialReducedMotion);

  const baseVectors = useMemo(() => buildSphereVectors(skills.length), [skills.length]);
  const { radius, height } = useMemo(
    () => computeSphereLayout(skills.length, totalCount ?? skills.length, stageWidth),
    [skills.length, totalCount, stageWidth]
  );

  // Initialize Three.js renderer, scene, camera & sphere group once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 1, 3000);
    const sphereGroup = new THREE.Group();
    sphereGroup.quaternion.copy(quatRef.current);
    scene.add(sphereGroup);

    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setClearColor(0x000000, 0);
    } catch {
      renderer = null;
    }

    threeRef.current = {
      renderer,
      scene,
      camera,
      sphereGroup,
      materials: [],
    };

    // Sync Three.js colors whenever data-theme toggles
    const themeObserver = new MutationObserver(() => {
      const { accent, accent2, isLight } = readThemeColors();
      const { materials, renderer: r, scene: s, camera: c } = threeRef.current;
      materials.forEach(({ material, role }) => {
        if (role === "wireframe") {
          material.color.set(accent);
          material.opacity = isLight ? 0.16 : 0.14;
        } else if (role === "ring") {
          material.color.set(accent);
          material.opacity = isLight ? 0.22 : 0.18;
        } else if (role === "links") {
          material.color.set(accent);
          material.opacity = isLight ? 0.24 : 0.22;
        } else if (role === "points") {
          material.color.set(accent2);
          material.opacity = isLight ? 0.72 : 0.75;
        }
      });
      if (r && s && c) {
        r.render(s, c);
      }
    });

    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      themeObserver.disconnect();
      disposeGroupChildren(sphereGroup);
      if (renderer) {
        renderer.dispose();
      }
      threeRef.current = {
        renderer: null,
        scene: null,
        camera: null,
        sphereGroup: null,
        materials: [],
      };
    };
  }, []);

  // Observe prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (event) => setReducedMotion(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Measure container width so the sphere scales cleanly on mobile & desktop
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return undefined;

    const updateWidth = (width) => {
      if (width > 0) {
        setStageWidth((prev) => (Math.abs(prev - width) > 2 ? width : prev));
      }
    };

    updateWidth(stageEl.clientWidth || stageEl.getBoundingClientRect().width);

    if (typeof ResizeObserver === "undefined") {
      const onResize = () =>
        updateWidth(stageEl.clientWidth || stageEl.getBoundingClientRect().width);
      window.addEventListener("resize", onResize, { passive: true });
      return () => window.removeEventListener("resize", onResize);
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateWidth(entry.contentRect.width);
      }
    });
    observer.observe(stageEl);

    return () => observer.disconnect();
  }, []);

  // Rebuild Three.js sphere geometry for active filter, run animation loop, and clean up
  useEffect(() => {
    const stageEl = stageRef.current;
    const { renderer, scene, camera, sphereGroup } = threeRef.current;
    if (!stageEl || !scene || !camera || !sphereGroup) return undefined;

    // Trim stale refs if the filtered list shrank
    itemRefs.current.length = skills.length;

    // Size camera & WebGL renderer so 1 world unit === 1 CSS pixel at z = 0
    const safeWidth = Math.max(stageWidth, 240);
    const fovRad = THREE.MathUtils.degToRad(CAMERA_FOV);
    camera.aspect = safeWidth / height;
    camera.position.set(0, 0, (height * 0.5) / Math.tan(fovRad * 0.5));
    camera.updateProjectionMatrix();

    if (renderer) {
      renderer.setSize(safeWidth, height, false);
    }

    // Build theme-aware 3D wireframe globe, orbit rings, constellation links, and vertex dots
    disposeGroupChildren(sphereGroup);
    const { accent, accent2, isLight } = readThemeColors();
    const trackedMaterials = [];

    const icoGeom = new THREE.IcosahedronGeometry(radius * 0.96, 1);
    const wireGeom = new THREE.WireframeGeometry(icoGeom);
    icoGeom.dispose();
    const wireMat = new THREE.LineBasicMaterial({
      color: accent,
      transparent: true,
      opacity: isLight ? 0.16 : 0.14,
      depthWrite: false,
    });
    trackedMaterials.push({ material: wireMat, role: "wireframe" });
    sphereGroup.add(new THREE.LineSegments(wireGeom, wireMat));

    // Delicate orbit rings for stronger 3D volume
    const ringMat = new THREE.LineBasicMaterial({
      color: accent,
      transparent: true,
      opacity: isLight ? 0.22 : 0.18,
      depthWrite: false,
    });
    trackedMaterials.push({ material: ringMat, role: "ring" });

    const ringCurvePoints = [];
    const ringSegments = 64;
    for (let i = 0; i < ringSegments; i += 1) {
      const a = (i / ringSegments) * Math.PI * 2;
      ringCurvePoints.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const equatorGeom = new THREE.BufferGeometry().setFromPoints(ringCurvePoints);
    sphereGroup.add(new THREE.LineLoop(equatorGeom, ringMat));

    const meridianGeom = new THREE.BufferGeometry().setFromPoints(ringCurvePoints);
    const meridianRing = new THREE.LineLoop(meridianGeom, ringMat);
    meridianRing.rotation.x = Math.PI * 0.5;
    meridianRing.rotation.y = Math.PI * 0.2;
    sphereGroup.add(meridianRing);

    // Skill vertex points
    const scaledVertices = baseVectors.map((v) => v.clone().multiplyScalar(radius));
    const pointPositions = new Float32Array(scaledVertices.length * 3);
    scaledVertices.forEach((v, i) => {
      pointPositions[i * 3] = v.x;
      pointPositions[i * 3 + 1] = v.y;
      pointPositions[i * 3 + 2] = v.z;
    });
    const pointsGeom = new THREE.BufferGeometry();
    pointsGeom.setAttribute("position", new THREE.BufferAttribute(pointPositions, 3));
    const pointsMat = new THREE.PointsMaterial({
      color: accent2,
      size: safeWidth < 520 ? 5 : 6.5,
      sizeAttenuation: false,
      transparent: true,
      opacity: isLight ? 0.72 : 0.75,
      depthWrite: false,
    });
    trackedMaterials.push({ material: pointsMat, role: "points" });
    sphereGroup.add(new THREE.Points(pointsGeom, pointsMat));

    // Constellation lines connecting each skill to its nearest neighbors
    if (scaledVertices.length >= 2) {
      const edgeSet = new Set();
      const linkCoords = [];
      const neighborCount = Math.min(2, scaledVertices.length - 1);

      for (let i = 0; i < scaledVertices.length; i += 1) {
        const distances = [];
        for (let j = 0; j < scaledVertices.length; j += 1) {
          if (i === j) continue;
          distances.push({ j, d: scaledVertices[i].distanceToSquared(scaledVertices[j]) });
        }
        distances.sort((a, b) => a.d - b.d);

        for (let k = 0; k < neighborCount; k += 1) {
          const j = distances[k].j;
          const key = i < j ? `${i}-${j}` : `${j}-${i}`;
          if (edgeSet.has(key)) continue;
          edgeSet.add(key);
          const a = scaledVertices[i];
          const b = scaledVertices[j];
          linkCoords.push(a.x, a.y, a.z, b.x, b.y, b.z);
        }
      }

      const linksGeom = new THREE.BufferGeometry();
      linksGeom.setAttribute("position", new THREE.Float32BufferAttribute(linkCoords, 3));
      const linksMat = new THREE.LineBasicMaterial({
        color: accent,
        transparent: true,
        opacity: isLight ? 0.24 : 0.22,
        depthWrite: false,
      });
      trackedMaterials.push({ material: linksMat, role: "links" });
      sphereGroup.add(new THREE.LineSegments(linksGeom, linksMat));
    }

    threeRef.current.materials = trackedMaterials;

    const deltaQuatY = new THREE.Quaternion();
    const deltaQuatX = new THREE.Quaternion();
    const worldVec = new THREE.Vector3();
    const projectedVec = new THREE.Vector3();

    let rafId = null;
    let lastTime = performance.now();
    let cancelled = false;

    const applyFrame = () => {
      sphereGroup.quaternion.copy(quatRef.current);

      if (renderer) {
        renderer.render(scene, camera);
      }

      const items = itemRefs.current;
      const halfW = safeWidth * 0.5;
      const halfH = height * 0.5;
      const invRadius = radius > 0 ? 1 / radius : 1;

      for (let i = 0; i < scaledVertices.length; i += 1) {
        const el = items[i];
        if (!el) continue;

        worldVec.copy(scaledVertices[i]).applyQuaternion(quatRef.current);
        projectedVec.copy(worldVec).project(camera);

        const x = projectedVec.x * halfW;
        const y = -projectedVec.y * halfH;
        const depth = THREE.MathUtils.clamp((worldVec.z * invRadius + 1) * 0.5, 0, 1);
        const scale = 0.58 + depth * 0.54; // 0.58 (back) -> 1.12 (front)
        const opacity = 0.24 + Math.pow(depth, 1.35) * 0.76;
        const zIndex = Math.round(depth * 100);

        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${(x / 16).toFixed(3)}rem, ${(y / 16).toFixed(3)}rem, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.setProperty("--depth", depth.toFixed(3));
      }
    };

    const rotateBy = (dYaw, dPitch) => {
      if (dYaw === 0 && dPitch === 0) return;
      deltaQuatY.setFromAxisAngle(Y_AXIS, dYaw);
      deltaQuatX.setFromAxisAngle(X_AXIS, dPitch);
      quatRef.current.premultiply(deltaQuatY).premultiply(deltaQuatX).normalize();
    };

    const ensureLoop = () => {
      if (cancelled || rafId !== null) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const tick = (now) => {
      if (cancelled) return;
      rafId = null;

      const dtScale = Math.min(3, Math.max(0.2, (now - lastTime) / 16.6667));
      lastTime = now;

      const pointer = pointerRef.current;
      const touch = touchRef.current;
      const vel = velocityRef.current;

      if (touch.active && touch.lockAxis === "x") {
        // Horizontal touch drag rotates directly inside onTouchMove
        vel.yaw = 0;
        vel.pitch = 0;
      } else {
        let targetYaw = 0;
        let targetPitch = 0;

        if (pointer.active) {
          // Speed grows smoothly as the pointer moves away from the centre
          const curve = (v) => v * (0.45 + 0.85 * Math.abs(v));
          targetYaw = curve(pointer.nx) * MAX_MOUSE_SPEED;
          targetPitch = -curve(pointer.ny) * MAX_MOUSE_SPEED;
        } else if (!reducedMotion) {
          targetYaw = IDLE_YAW;
          targetPitch = IDLE_PITCH;
        }

        const ease = 1 - Math.pow(0.88, dtScale);
        vel.yaw += (targetYaw - vel.yaw) * ease;
        vel.pitch += (targetPitch - vel.pitch) * ease;

        // Blend out horizontal touch inertia after release
        if (Math.abs(touch.inertiaYaw) > 0.0001) {
          rotateBy(touch.inertiaYaw * dtScale, 0);
          touch.inertiaYaw *= Math.pow(0.92, dtScale);
        } else {
          touch.inertiaYaw = 0;
        }

        rotateBy(vel.yaw * dtScale, vel.pitch * dtScale);
      }

      applyFrame();

      const shouldContinue =
        !reducedMotion ||
        pointer.active ||
        (touch.active && touch.lockAxis === "x") ||
        Math.abs(vel.yaw) > 0.0002 ||
        Math.abs(vel.pitch) > 0.0002 ||
        Math.abs(touch.inertiaYaw) > 0.0002;

      if (shouldContinue) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        vel.yaw = 0;
        vel.pitch = 0;
        touch.inertiaYaw = 0;
      }
    };

    const onPointerMove = (event) => {
      if (event.pointerType === "touch") return;
      const rect = stageEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nx = THREE.MathUtils.clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      const ny = THREE.MathUtils.clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);

      pointerRef.current.active = true;
      pointerRef.current.nx = nx;
      pointerRef.current.ny = ny;
      ensureLoop();
    };

    const onPointerLeave = (event) => {
      if (event.pointerType === "touch") return;
      pointerRef.current.active = false;
      pointerRef.current.nx = 0;
      pointerRef.current.ny = 0;
      ensureLoop();
    };

    const onTouchStart = (event) => {
      if (event.touches.length !== 1) return;
      const t = event.touches[0];
      touchRef.current = {
        active: true,
        lockAxis: null,
        startX: t.clientX,
        startY: t.clientY,
        lastX: t.clientX,
        inertiaYaw: 0,
      };
      pointerRef.current.active = false;
    };

    const onTouchMove = (event) => {
      const touch = touchRef.current;
      if (!touch.active || event.touches.length !== 1) return;

      const t = event.touches[0];
      const totalDx = Math.abs(t.clientX - touch.startX);
      const totalDy = Math.abs(t.clientY - touch.startY);

      if (touch.lockAxis === null && Math.max(totalDx, totalDy) > AXIS_LOCK_THRESHOLD) {
        touch.lockAxis = totalDx > totalDy ? "x" : "y";
      }

      if (touch.lockAxis === "x") {
        const dx = t.clientX - touch.lastX;
        const dYaw = dx * TOUCH_DRAG_SENSITIVITY;
        rotateBy(dYaw, 0);
        touch.inertiaYaw = dYaw;
        applyFrame();
        ensureLoop();
      }

      touch.lastX = t.clientX;
    };

    const onTouchEnd = () => {
      touchRef.current.active = false;
      touchRef.current.lockAxis = null;
      if (Math.abs(touchRef.current.inertiaYaw) > 0.0002 || !reducedMotion) {
        ensureLoop();
      }
    };

    stageEl.addEventListener("pointermove", onPointerMove, { passive: true });
    stageEl.addEventListener("pointerleave", onPointerLeave, { passive: true });
    stageEl.addEventListener("touchstart", onTouchStart, { passive: true });
    stageEl.addEventListener("touchmove", onTouchMove, { passive: true });
    stageEl.addEventListener("touchend", onTouchEnd, { passive: true });
    stageEl.addEventListener("touchcancel", onTouchEnd, { passive: true });

    // Initial render immediately so there is no flash at the centre
    if (reducedMotion) {
      velocityRef.current.yaw = 0;
      velocityRef.current.pitch = 0;
      touchRef.current.inertiaYaw = 0;
      applyFrame();
    } else {
      applyFrame();
      ensureLoop();
    }

    return () => {
      cancelled = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      stageEl.removeEventListener("pointermove", onPointerMove);
      stageEl.removeEventListener("pointerleave", onPointerLeave);
      stageEl.removeEventListener("touchstart", onTouchStart);
      stageEl.removeEventListener("touchmove", onTouchMove);
      stageEl.removeEventListener("touchend", onTouchEnd);
      stageEl.removeEventListener("touchcancel", onTouchEnd);
      disposeGroupChildren(sphereGroup);
      threeRef.current.materials = [];
    };
  }, [skills, baseVectors, radius, height, stageWidth, reducedMotion]);

  return (
    <div
      className="relative w-full max-w-[48.75rem] mx-auto overflow-hidden [contain:layout_paint] touch-pan-y select-none cursor-grab active:cursor-grabbing"
      ref={stageRef}
      style={{ height: `${height / 16}rem` }}
      aria-label={`${activeLabel} skills 3D sphere`}
    >
      <canvas className="absolute inset-0 w-full h-full block pointer-events-none" ref={canvasRef} aria-hidden="true" />
      <ul className="list-none relative z-[1] w-full h-full m-0 p-0" role="list">
        {skills.map((skill, index) => (
          <li
            className="skill-sphere-item absolute top-1/2 left-1/2 flex flex-col items-center justify-center gap-1 sm:gap-1.5 min-w-[4.5rem] sm:min-w-[5.5rem] max-w-[6.75rem] sm:max-w-[9.125rem] py-2 px-2.5 sm:py-2.5 sm:px-3.5 rounded-xl sm:rounded-[0.875rem] bg-[var(--card)] border border-[var(--border)] text-[var(--text)] text-center backdrop-blur-sm will-change-[transform,opacity] pointer-events-none"
            key={`${skill.category}-${skill.name}`}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
          >
            <i className={`${skill.devicon} text-[1.95rem] leading-none text-[var(--text)]`} aria-hidden="true" />
            <span className="font-[var(--mono)] text-[0.72rem] font-semibold leading-[1.25] text-[var(--text)] break-words">
              {skill.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
