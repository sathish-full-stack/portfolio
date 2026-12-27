import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  CSS3DRenderer,
  CSS3DObject,
} from "three/examples/jsm/renderers/CSS3DRenderer.js";
import MonitorContent from "./MonitorContent";
import LaptopNav from "./LaptopNav";
import { WORKSTATION_SECTIONS, getSectionMeta } from "./sections";

const MON_W_PX = 1280;
const MON_H_PX = 720;
const MON_SCALE = 0.00595; // 7.616 x 4.284 world units

const LAP_W_PX = 560;
const LAP_H_PX = 350;
const LAP_SCALE = 0.005; // 2.80 x 1.75 world units

const DESK_TOP_Y = 0;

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
  const rr = Math.min(r, hw * 0.45, hh * 0.45);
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

function createKeycapLabelTexture(num, label, colorHex) {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#16112b";
  ctx.fillRect(0, 0, 128, 96);

  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 118, 86);

  ctx.font = "800 38px monospace";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(num, 64, 38);

  ctx.font = "700 18px sans-serif";
  ctx.fillStyle = colorHex;
  ctx.fillText(label.slice(0, 5).toUpperCase(), 64, 72);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRealKeycapTexture(legend, { bg, fg, accent = null, isSmall = false }) {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 96, 96);

  // Subtle sculpted top-dish shading
  const grad = ctx.createRadialGradient(48, 44, 6, 48, 48, 56);
  grad.addColorStop(0, "rgba(255,255,255,0.22)");
  grad.addColorStop(1, "rgba(0,0,0,0.08)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 96);

  if (accent) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 88, 88);
  } else {
    ctx.strokeStyle = "rgba(0,0,0,0.08)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, 94, 94);
  }

  ctx.fillStyle = accent || fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = isSmall
    ? "700 22px sans-serif"
    : legend.length > 2
      ? "700 20px sans-serif"
      : "700 36px sans-serif";
  ctx.fillText(legend, 48, 50);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const REAL_KB_ROWS = [
  [
    { l: "ESC", w: 1, mod: true, code: "Escape" },
    { l: "1", w: 1, code: "1" },
    { l: "2", w: 1, code: "2" },
    { l: "3", w: 1, code: "3" },
    { l: "4", w: 1, code: "4" },
    { l: "5", w: 1, code: "5" },
    { l: "6", w: 1, code: "6" },
    { l: "7", w: 1, code: "7" },
    { l: "8", w: 1, code: "8" },
    { l: "9", w: 1, code: "9" },
    { l: "0", w: 1, code: "0" },
    { l: "-", w: 1, code: "-" },
    { l: "=", w: 1, code: "=" },
    { l: "BKSP", w: 2, mod: true, code: "Backspace" },
  ],
  [
    { l: "TAB", w: 1.5, mod: true, code: "Tab" },
    { l: "Q", w: 1, code: "q" },
    { l: "W", w: 1, code: "w" },
    { l: "E", w: 1, secIdx: 2, code: "e" },
    { l: "R", w: 1, code: "r" },
    { l: "T", w: 1, code: "t" },
    { l: "Y", w: 1, code: "y" },
    { l: "U", w: 1, code: "u" },
    { l: "I", w: 1, code: "i" },
    { l: "O", w: 1, code: "o" },
    { l: "P", w: 1, secIdx: 3, code: "p" },
    { l: "[", w: 1, code: "[" },
    { l: "]", w: 1, code: "]" },
    { l: "\\", w: 1.5, mod: true, code: "\\" },
  ],
  [
    { l: "CAPS", w: 1.75, mod: true, code: "CapsLock" },
    { l: "A", w: 1, code: "a" },
    { l: "S", w: 1, secIdx: 1, code: "s" },
    { l: "D", w: 1, code: "d" },
    { l: "F", w: 1, code: "f" },
    { l: "G", w: 1, code: "g" },
    { l: "H", w: 1, secIdx: 0, code: "h" },
    { l: "J", w: 1, code: "j" },
    { l: "K", w: 1, code: "k" },
    { l: "L", w: 1, code: "l" },
    { l: ";", w: 1, code: ";" },
    { l: "'", w: 1, code: "'" },
    { l: "ENTER", w: 2.25, mod: true, code: "Enter" },
  ],
  [
    { l: "SHIFT", w: 2.25, mod: true, code: "Shift" },
    { l: "Z", w: 1, code: "z" },
    { l: "X", w: 1, secIdx: 4, code: "x" },
    { l: "C", w: 1, secIdx: 5, code: "c" },
    { l: "V", w: 1, code: "v" },
    { l: "B", w: 1, code: "b" },
    { l: "N", w: 1, code: "n" },
    { l: "M", w: 1, code: "m" },
    { l: ",", w: 1, code: "," },
    { l: ".", w: 1, code: "." },
    { l: "/", w: 1, code: "/" },
    { l: "SHIFT", w: 1.75, mod: true, code: "ShiftRight" },
    { l: "↑", w: 1, mod: true, code: "ArrowUp" },
  ],
  [
    { l: "CTRL", w: 1.25, mod: true, code: "Control" },
    { l: "WIN", w: 1.25, mod: true, code: "Meta" },
    { l: "ALT", w: 1.25, mod: true, code: "Alt" },
    { l: "", w: 6.25, mod: false, code: " " },
    { l: "ALT", w: 1, mod: true, code: "AltRight" },
    { l: "FN", w: 1, mod: true, code: "Fn" },
    { l: "←", w: 1, mod: true, code: "ArrowLeft" },
    { l: "↓", w: 1, mod: true, code: "ArrowDown" },
    { l: "→", w: 1, mod: true, code: "ArrowRight" },
  ],
];

function getCameraPreset(viewMode, aspect) {
  const safeAspect = Math.max(aspect || 1.6, 0.45);
  const fovRad = THREE.MathUtils.degToRad(36);
  const tanHalfV = Math.tan(fovRad / 2);
  const tanHalfH = tanHalfV * safeAspect;

  if (viewMode === "monitor") {
    // Exact fit for the 7.96 x 4.64 monitor frame with subtle margin
    const fitW = (8.25 / 2) / tanHalfH;
    const fitH = (5.05 / 2) / tanHalfV;
    const dist = Math.max(fitW, fitH);
    return {
      pos: new THREE.Vector3(1.05, 2.75, -1.05 + dist),
      target: new THREE.Vector3(1.05, 2.75, -1.05),
    };
  }
  if (viewMode === "laptop") {
    const fitW = (3.55 / 2) / tanHalfH;
    const fitH = (2.5 / 2) / tanHalfV;
    const dist = Math.max(fitW, fitH, 3.5);
    return {
      pos: new THREE.Vector3(-4.95 + dist * 0.41, 0.88 + dist * 0.34, 0.68 + dist * 0.85),
      target: new THREE.Vector3(-4.95, 0.88, 0.68),
    };
  }

  // Default Desk View: exact perspective left-to-right & top-to-bottom fit
  // Balances the closer angled laptop on the left against the main monitor on the right
  const targetX = -1.02;
  const targetY = 2.42;
  const targetZ = -0.35;
  const padH = tanHalfH * 0.95;
  const padV = tanHalfV * 0.92;

  const corners = [
    [-6.64, 1.15, 0.88], // laptop lid far-left
    [-5.64, 0.05, 3.15], // laptop base front-left
    [5.03, 2.75, -0.89], // monitor outer right
    [1.05, 5.07, -0.89], // monitor outer top
    [-4.65, 0.02, 2.35], // laptop base front bottom
  ];

  let dist = 0;
  for (const [cx, cy, cz] of corners) {
    const dx = Math.abs(cx - targetX);
    const dy = Math.abs(cy - targetY);
    const dzFwd = cz - targetZ;
    dist = Math.max(dist, dx / padH + dzFwd, dy / padV + dzFwd);
  }

  const camZ = targetZ + dist;
  const camY = targetY + dist * 0.058;
  return {
    pos: new THREE.Vector3(targetX + 0.08, camY, camZ),
    target: new THREE.Vector3(targetX, targetY, targetZ),
  };
}

export default function WorkstationScene({
  activeSection,
  onSelectSection,
  viewMode,
  theme,
  signalToken,
}) {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(() => !detectWebGL());
  const [hasInteracted, setHasInteracted] = useState(false);

  // Persistent DOM elements for CSS3DRenderer portals
  const [screenEls] = useState(() => {
    const mon = document.createElement("div");
    mon.className = "css3d-monitor-root";
    mon.style.width = `${MON_W_PX}px`;
    mon.style.height = `${MON_H_PX}px`;
    mon.style.pointerEvents = "auto";

    const lap = document.createElement("div");
    lap.className = "css3d-laptop-root";
    lap.style.width = `${LAP_W_PX}px`;
    lap.style.height = `${LAP_H_PX}px`;
    lap.style.pointerEvents = "auto";

    return { mon, lap };
  });

  // Refs synced for the animation loop without tearing down WebGL scene
  const activeSectionRef = useRef(activeSection);
  const viewModeRef = useRef(viewMode);
  const onSelectSectionRef = useRef(onSelectSection);
  const themeRef = useRef(theme);
  const signalPulseRef = useRef({ progress: 1.5, color: new THREE.Color(0x7c6eff) });
  const keyPressRef = useRef(Array(WORKSTATION_SECTIONS.length).fill(0));
  const transitionRef = useRef({ active: true, targetPos: new THREE.Vector3(), targetLook: new THREE.Vector3() });

  useEffect(() => {
    activeSectionRef.current = activeSection;
    const meta = getSectionMeta(activeSection);
    signalPulseRef.current.color.setHex(meta.hex);
    signalPulseRef.current.progress = 0;
    const idx = WORKSTATION_SECTIONS.findIndex((s) => s.id === activeSection);
    if (idx >= 0) keyPressRef.current[idx] = 1;
  }, [activeSection, signalToken]);

  useEffect(() => {
    viewModeRef.current = viewMode;
    transitionRef.current.active = true;
  }, [viewMode]);

  useEffect(() => {
    onSelectSectionRef.current = onSelectSection;
  }, [onSelectSection]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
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

    const cssRenderer = new CSS3DRenderer();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.zIndex = "1";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";

    cssRenderer.setSize(width, height);
    cssRenderer.domElement.style.position = "absolute";
    cssRenderer.domElement.style.inset = "0";
    cssRenderer.domElement.style.zIndex = "2";
    cssRenderer.domElement.style.pointerEvents = "none";

    container.appendChild(renderer.domElement);
    container.appendChild(cssRenderer.domElement);

    const scene = new THREE.Scene();
    const cssScene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const initialPreset = getCameraPreset(viewModeRef.current, width / height);
    camera.position.copy(initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.target.copy(initialPreset.target);
    controls.minDistance = 4.2;
    controls.maxDistance = 21;
    controls.minPolarAngle = 0.42;
    controls.maxPolarAngle = Math.PI * 0.492;
    controls.minAzimuthAngle = -Math.PI * 0.36;
    controls.maxAzimuthAngle = Math.PI * 0.36;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.update();

    transitionRef.current.targetPos.copy(initialPreset.pos);
    transitionRef.current.targetLook.copy(initialPreset.target);

    const onControlStart = () => {
      transitionRef.current.active = false;
      setHasInteracted(true);
    };
    controls.addEventListener("start", onControlStart);

    const disposables = [];
    const track = (item) => {
      disposables.push(item);
      return item;
    };

    // === LIGHTING RIG ===
    const ambient = new THREE.AmbientLight(0xdce7ff, 0.72);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xa78bfa, 0x1e1638, 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(5.5, 9.5, 7.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 28;
    const sc = 9;
    keyLight.shadow.camera.left = -sc;
    keyLight.shadow.camera.right = sc;
    keyLight.shadow.camera.top = sc;
    keyLight.shadow.camera.bottom = -sc;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const biasLight = new THREE.PointLight(0x7c6eff, 14, 16, 1.5);
    biasLight.position.set(1.05, 2.75, -2.15);
    scene.add(biasLight);

    const laptopRim = new THREE.PointLight(0x22d3ee, 5.2, 10, 1.6);
    laptopRim.position.set(-4.6, 2.2, 3.0);
    scene.add(laptopRim);

    const rightRim = new THREE.PointLight(0xa855f7, 4.5, 14, 1.5);
    rightRim.position.set(6.2, 3.6, 1.2);
    scene.add(rightRim);

    // === MATERIALS (theme-synced) ===
    const deskMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x161224,
        roughness: 0.42,
        metalness: 0.25,
      })
    );
    const deskEdgeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x262040,
        roughness: 0.35,
        metalness: 0.65,
      })
    );
    const metalMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x27233b,
        roughness: 0.28,
        metalness: 0.82,
      })
    );
    const darkMetalMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x161326,
        roughness: 0.32,
        metalness: 0.72,
      })
    );
    const deskPadMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0e0b1a,
        roughness: 0.82,
        metalness: 0.08,
      })
    );
    const accentGlowMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x7c6eff,
        emissive: 0x7c6eff,
        emissiveIntensity: 1.4,
        roughness: 0.2,
        metalness: 0.4,
      })
    );

    // === 1. STUDIO DESK ===
    const deskShape = createRoundedRectShape(13.8, 5.6, 0.26);
    const deskGeo = track(
      new THREE.ExtrudeGeometry(deskShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 3,
      })
    );
    deskGeo.center();
    deskGeo.rotateX(Math.PI / 2);
    const deskMesh = new THREE.Mesh(deskGeo, deskMat);
    deskMesh.position.set(-0.35, DESK_TOP_Y - 0.14, 0.2);
    deskMesh.receiveShadow = true;
    scene.add(deskMesh);

    // Subtle desk mat beneath monitor stand & laptop
    const matShape = createRoundedRectShape(11.6, 3.35, 0.14);
    const matGeo = track(
      new THREE.ExtrudeGeometry(matShape, {
        depth: 0.025,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      })
    );
    matGeo.center();
    matGeo.rotateX(Math.PI / 2);
    const matMesh = new THREE.Mesh(matGeo, deskPadMat);
    matMesh.position.set(-0.55, DESK_TOP_Y + 0.015, 0.55);
    matMesh.receiveShadow = true;
    scene.add(matMesh);

    // Desk mat glowing rim line
    const matRimPts = matShape
      .getPoints(32)
      .map((p) => new THREE.Vector3(p.x - 0.55, DESK_TOP_Y + 0.032, -p.y + 0.55));
    const matRimGeo = track(new THREE.BufferGeometry().setFromPoints(matRimPts));
    const matRimMat = track(
      new THREE.LineBasicMaterial({ color: 0x7c6eff, transparent: true, opacity: 0.35 })
    );
    scene.add(new THREE.LineLoop(matRimGeo, matRimMat));

    // Sturdy desk legs
    const legGeo = track(new THREE.BoxGeometry(0.18, 4.4, 0.18));
    [
      [-6.5, -2.35, -1.95],
      [5.8, -2.35, -1.95],
      [-6.5, -2.35, 2.35],
      [5.8, -2.35, 2.35],
    ].forEach(([lx, ly, lz]) => {
      const leg = new THREE.Mesh(legGeo, deskEdgeMat);
      leg.position.set(lx, ly, lz);
      scene.add(leg);
    });

    // Subtle glowing floor grid far below
    const grid = new THREE.GridHelper(48, 36, 0x7c6eff, 0x261d4a);
    grid.position.y = -4.55;
    grid.material.opacity = 0.25;
    grid.material.transparent = true;
    scene.add(grid);

    // Ambient floating dust particles
    const particleCount = 140;
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 26;
      pPos[i * 3 + 1] = Math.random() * 9 - 1.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
    }
    const pGeo = track(new THREE.BufferGeometry());
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = track(
      new THREE.PointsMaterial({
        color: 0xa78bfa,
        size: 0.055,
        transparent: true,
        opacity: 0.42,
      })
    );
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // === 2. MAIN ULTRAWIDE MONITOR ===
    const monGroup = new THREE.Group();
    monGroup.position.set(1.05, 0, -1.05);
    scene.add(monGroup);

    const screenWorldW = MON_W_PX * MON_SCALE; // 7.616
    const screenWorldH = MON_H_PX * MON_SCALE; // 4.284
    const bezelPad = 0.17;
    const monOuterW = screenWorldW + bezelPad * 2;
    const monOuterH = screenWorldH + bezelPad * 2;
    const monCenterY = 2.75;

    // Wide beveled stand base resting on desk
    const baseShape = createRoundedRectShape(2.9, 1.38, 0.14);
    const standBaseGeo = track(
      new THREE.ExtrudeGeometry(baseShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      })
    );
    standBaseGeo.center();
    standBaseGeo.rotateX(Math.PI / 2);
    const standBase = new THREE.Mesh(standBaseGeo, metalMat);
    standBase.position.set(0, DESK_TOP_Y + 0.06, -0.05);
    standBase.castShadow = true;
    standBase.receiveShadow = true;
    monGroup.add(standBase);

    // Stand riser column
    const neckGeo = track(new THREE.BoxGeometry(0.46, 2.58, 0.18));
    const neck = new THREE.Mesh(neckGeo, metalMat);
    neck.position.set(0, 1.32, -0.34);
    neck.rotation.x = 0.08;
    neck.castShadow = true;
    monGroup.add(neck);

    // Rear housing body
    const monBodyShape = createRoundedRectShape(monOuterW, monOuterH, 0.18);
    const monBodyGeo = track(
      new THREE.ExtrudeGeometry(monBodyShape, {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 3,
      })
    );
    monBodyGeo.center();
    const monBody = new THREE.Mesh(monBodyGeo, metalMat);
    monBody.position.set(0, monCenterY, 0);
    monBody.castShadow = true;
    monGroup.add(monBody);

    // Dark recessed screen backing plate
    const monBackGeo = track(new THREE.PlaneGeometry(screenWorldW + 0.06, screenWorldH + 0.06));
    const monBackMat = track(new THREE.MeshBasicMaterial({ color: 0x090714 }));
    const monBack = new THREE.Mesh(monBackGeo, monBackMat);
    monBack.position.set(0, monCenterY, 0.111);
    monGroup.add(monBack);

    // 4 Bezel frame lips protruding slightly ahead of the screen
    const lipDepth = 0.065;
    const lipTopGeo = track(new THREE.BoxGeometry(monOuterW, bezelPad, lipDepth));
    const lipTop = new THREE.Mesh(lipTopGeo, darkMetalMat);
    lipTop.position.set(0, monCenterY + screenWorldH / 2 + bezelPad / 2, 0.12);
    monGroup.add(lipTop);

    const lipBotGeo = track(new THREE.BoxGeometry(monOuterW, bezelPad + 0.06, lipDepth));
    const lipBot = new THREE.Mesh(lipBotGeo, darkMetalMat);
    lipBot.position.set(0, monCenterY - screenWorldH / 2 - bezelPad / 2 - 0.03, 0.12);
    monGroup.add(lipBot);

    const lipSideGeo = track(new THREE.BoxGeometry(bezelPad, screenWorldH + 0.02, lipDepth));
    const lipLeft = new THREE.Mesh(lipSideGeo, darkMetalMat);
    lipLeft.position.set(-screenWorldW / 2 - bezelPad / 2, monCenterY, 0.12);
    monGroup.add(lipLeft);

    const lipRight = new THREE.Mesh(lipSideGeo, darkMetalMat);
    lipRight.position.set(screenWorldW / 2 + bezelPad / 2, monCenterY, 0.12);
    monGroup.add(lipRight);

    // Bottom chin glowing LED strip + power indicator
    const chinLedGeo = track(new THREE.BoxGeometry(2.6, 0.032, 0.025));
    const chinLed = new THREE.Mesh(chinLedGeo, accentGlowMat);
    chinLed.position.set(0, monCenterY - screenWorldH / 2 - bezelPad - 0.01, 0.155);
    monGroup.add(chinLed);

    // Rear bias light bar behind monitor
    const biasBarGeo = track(new THREE.BoxGeometry(monOuterW * 0.72, 0.12, 0.05));
    const biasBar = new THREE.Mesh(biasBarGeo, accentGlowMat);
    biasBar.position.set(0, monCenterY, -0.14);
    monGroup.add(biasBar);

    // Invisible anchor marking exact center & orientation for CSS3D monitor screen
    const monAnchor = new THREE.Object3D();
    monAnchor.position.set(0, monCenterY, 0.118);
    monGroup.add(monAnchor);

    // CSS3D Monitor Object
    const cssMonObj = new CSS3DObject(screenEls.mon);
    cssMonObj.scale.setScalar(MON_SCALE);
    cssScene.add(cssMonObj);

    // === 3. CONTROLLER LAPTOP (foreground-left) ===
    const lapGroup = new THREE.Group();
    lapGroup.position.set(-4.65, DESK_TOP_Y + 0.03, 1.48);
    lapGroup.rotation.y = 0.44;
    scene.add(lapGroup);

    const lapW = 3.22;
    const lapD = 2.18;
    const lapBaseShape = createRoundedRectShape(lapW, lapD, 0.16);
    const lapBaseGeo = track(
      new THREE.ExtrudeGeometry(lapBaseShape, {
        depth: 0.11,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 3,
      })
    );
    lapBaseGeo.center();
    lapBaseGeo.rotateX(Math.PI / 2);
    const lapBase = new THREE.Mesh(lapBaseGeo, metalMat);
    lapBase.position.set(0, 0.075, 0);
    lapBase.castShadow = true;
    lapBase.receiveShadow = true;
    lapGroup.add(lapBase);

    // Trackpad plate
    const padGeo = track(new THREE.BoxGeometry(0.95, 0.015, 0.56));
    const padMesh = new THREE.Mesh(padGeo, darkMetalMat);
    padMesh.position.set(0, 0.15, 0.68);
    lapGroup.add(padMesh);

    // Standard backlit keyboard keys (rows 1..4)
    const smallKeyGeo = track(new THREE.BoxGeometry(0.18, 0.035, 0.17));
    const smallKeyMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x161228,
        emissive: 0x7c6eff,
        emissiveIntensity: 0.18,
        roughness: 0.42,
        metalness: 0.25,
      })
    );
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 11; c++) {
        if (r === 3 && c >= 3 && c <= 7) continue;
        const k = new THREE.Mesh(smallKeyGeo, smallKeyMat);
        k.position.set(-1.12 + c * 0.224, 0.158, -0.34 + r * 0.22);
        lapGroup.add(k);
      }
    }
    const spaceGeo = track(new THREE.BoxGeometry(1.06, 0.035, 0.17));
    const spaceBar = new THREE.Mesh(spaceGeo, smallKeyMat);
    spaceBar.position.set(0, 0.158, -0.34 + 3 * 0.22);
    lapGroup.add(spaceBar);

    // Clickable physical 3D navigation shortcut keys (1..6) on the laptop top row!
    const navKeyMeshes = [];
    const navKeyMats = [];
    const navKeyBaseY = 0.172;
    const navKeyGeo = track(new THREE.BoxGeometry(0.39, 0.06, 0.28));

    WORKSTATION_SECTIONS.forEach((sec, idx) => {
      const capTex = track(createKeycapLabelTexture(sec.keyNum, sec.label, sec.color));
      const sideMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x1d1735,
          emissive: sec.hex,
          emissiveIntensity: 0.35,
          roughness: 0.3,
          metalness: 0.4,
        })
      );
      const topMat = track(
        new THREE.MeshStandardMaterial({
          map: capTex,
          emissive: sec.hex,
          emissiveIntensity: 0.28,
          roughness: 0.25,
        })
      );
      const keyMesh = new THREE.Mesh(navKeyGeo, [
        sideMat,
        sideMat,
        topMat,
        sideMat,
        sideMat,
        sideMat,
      ]);
      keyMesh.position.set(-1.125 + idx * 0.45, navKeyBaseY, -0.72);
      keyMesh.userData = { sectionId: sec.id, keyIndex: idx };
      lapGroup.add(keyMesh);
      navKeyMeshes.push(keyMesh);
      navKeyMats.push({ sideMat, topMat });
    });

    // Hinged Laptop Lid
    const hingeGroup = new THREE.Group();
    hingeGroup.position.set(0, 0.12, -1.07);
    hingeGroup.rotation.x = -0.32;
    lapGroup.add(hingeGroup);

    const hingeGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 2.35, 16));
    hingeGeo.rotateZ(Math.PI / 2);
    const hingeMesh = new THREE.Mesh(hingeGeo, accentGlowMat);
    hingeGroup.add(hingeMesh);

    const lapScreenW = LAP_W_PX * LAP_SCALE; // 2.80
    const lapScreenH = LAP_H_PX * LAP_SCALE; // 1.75
    const lapOuterW = lapScreenW + 0.3;
    const lapOuterH = lapScreenH + 0.28;
    const lidCenterY = lapOuterH / 2 + 0.04;

    const lidShape = createRoundedRectShape(lapOuterW, lapOuterH, 0.14);
    const lidGeo = track(
      new THREE.ExtrudeGeometry(lidShape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 3,
      })
    );
    lidGeo.center();
    const lidMesh = new THREE.Mesh(lidGeo, metalMat);
    lidMesh.position.set(0, lidCenterY, 0);
    lidMesh.castShadow = true;
    hingeGroup.add(lidMesh);

    // Subtle glowing lid bezel rim
    const lidRimPts = lidShape
      .getPoints(32)
      .map((p) => new THREE.Vector3(p.x, p.y + lidCenterY, 0.062));
    const lidRimGeo = track(new THREE.BufferGeometry().setFromPoints(lidRimPts));
    const lidRimMat = track(
      new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.65 })
    );
    hingeGroup.add(new THREE.LineLoop(lidRimGeo, lidRimMat));

    // Anchor for CSS3D Laptop Nav Screen
    const lapAnchor = new THREE.Object3D();
    lapAnchor.position.set(0, lidCenterY, 0.064);
    hingeGroup.add(lapAnchor);

    // CSS3D Laptop Object
    const cssLapObj = new CSS3DObject(screenEls.lap);
    cssLapObj.scale.setScalar(LAP_SCALE);
    cssScene.add(cssLapObj);

    // === 4. GLOWING SIGNAL CONDUIT (Laptop -> Monitor) ===
    const signalCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.35, DESK_TOP_Y + 0.04, 0.82),
      new THREE.Vector3(-2.15, DESK_TOP_Y + 0.04, 0.12),
      new THREE.Vector3(-0.65, DESK_TOP_Y + 0.04, -0.45),
      new THREE.Vector3(0.65, DESK_TOP_Y + 0.04, -0.92),
    ]);
    const conduitGeo = track(new THREE.TubeGeometry(signalCurve, 44, 0.024, 8, false));
    const conduitMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x7c6eff,
        transparent: true,
        opacity: 0.35,
      })
    );
    scene.add(new THREE.Mesh(conduitGeo, conduitMat));

    // Traveling signal pulse orb (laptop -> monitor)
    const pulseGeo = track(new THREE.SphereGeometry(0.085, 14, 14));
    const pulseMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x22d3ee,
        transparent: true,
        opacity: 0,
      })
    );
    const pulseOrb = new THREE.Mesh(pulseGeo, pulseMat);
    scene.add(pulseOrb);

    // === 5. CUSTOM 65% MECHANICAL KEYBOARD & MATCHING WIRELESS MOUSE ===
    const deskKbGroup = new THREE.Group();
    deskKbGroup.position.set(0.95, DESK_TOP_Y + 0.04, 0.96);
    deskKbGroup.rotation.x = 0.095; // Subtle real typing incline toward viewer
    scene.add(deskKbGroup);

    const keyUnit = 0.222; // 15u * 0.222 = 3.33 inner keybed width
    const kbW = 3.62;
    const kbD = 1.32;
    const kbShape = createRoundedRectShape(kbW, kbD, 0.09);
    const kbGeo = track(
      new THREE.ExtrudeGeometry(kbShape, {
        depth: 0.115,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 3,
      })
    );
    kbGeo.center();
    kbGeo.rotateX(Math.PI / 2);

    const kbCaseMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe6e3f0, // Sleek pearl-white mechanical case (pops on dark desk mat)
        roughness: 0.34,
        metalness: 0.24,
      })
    );
    const kbBody = new THREE.Mesh(kbGeo, kbCaseMat);
    kbBody.position.set(0, 0.074, 0);
    kbBody.castShadow = true;
    kbBody.receiveShadow = true;
    deskKbGroup.add(kbBody);

    // Subtle RGB backlit plate shining between every keycap gap!
    const kbBacklightMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x7c6eff,
        transparent: true,
        opacity: 0.72,
      })
    );
    const kbPlateGeo = track(new THREE.PlaneGeometry(kbW - 0.2, kbD - 0.18));
    kbPlateGeo.rotateX(-Math.PI / 2);
    const kbPlate = new THREE.Mesh(kbPlateGeo, kbBacklightMat);
    kbPlate.position.set(0, 0.149, 0);
    deskKbGroup.add(kbPlate);

    // Subtle RGB underglow rim beneath mechanical keyboard
    const kbGlowPts = kbShape
      .getPoints(28)
      .map((p) => new THREE.Vector3(p.x, 0.018, p.y));
    const kbGlowGeo = track(new THREE.BufferGeometry().setFromPoints(kbGlowPts));
    const kbGlowMat = track(
      new THREE.LineBasicMaterial({ color: 0x7c6eff, transparent: true, opacity: 0.8 })
    );
    deskKbGroup.add(new THREE.LineLoop(kbGlowGeo, kbGlowMat));

    // Shared keycap side materials (classic pearl alpha + lavender-slate modifiers)
    const kbKeyMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf4f2fa,
        emissive: 0x7c6eff,
        emissiveIntensity: 0.08,
        roughness: 0.42,
        metalness: 0.06,
      })
    );
    const kbModSideMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xcbc4e0,
        emissive: 0x7c6eff,
        emissiveIntensity: 0.08,
        roughness: 0.42,
        metalness: 0.08,
      })
    );

    const typingKeys = [];
    const keyCodeIndexMap = new Map();
    const typingKeyBaseY = 0.175;
    const deskNavKeyMeshes = new Array(WORKSTATION_SECTIONS.length);
    const deskNavKeyMats = new Array(WORKSTATION_SECTIONS.length);
    const deskNavKeyBaseY = 0.177;

    const rowCount = REAL_KB_ROWS.length;
    const rowSpacing = 0.214;
    const startZ = -((rowCount - 1) * rowSpacing) / 2;

    REAL_KB_ROWS.forEach((row, rIdx) => {
      let xCursor = -(15 * keyUnit) / 2;
      const zPos = startZ + rIdx * rowSpacing;

      row.forEach((keyDef) => {
        const kw = keyDef.w * keyUnit - 0.024;
        const kd = rowSpacing - 0.028;
        const cx = xCursor + (keyDef.w * keyUnit) / 2;
        xCursor += keyDef.w * keyUnit;

        const isNav = typeof keyDef.secIdx === "number";
        const sec = isNav ? WORKSTATION_SECTIONS[keyDef.secIdx] : null;

        const geo = track(new THREE.BoxGeometry(kw, isNav ? 0.056 : 0.052, kd));
        const capTex = track(
          createRealKeycapTexture(keyDef.l, {
            bg: keyDef.mod ? "#d4cee6" : "#f5f3fb",
            fg: "#271f48",
            accent: isNav ? sec.color : null,
            isSmall: keyDef.l.length >= 4,
          })
        );

        if (isNav) {
          const sideMat = track(
            new THREE.MeshStandardMaterial({
              color: 0xe9e5f7,
              emissive: sec.hex,
              emissiveIntensity: 0.22,
              roughness: 0.36,
              metalness: 0.12,
            })
          );
          const topMat = track(
            new THREE.MeshStandardMaterial({
              map: capTex,
              emissive: sec.hex,
              emissiveIntensity: 0.16,
              roughness: 0.34,
            })
          );
          const mesh = new THREE.Mesh(geo, [
            sideMat,
            sideMat,
            topMat,
            sideMat,
            sideMat,
            sideMat,
          ]);
          mesh.position.set(cx, deskNavKeyBaseY, zPos);
          mesh.userData = { sectionId: sec.id, keyIndex: keyDef.secIdx };
          deskKbGroup.add(mesh);
          deskNavKeyMeshes[keyDef.secIdx] = mesh;
          deskNavKeyMats[keyDef.secIdx] = { sideMat, topMat };
        } else {
          const sideMat = keyDef.mod ? kbModSideMat : kbKeyMat;
          const topMat = track(
            new THREE.MeshStandardMaterial({
              map: capTex,
              roughness: 0.38,
              metalness: 0.04,
            })
          );
          const mesh = new THREE.Mesh(geo, [
            sideMat,
            sideMat,
            topMat,
            sideMat,
            sideMat,
            sideMat,
          ]);
          mesh.position.set(cx, typingKeyBaseY, zPos);
          deskKbGroup.add(mesh);
          const tIdx = typingKeys.length;
          typingKeys.push(mesh);
          if (keyDef.code) {
            keyCodeIndexMap.set(keyDef.code.toLowerCase(), tIdx);
          }
        }
      });
    });

    // Braided keyboard cable running cleanly behind the monitor stand + pulse orb
    const kbCableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.95, DESK_TOP_Y + 0.055, 0.30),
      new THREE.Vector3(0.95, DESK_TOP_Y + 0.04, -0.18),
      new THREE.Vector3(1.05, DESK_TOP_Y + 0.04, -0.82),
    ]);
    const kbCableGeo = track(new THREE.TubeGeometry(kbCableCurve, 28, 0.022, 8, false));
    scene.add(new THREE.Mesh(kbCableGeo, conduitMat));

    const kbPulseOrb = new THREE.Mesh(pulseGeo, pulseMat);
    scene.add(kbPulseOrb);

    // Matching Pearl-White Ergonomic Wireless Mouse right beside the keyboard
    const mouseGroup = new THREE.Group();
    mouseGroup.position.set(3.52, DESK_TOP_Y + 0.036, 1.02);
    mouseGroup.rotation.y = -0.06;
    scene.add(mouseGroup);

    const mouseShellMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xeceaf4,
        roughness: 0.32,
        metalness: 0.14,
      })
    );
    const mouseBodyGeo = track(
      new THREE.SphereGeometry(0.45, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.54)
    );
    mouseBodyGeo.scale(0.82, 0.58, 1.38);
    const mouseBody = new THREE.Mesh(mouseBodyGeo, mouseShellMat);
    mouseBody.position.set(0, 0.02, 0);
    mouseBody.castShadow = true;
    mouseBody.receiveShadow = true;
    mouseBody.userData = { isMouse: true };
    mouseGroup.add(mouseBody);

    // Glowing RGB base ring under mouse
    const mouseRingGeo = track(new THREE.TorusGeometry(0.35, 0.014, 10, 32));
    mouseRingGeo.rotateX(Math.PI / 2);
    mouseRingGeo.scale(1.02, 1, 1.62);
    const mouseRing = new THREE.Mesh(mouseRingGeo, accentGlowMat);
    mouseRing.position.set(0, 0.015, 0);
    mouseGroup.add(mouseRing);

    // Crisp left / right button seam + dark metallic scroll wheel
    const seamGeo = track(new THREE.BoxGeometry(0.014, 0.065, 0.34));
    const seamMesh = new THREE.Mesh(seamGeo, darkMetalMat);
    seamMesh.position.set(0, 0.24, -0.22);
    mouseGroup.add(seamMesh);

    const wheelGeo = track(new THREE.CylinderGeometry(0.046, 0.046, 0.048, 16));
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMesh = new THREE.Mesh(wheelGeo, accentGlowMat);
    wheelMesh.position.set(0, 0.252, -0.23);
    wheelMesh.userData = { isMouse: true };
    mouseGroup.add(wheelMesh);

    const clickableMeshes = [...navKeyMeshes, ...deskNavKeyMeshes, mouseBody, wheelMesh];

    // Live exact-key typing animation so pressing real keys depresses the matching 3D keycap!
    const typingRipple = new Array(typingKeys.length).fill(0);
    const onGlobalKeyPress = (e) => {
      if (e.repeat) return;
      const matchIdx = WORKSTATION_SECTIONS.findIndex(
        (s) => s.keyNum === e.key.toUpperCase()
      );
      if (matchIdx >= 0) {
        keyPressRef.current[matchIdx] = 1;
        return;
      }
      const mapped = keyCodeIndexMap.get(e.key.toLowerCase());
      if (typeof mapped === "number") {
        typingRipple[mapped] = 1;
      } else if (typingKeys.length > 0) {
        typingRipple[Math.floor(Math.random() * typingKeys.length)] = 0.7;
      }
    };
    window.addEventListener("keydown", onGlobalKeyPress);

    // === THEME SYNC ===
    const applyTheme = () => {
      const isLight = getThemeMode() === "light";
      ambient.intensity = isLight ? 1.15 : 0.72;
      hemi.color.setHex(isLight ? 0xffffff : 0xa78bfa);
      hemi.groundColor.setHex(isLight ? 0xd8d0f5 : 0x1e1638);
      deskMat.color.setHex(isLight ? 0xe9e5f6 : 0x161224);
      deskEdgeMat.color.setHex(isLight ? 0xc8c0e6 : 0x262040);
      metalMat.color.setHex(isLight ? 0xd6d2e8 : 0x27233b);
      metalMat.metalness = isLight ? 0.38 : 0.82;
      metalMat.roughness = isLight ? 0.35 : 0.28;
      darkMetalMat.color.setHex(isLight ? 0xb4add4 : 0x161326);
      deskPadMat.color.setHex(isLight ? 0xcfc9e6 : 0x0e0b1a);
      monBackMat.color.setHex(isLight ? 0xfaf8ff : 0x090714);
      kbCaseMat.color.setHex(isLight ? 0x2b2544 : 0xe6e3f0);
      mouseShellMat.color.setHex(isLight ? 0x2d2747 : 0xeceaf4);
      grid.material.opacity = isLight ? 0.14 : 0.25;
      pMat.opacity = isLight ? 0.22 : 0.42;
      pMat.color.setHex(isLight ? 0x5b21b6 : 0xa78bfa);
    };
    applyTheme();

    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    // === RAYCASTING FOR 3D LAPTOP KEYS, DESK KEYBOARD KEYS & MOUSE ===
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    let hoveredKeyIdx = -1;
    let hoveredMouse = false;
    let mouseClickDip = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e) => {
      updatePointer(e);
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        hoveredMouse = Boolean(data.isMouse);
        hoveredKeyIdx = typeof data.keyIndex === "number" ? data.keyIndex : -1;
        renderer.domElement.style.cursor = "pointer";
      } else {
        hoveredKeyIdx = -1;
        hoveredMouse = false;
        renderer.domElement.style.cursor = "grab";
      }
    };

    const onPointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e) => {
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (dist > 6) return; // User was orbiting, not clicking
      updatePointer(e);
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.isMouse) {
          mouseClickDip = 1;
          const cur = WORKSTATION_SECTIONS.findIndex(
            (s) => s.id === activeSectionRef.current
          );
          const next = WORKSTATION_SECTIONS[(cur + 1) % WORKSTATION_SECTIONS.length];
          onSelectSectionRef.current?.(next.id);
        } else if (data.sectionId) {
          onSelectSectionRef.current?.(data.sectionId);
        }
      }
    };

    renderer.domElement.style.cursor = "grab";
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointerup", onPointerUp);

    // === RESIZE HANDLER ===
    const resize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      cssRenderer.setSize(w, h);
      const preset = getCameraPreset(viewModeRef.current, w / h);
      transitionRef.current.targetPos.copy(preset.pos);
      transitionRef.current.targetLook.copy(preset.target);
      transitionRef.current.active = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // === ANIMATION LOOP ===
    let rafId = 0;
    const clock = new THREE.Clock();
    const tmpScale = new THREE.Vector3();
    const activeColor = new THREE.Color();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      const meta = getSectionMeta(activeSectionRef.current);
      activeColor.setHex(meta.hex);

      // Smoothly tint LEDs & bias lighting to active section
      accentGlowMat.color.lerp(activeColor, 0.08);
      accentGlowMat.emissive.lerp(activeColor, 0.08);
      biasLight.color.lerp(activeColor, 0.08);
      lidRimMat.color.lerp(activeColor, 0.08);
      matRimMat.color.lerp(activeColor, 0.08);
      conduitMat.color.lerp(activeColor, 0.08);
      kbGlowMat.color.lerp(activeColor, 0.08);
      kbBacklightMat.color.lerp(activeColor, 0.08);
      kbKeyMat.emissive.lerp(activeColor, 0.05);
      kbModSideMat.emissive.lerp(activeColor, 0.05);

      // Subtle traveling light pulses along both laptop & desk keyboard cables -> monitor
      if (signalPulseRef.current.progress < 1) {
        signalPulseRef.current.progress = Math.min(
          1,
          signalPulseRef.current.progress + dt * 2.1
        );
        const p = signalPulseRef.current.progress;
        signalCurve.getPointAt(p, pulseOrb.position);
        kbCableCurve.getPointAt(p, kbPulseOrb.position);
        pulseMat.color.copy(signalPulseRef.current.color);
        pulseMat.opacity = Math.sin(p * Math.PI) * 0.95;
        const s = 0.75 + Math.sin(p * Math.PI) * 0.7;
        pulseOrb.scale.setScalar(s);
        kbPulseOrb.scale.setScalar(s * 0.9);
      } else {
        pulseMat.opacity = 0;
      }

      // Physical 3D keycap spring depression & active/hover glow (laptop + desk keyboard)
      WORKSTATION_SECTIONS.forEach((sec, idx) => {
        const isActive = sec.id === activeSectionRef.current;
        const isHover = idx === hoveredKeyIdx;
        keyPressRef.current[idx] *= 0.84;
        const dip = keyPressRef.current[idx] * 0.032 + (isActive ? 0.012 : 0);
        navKeyMeshes[idx].position.y = navKeyBaseY - dip;
        deskNavKeyMeshes[idx].position.y = deskNavKeyBaseY - dip * 1.15;

        const targetSideGlow = isActive ? 1.55 : isHover ? 0.95 : 0.25;
        const targetTopGlow = isActive ? 0.72 : isHover ? 0.45 : 0.14;
        navKeyMats[idx].sideMat.emissiveIntensity +=
          (targetSideGlow - navKeyMats[idx].sideMat.emissiveIntensity) * 0.16;
        navKeyMats[idx].topMat.emissiveIntensity +=
          (targetTopGlow - navKeyMats[idx].topMat.emissiveIntensity) * 0.16;
        deskNavKeyMats[idx].sideMat.emissiveIntensity +=
          (targetSideGlow - deskNavKeyMats[idx].sideMat.emissiveIntensity) * 0.16;
        deskNavKeyMats[idx].topMat.emissiveIntensity +=
          (targetTopGlow - deskNavKeyMats[idx].topMat.emissiveIntensity) * 0.16;
      });

      // Live typing ripple decay on standard mechanical keyboard keys
      for (let i = 0; i < typingKeys.length; i++) {
        if (typingRipple[i] > 0.01) {
          typingRipple[i] *= 0.8;
          typingKeys[i].position.y = typingKeyBaseY - typingRipple[i] * 0.032;
        } else {
          typingKeys[i].position.y = typingKeyBaseY;
        }
      }

      // Subtle mouse click dip & hover feedback
      mouseClickDip *= 0.8;
      mouseBody.position.y = 0.02 - mouseClickDip * 0.018;
      wheelMesh.position.y = 0.265 - mouseClickDip * 0.014;
      mouseRing.scale.setScalar(hoveredMouse ? 1.04 : 1);

      // Camera preset smooth glide
      if (transitionRef.current.active) {
        const preset = getCameraPreset(viewModeRef.current, camera.aspect);
        transitionRef.current.targetPos.copy(preset.pos);
        transitionRef.current.targetLook.copy(preset.target);
        camera.position.lerp(transitionRef.current.targetPos, 0.075);
        controls.target.lerp(transitionRef.current.targetLook, 0.075);
        if (
          camera.position.distanceTo(transitionRef.current.targetPos) < 0.03 &&
          controls.target.distanceTo(transitionRef.current.targetLook) < 0.03
        ) {
          transitionRef.current.active = false;
        }
      }

      // Subtle ambient particle drift
      particles.rotation.y = t * 0.015;

      controls.update();
      scene.updateMatrixWorld(true);

      // Lock CSS3D screen planes exactly to WebGL hardware anchors
      monAnchor.matrixWorld.decompose(
        cssMonObj.position,
        cssMonObj.quaternion,
        tmpScale
      );
      cssMonObj.scale.setScalar(MON_SCALE);

      lapAnchor.matrixWorld.decompose(
        cssLapObj.position,
        cssLapObj.quaternion,
        tmpScale
      );
      cssLapObj.scale.setScalar(LAP_SCALE);

      renderer.render(scene, camera);
      cssRenderer.render(cssScene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      themeObserver.disconnect();
      controls.removeEventListener("start", onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onGlobalKeyPress);
      disposables.forEach((d) => d.dispose?.());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      if (cssRenderer.domElement.parentNode === container) {
        container.removeChild(cssRenderer.domElement);
      }
    };
  }, [webglFailed, screenEls]);

  if (webglFailed) {
    return (
      <div className="w-full h-screen flex flex-col items-center justify-center p-4 bg-[var(--bg)] gap-4">
        <div className="w-full max-w-[1280px] max-h-[75vh] overflow-auto rounded-xl shadow-2xl">
          <MonitorContent
            activeSection={activeSection}
            onSelectSection={onSelectSection}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={containerRef} className="absolute inset-0 w-full h-full" />

      {/* React Portals mounted directly onto the 3D Monitor & 3D Laptop planes */}
      {createPortal(
        <MonitorContent
          activeSection={activeSection}
          onSelectSection={onSelectSection}
        />,
        screenEls.mon
      )}

      {createPortal(
        <LaptopNav
          activeSection={activeSection}
          onSelectSection={onSelectSection}
        />,
        screenEls.lap
      )}

      {/* Subtle Orbit Hint */}
      <div
        className={`pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 z-30 hidden md:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[var(--glass)] border border-[var(--border)] font-[var(--mono)] text-[0.68rem] text-[var(--text-2)] backdrop-blur-md transition-opacity duration-500 ${
          hasInteracted ? "opacity-45" : "opacity-95"
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#22d3ee]" />
        Drag background to orbit · Press H / S / E / P / X / C or ← →
      </div>
    </div>
  );
}
