import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function getThemeMode() {
  return document.documentElement.getAttribute("data-theme") === "light"
    ? "light"
    : "dark";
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

function createRoundedRectShape(w, h, r) {
  const hw = w / 2;
  const hh = h / 2;
  const rr = Math.min(r, hw * 0.4, hh * 0.4);
  const s = new THREE.Shape();
  s.moveTo(-hw + rr, -hh);
  s.lineTo(hw - rr, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
  s.lineTo(hw, hh - rr);
  s.quadraticCurveTo(hw, hh, hw - rr, hh);
  s.lineTo(-hw + rr, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
  s.lineTo(-hw, -hh + rr);
  s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
  return s;
}

function drawCodeScreen(ctx, w, h, frameTick) {
  // Editor background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b0918");
  bg.addColorStop(1, "#120f28");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Top IDE tab bar
  ctx.fillStyle = "#161230";
  ctx.fillRect(0, 0, w, 46);
  ctx.fillStyle = "rgba(124,110,255,0.28)";
  ctx.fillRect(0, 45, w, 1.5);

  // Window dots
  const dots = ["#ef4444", "#f59e0b", "#22c55e"];
  dots.forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(26 + i * 22, 23, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });

  // Active tab pill
  ctx.fillStyle = "rgba(124,110,255,0.22)";
  ctx.fillRect(102, 8, 152, 37);
  ctx.fillStyle = "#a78bfa";
  ctx.fillRect(102, 8, 152, 3);
  ctx.font = "600 18px monospace";
  ctx.fillStyle = "#ede9fe";
  ctx.fillText("portfolio.ts", 122, 31);

  // Inactive tab
  ctx.fillStyle = "#8b83b8";
  ctx.fillText("api.service.ts", 280, 31);

  // Subtle left sidebar
  ctx.fillStyle = "rgba(255,255,255,0.03)";
  ctx.fillRect(0, 46, 56, h - 46);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i === 0 ? "#7c6eff" : "rgba(139,131,184,0.35)";
    ctx.fillRect(16, 72 + i * 42, 24, 24);
  }

  // Code lines
  const lines = [
    [
      { t: "01  ", c: "#4c4675" },
      { t: "const ", c: "#e879f9" },
      { t: "engineer ", c: "#67e8f9" },
      { t: "= {", c: "#ede9fe" },
    ],
    [
      { t: "02    ", c: "#4c4675" },
      { t: "name: ", c: "#c4b5fd" },
      { t: '"Sathish P"', c: "#4ade80" },
      { t: ",", c: "#ede9fe" },
    ],
    [
      { t: "03    ", c: "#4c4675" },
      { t: "role: ", c: "#c4b5fd" },
      { t: '"Full Stack Developer"', c: "#4ade80" },
      { t: ",", c: "#ede9fe" },
    ],
    [
      { t: "04    ", c: "#4c4675" },
      { t: "stack: ", c: "#c4b5fd" },
      { t: '["React", "NestJS", "FastAPI"]', c: "#38bdf8" },
      { t: ",", c: "#ede9fe" },
    ],
    [
      { t: "05    ", c: "#4c4675" },
      { t: "cloud: ", c: "#c4b5fd" },
      { t: '["AWS", "Docker", "CI/CD"]', c: "#38bdf8" },
      { t: ",", c: "#ede9fe" },
    ],
    [
      { t: "06    ", c: "#4c4675" },
      { t: "latency: ", c: "#c4b5fd" },
      { t: '"< 100ms"', c: "#f472b6" },
      { t: ",", c: "#ede9fe" },
    ],
    [
      { t: "07    ", c: "#4c4675" },
      { t: "uptime: ", c: "#c4b5fd" },
      { t: '"99.9%"', c: "#4ade80" },
      { t: ",", c: "#ede9fe" },
    ],
    [
      { t: "08  ", c: "#4c4675" },
      { t: "};", c: "#ede9fe" },
    ],
  ];

  // Subtle active line highlight
  const activeLine = Math.floor(frameTick / 2.2) % lines.length;
  ctx.fillStyle = "rgba(124,110,255,0.12)";
  ctx.fillRect(56, 74 + activeLine * 34, w - 56, 32);

  ctx.font = "500 20px monospace";
  lines.forEach((segs, row) => {
    let x = 72;
    const y = 96 + row * 34;
    segs.forEach((s) => {
      ctx.fillStyle = s.c;
      ctx.fillText(s.t, x, y);
      x += ctx.measureText(s.t).width;
    });

    // Blinking cursor on active line
    if (row === activeLine && Math.sin(frameTick * 6) > 0) {
      ctx.fillStyle = "#22d3ee";
      ctx.fillRect(x + 3, y - 18, 10, 22);
    }
  });

  // Mini bottom terminal bar inside IDE
  ctx.fillStyle = "#0e0b22";
  ctx.fillRect(56, h - 84, w - 56, 84);
  ctx.fillStyle = "rgba(34,211,238,0.28)";
  ctx.fillRect(56, h - 84, w - 56, 1.5);
  ctx.font = "500 17px monospace";
  ctx.fillStyle = "#22d3ee";
  ctx.fillText("❯", 76, h - 46);
  ctx.fillStyle = "#ede9fe";
  ctx.fillText("npm run build", 100, h - 46);
  ctx.fillStyle = "#4ade80";
  ctx.fillText("✓ built cleanly · ready to scale", 76, h - 18);
}

function createHoloBadgeTexture(label, sublabel, accentHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 112;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(15, 11, 32, 0.88)";
  ctx.beginPath();
  ctx.roundRect(4, 4, 248, 104, 20);
  ctx.fill();

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.font = "700 30px sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, 24, 52);

  ctx.font = "600 18px monospace";
  ctx.fillStyle = accentHex;
  ctx.fillText(sublabel, 24, 84);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShadowDiscTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  grad.addColorStop(0, "rgba(124,110,255,0.48)");
  grad.addColorStop(0.45, "rgba(34,211,238,0.18)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

export default function HeroLaptop3D() {
  const mountRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(() => !detectWebGL());

  useEffect(() => {
    const container = mountRef.current;
    if (!container || webglFailed) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => setWebglFailed(true));
      return undefined;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 45);
    camera.position.set(0.3, 2.05, 7.6);
    camera.lookAt(0, 0.3, 0);

    // Studio Lighting Rig
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4.5, 6.2, 5.2);
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x22d3ee, 4.8, 16);
    cyanRim.position.set(-3.8, 2.4, 2.4);
    scene.add(cyanRim);

    const violetRim = new THREE.PointLight(0xa855f7, 4.6, 16);
    violetRim.position.set(3.8, 1.4, -1.5);
    scene.add(violetRim);

    const disposables = [];
    const root = new THREE.Group();
    root.position.y = -0.35;
    scene.add(root);

    // Metallic chassis materials (theme synced below)
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x26213d,
      roughness: 0.28,
      metalness: 0.78,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x7c6eff,
      emissive: 0x5b3fd6,
      emissiveIntensity: 0.45,
      roughness: 0.22,
      metalness: 0.6,
    });
    disposables.push(bodyMat, trimMat);

    // 1. Laptop Base Deck (rounded extruded metallic slab)
    const baseShape = createRoundedRectShape(3.55, 2.42, 0.18);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 3,
      curveSegments: 12,
    });
    baseGeo.center();
    baseGeo.rotateX(Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, bodyMat);
    root.add(baseMesh);
    disposables.push(baseGeo);

    // Trackpad recessed plate
    const padGeo = new THREE.BoxGeometry(1.06, 0.02, 0.64);
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x1b1730,
      roughness: 0.22,
      metalness: 0.5,
    });
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(0, 0.082, 0.74);
    root.add(pad);
    disposables.push(padGeo, padMat);

    // Glowing keyboard well + crisp key rows
    const keyGeo = new THREE.BoxGeometry(0.19, 0.032, 0.17);
    const keyMat = new THREE.MeshStandardMaterial({
      color: 0x141026,
      emissive: 0x7c6eff,
      emissiveIntensity: 0.22,
      roughness: 0.45,
      metalness: 0.2,
    });
    const keyHighlightMat = new THREE.MeshStandardMaterial({
      color: 0x1f1940,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.42,
      roughness: 0.35,
    });
    disposables.push(keyGeo, keyMat, keyHighlightMat);

    const rows = 5;
    const cols = 12;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Skip wide spacebar area and render single long spacebar
        if (r === 4 && c >= 4 && c <= 7) continue;
        const k = new THREE.Mesh(
          keyGeo,
          (r === 0 && c === 11) || (r === 2 && c === 11) ? keyHighlightMat : keyMat
        );
        k.position.set(-1.32 + c * 0.24, 0.086, -0.78 + r * 0.235);
        root.add(k);
      }
    }
    const spaceGeo = new THREE.BoxGeometry(0.92, 0.032, 0.17);
    const spaceBar = new THREE.Mesh(spaceGeo, keyHighlightMat);
    spaceBar.position.set(0, 0.086, -0.78 + 4 * 0.235);
    root.add(spaceBar);
    disposables.push(spaceGeo);

    // 2. Open Laptop Lid hinged at the back edge
    const hingeGroup = new THREE.Group();
    hingeGroup.position.set(0, 0.05, -1.2);
    hingeGroup.rotation.x = -0.34; // Sleek natural open screen angle
    root.add(hingeGroup);

    // Hinge bar accent
    const hingeGeo = new THREE.CylinderGeometry(0.055, 0.055, 2.4, 16);
    hingeGeo.rotateZ(Math.PI / 2);
    const hingeMesh = new THREE.Mesh(hingeGeo, trimMat);
    hingeGroup.add(hingeMesh);
    disposables.push(hingeGeo);

    // Lid back shell
    const lidShape = createRoundedRectShape(3.55, 2.26, 0.16);
    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 12,
    });
    lidGeo.center();
    const lidMesh = new THREE.Mesh(lidGeo, bodyMat);
    lidMesh.position.set(0, 1.16, 0);
    hingeGroup.add(lidMesh);
    disposables.push(lidGeo);

    // Subtle neon bezel edge frame
    const bezelPts = lidShape.getPoints(36).map((p) => new THREE.Vector3(p.x * 1.005, p.y * 1.005 + 1.16, 0.062));
    const bezelGeo = new THREE.BufferGeometry().setFromPoints(bezelPts);
    const bezelMat = new THREE.LineBasicMaterial({ color: 0x7c6eff, transparent: true, opacity: 0.72 });
    hingeGroup.add(new THREE.LineLoop(bezelGeo, bezelMat));
    disposables.push(bezelGeo, bezelMat);

    // Live animated code screen CanvasTexture
    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 720;
    screenCanvas.height = 440;
    const screenCtx = screenCanvas.getContext("2d");
    drawCodeScreen(screenCtx, 720, 440, 0);

    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;
    const screenGeo = new THREE.PlaneGeometry(3.26, 1.98);
    const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.set(0, 1.16, 0.064);
    hingeGroup.add(screenMesh);
    disposables.push(screenTex, screenGeo, screenMat);

    // Glowing screen light casting onto keyboard
    const screenLight = new THREE.PointLight(0x7c6eff, 2.8, 5);
    screenLight.position.set(0, 1.15, 0.8);
    hingeGroup.add(screenLight);

    // 3. Floating Holographic UI Chips hovering around the laptop
    const badge1Tex = createHoloBadgeTexture("</>", "FULL STACK", "#22d3ee");
    const badge2Tex = createHoloBadgeTexture("99.9%", "LIVE UPTIME", "#e879f9");
    const badge3Tex = createHoloBadgeTexture("<100ms", "WEBSOCKETS", "#a78bfa");
    disposables.push(badge1Tex, badge2Tex, badge3Tex);

    const makeHoloCard = (tex, x, y, z, ry) => {
      const geo = new THREE.PlaneGeometry(1.18, 0.52);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.y = ry;
      root.add(mesh);
      disposables.push(geo, mat);
      return { mesh, baseY: y };
    };

    const holo1 = makeHoloCard(badge1Tex, -2.05, 1.85, 0.25, 0.35);
    const holo2 = makeHoloCard(badge2Tex, 2.08, 1.35, 0.55, -0.32);
    const holo3 = makeHoloCard(badge3Tex, 1.65, 2.48, -0.65, -0.2);

    // Tiny floating wireframe cube orbiting near the corner
    const cubeGeo = new THREE.BoxGeometry(0.34, 0.34, 0.34);
    const cubeWireGeo = new THREE.WireframeGeometry(cubeGeo);
    cubeGeo.dispose();
    const cubeMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.78 });
    const miniCube = new THREE.LineSegments(cubeWireGeo, cubeMat);
    miniCube.position.set(-1.82, 0.78, 1.15);
    root.add(miniCube);
    disposables.push(cubeWireGeo, cubeMat);

    // 4. Soft glowing shadow disc below the floating laptop
    const shadowTex = createShadowDiscTexture();
    const shadowGeo = new THREE.PlaneGeometry(5.2, 4.2);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
    shadowDisc.position.y = -0.82;
    scene.add(shadowDisc);
    disposables.push(shadowTex, shadowGeo, shadowMat);

    // Theme sync
    const applyTheme = () => {
      const isLight = getThemeMode() === "light";
      ambient.intensity = isLight ? 1.25 : 0.95;
      bodyMat.color.setHex(isLight ? 0xe2e8f0 : 0x26213d);
      bodyMat.roughness = isLight ? 0.34 : 0.28;
      bodyMat.metalness = isLight ? 0.35 : 0.78;
      padMat.color.setHex(isLight ? 0xcbd5e1 : 0x1b1730);
      trimMat.color.setHex(isLight ? 0x5b21b6 : 0x7c6eff);
      bezelMat.color.setHex(isLight ? 0x5b21b6 : 0x7c6eff);
      shadowMat.opacity = isLight ? 0.36 : 0.72;
    };
    applyTheme();

    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const resize = () => {
      const w = container.clientWidth || 460;
      const h = container.clientHeight || 380;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w / 16}rem`;
      renderer.domElement.style.height = `${h / 16}rem`;
      camera.aspect = w / h;
      camera.position.z = w < 380 ? 9.6 : w < 480 ? 8.4 : 7.6;
      camera.updateProjectionMatrix();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Drag-to-orbit + smooth mouse parallax
    let isDragging = false;
    let lastX = 0;
    let userRotY = -0.34;
    let velY = 0;
    let hoverNX = 0;
    let hoverNY = 0;
    let isHovering = false;

    const onPointerDown = (e) => {
      isDragging = true;
      lastX = e.clientX;
      renderer.domElement.style.cursor = "grabbing";
    };
    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      hoverNX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      hoverNY = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      isHovering = true;
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      userRotY += dx * 0.0085;
      velY = dx * 0.002;
      lastX = e.clientX;
    };
    const onPointerUp = () => {
      isDragging = false;
      renderer.domElement.style.cursor = "grab";
    };
    const onPointerLeave = () => {
      isDragging = false;
      isHovering = false;
      renderer.domElement.style.cursor = "grab";
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.style.touchAction = "pan-y";
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let lastDraw = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        velY *= 0.94;
        userRotY += velY;
      }

      const swayY = reducedMotion ? 0 : Math.sin(t * 0.55) * 0.14;
      const targetRotY = userRotY + swayY + (isHovering ? hoverNX * 0.22 : 0);
      const targetRotX = isHovering ? hoverNY * 0.08 : 0;

      root.rotation.y += (targetRotY - root.rotation.y) * 0.09;
      root.rotation.x += (targetRotX - root.rotation.x) * 0.09;
      root.position.y = -0.35 + (reducedMotion ? 0 : Math.sin(t * 1.1) * 0.12);

      if (!reducedMotion) {
        holo1.mesh.position.y = holo1.baseY + Math.sin(t * 1.35) * 0.11;
        holo2.mesh.position.y = holo2.baseY + Math.sin(t * 1.2 + 1.4) * 0.12;
        holo3.mesh.position.y = holo3.baseY + Math.sin(t * 1.05 + 2.8) * 0.1;
        miniCube.rotation.x = t * 0.65;
        miniCube.rotation.y = t * 0.85;
        miniCube.position.y = 0.78 + Math.sin(t * 1.6 + 0.7) * 0.12;

        // Refresh live IDE code animation (~10fps is crisp and ultra lightweight)
        if (t - lastDraw > 0.1) {
          drawCodeScreen(screenCtx, 720, 440, t);
          screenTex.needsUpdate = true;
          lastDraw = t;
        }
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
      window.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglFailed]);

  if (webglFailed) {
    return (
      <div
        className="relative w-full h-[20rem] sm:h-[23.75rem] flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="w-64 h-40 rounded-xl border border-[var(--accent)]/50 bg-[var(--card)] shadow-[0_1.25rem_2.5rem_var(--accent-glow)] flex items-center justify-center font-[var(--mono)] text-[var(--accent)]">
          {"<Sathish P />"}
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[20rem] sm:h-[24.375rem] lg:h-[26.875rem] select-none">
      <div
        ref={mountRef}
        className="w-full h-full [&_canvas]:block"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--glass)] border border-[var(--border)] font-[var(--mono)] text-[0.64rem] text-[var(--text-2)] backdrop-blur-sm whitespace-nowrap">
        <span className="w-1.5 h-1.5 rounded-full bg-[#22d3ee]" />
        Interactive 3D · Drag to rotate
      </div>
    </div>
  );
}
