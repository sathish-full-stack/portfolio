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

function createDotTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.32, "rgba(255,255,255,0.75)");
  grad.addColorStop(0.7, "rgba(255,255,255,0.16)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

const PALETTE = {
  dark: {
    cLow: new THREE.Color(0x5b3fd6),
    cMid: new THREE.Color(0x22d3ee),
    cHigh: new THREE.Color(0xe879f9),
    wireOpacity: 0.34,
    ptsOpacity: 0.9,
    shardColor: 0x67e8f9,
    shardOpacity: 0.52,
    fogColor: 0x07050f,
    blending: THREE.AdditiveBlending,
  },
  light: {
    cLow: new THREE.Color(0x6d28d9),
    cMid: new THREE.Color(0x0891b2),
    cHigh: new THREE.Color(0xdb2777),
    wireOpacity: 0.24,
    ptsOpacity: 0.72,
    shardColor: 0x5b21b6,
    shardOpacity: 0.38,
    fogColor: 0xfaf9ff,
    blending: THREE.NormalBlending,
  },
};

export default function HeroWave3D() {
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
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07050f, 0.055);

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80);
    camera.position.set(0, 3.6, 11.2);
    camera.lookAt(0, 0.2, 0);

    // 1. Live animated 3D terrain wave geometry
    const segX = 64;
    const segZ = 38;
    const planeGeo = new THREE.PlaneGeometry(30, 18, segX, segZ);
    planeGeo.rotateX(-Math.PI / 2);

    const posAttr = planeGeo.attributes.position;
    const count = posAttr.count;
    const baseXZ = new Float32Array(count * 2);
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      baseXZ[i * 2] = posAttr.getX(i);
      baseXZ[i * 2 + 1] = posAttr.getZ(i);
    }
    planeGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const wireMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const waveMesh = new THREE.Mesh(planeGeo, wireMat);
    waveMesh.position.y = -1.6;
    scene.add(waveMesh);

    // 2. Glowing crest energy dots riding every vertex of the wave
    const dotTex = createDotTexture();
    const ptsMat = new THREE.PointsMaterial({
      map: dotTex,
      vertexColors: true,
      size: 0.17,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const wavePoints = new THREE.Points(planeGeo, ptsMat);
    wavePoints.position.y = -1.58;
    scene.add(wavePoints);

    // 3. Delicate floating geometric wireframe shards hovering over the horizon
    const shardGroup = new THREE.Group();
    const shardGeo = new THREE.OctahedronGeometry(0.45, 0);
    const shardWireGeo = new THREE.WireframeGeometry(shardGeo);
    shardGeo.dispose();
    const shardMat = new THREE.LineBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.52,
    });

    const shards = [
      { x: -6.8, y: 2.2, z: -2.2, s: 1.25, speed: 0.45, phase: 0 },
      { x: 6.4, y: 2.6, z: -3.0, s: 1.4, speed: 0.38, phase: 1.8 },
      { x: -4.2, y: 3.6, z: -5.4, s: 0.85, speed: 0.55, phase: 3.1 },
      { x: 4.5, y: 1.5, z: -1.4, s: 0.72, speed: 0.62, phase: 4.5 },
      { x: 0.4, y: 4.1, z: -6.2, s: 1.05, speed: 0.33, phase: 2.4 },
    ].map((cfg) => {
      const m = new THREE.LineSegments(shardWireGeo, shardMat);
      m.position.set(cfg.x, cfg.y, cfg.z);
      m.scale.setScalar(cfg.s);
      shardGroup.add(m);
      return { mesh: m, ...cfg };
    });
    scene.add(shardGroup);

    // 4. Horizon glowing ring portal floating subtly behind hero text
    const portalGeo = new THREE.TorusGeometry(4.4, 0.025, 16, 128);
    const portalMat = new THREE.MeshBasicMaterial({
      color: 0x7c6eff,
      transparent: true,
      opacity: 0.32,
    });
    const portal = new THREE.Mesh(portalGeo, portalMat);
    portal.position.set(0, 1.5, -5.8);
    scene.add(portal);

    const portalInnerGeo = new THREE.TorusGeometry(3.65, 0.015, 12, 128);
    const portalInnerMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.28,
    });
    const portalInner = new THREE.Mesh(portalInnerGeo, portalInnerMat);
    portalInner.position.set(0, 1.5, -5.8);
    portalInner.rotation.x = 0.22;
    scene.add(portalInner);

    // Sync colors with dark / light theme
    let theme = PALETTE[getThemeMode()];
    const applyTheme = () => {
      const mode = getThemeMode();
      theme = PALETTE[mode];
      wireMat.opacity = theme.wireOpacity;
      ptsMat.opacity = theme.ptsOpacity;
      ptsMat.blending = theme.blending;
      ptsMat.needsUpdate = true;
      shardMat.color.setHex(theme.shardColor);
      shardMat.opacity = theme.shardOpacity;
      portalMat.color.copy(theme.cLow);
      portalMat.opacity = mode === "light" ? 0.24 : 0.34;
      portalInnerMat.color.copy(theme.cMid);
      portalInnerMat.opacity = mode === "light" ? 0.2 : 0.28;
      scene.fog.color.setHex(theme.fogColor);
    };
    applyTheme();

    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const resize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = `${w / 16}rem`;
      renderer.domElement.style.height = `${h / 16}rem`;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Interactive pointer parallax + live wave ripple target
    const pointer = { nx: 0, ny: 0, tx: 0, ty: 0, active: false };
    const onPointerMove = (e) => {
      pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
      pointer.active = false;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave, { passive: true });

    const tmpColor = new THREE.Color();
    const clock = new THREE.Clock();
    let rafId = 0;

    const updateWave = (t) => {
      const colorAttr = planeGeo.attributes.color;
      const rippleX = pointer.nx * 10.5;
      const rippleZ = -pointer.ny * 5.2;

      for (let i = 0; i < count; i++) {
        const x = baseXZ[i * 2];
        const z = baseXZ[i * 2 + 1];

        // Flowing layered ocean-mountain wave
        let y =
          Math.sin(x * 0.34 + t * 0.85) * 0.72 +
          Math.cos(z * 0.42 + t * 0.65) * 0.65 +
          Math.sin((x + z) * 0.22 - t * 0.5) * 0.45;

        // Subtle valley center so hero text sits over a crisp glowing amphitheater
        const centerDist = Math.abs(x) / 14;
        y += centerDist * centerDist * 0.95;

        // Interactive cursor ripple bump
        if (pointer.active) {
          const dx = x - rippleX;
          const dz = z - rippleZ;
          const d2 = dx * dx + dz * dz;
          if (d2 < 18) {
            y += Math.exp(-d2 * 0.22) * Math.sin(Math.sqrt(d2) * 1.4 - t * 4.5) * 0.85;
          }
        }

        posAttr.setY(i, y);

        // Smooth tri-tone gradient based on wave crest height
        const norm = Math.max(0, Math.min(1, (y + 1.55) / 3.4));
        if (norm < 0.55) {
          tmpColor.copy(theme.cLow).lerp(theme.cMid, norm / 0.55);
        } else {
          tmpColor.copy(theme.cMid).lerp(theme.cHigh, (norm - 0.55) / 0.45);
        }
        colorAttr.setXYZ(i, tmpColor.r, tmpColor.g, tmpColor.b);
      }

      posAttr.needsUpdate = true;
      colorAttr.needsUpdate = true;
    };

    // Draw initial frame immediately
    updateWave(0);
    renderer.render(scene, camera);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = reducedMotion ? 0 : clock.getElapsedTime();

      pointer.nx += (pointer.tx - pointer.nx) * 0.055;
      pointer.ny += (pointer.ty - pointer.ny) * 0.055;

      if (!reducedMotion) {
        updateWave(t);
        shards.forEach((s) => {
          s.mesh.rotation.x = t * s.speed * 0.7;
          s.mesh.rotation.y = t * s.speed;
          s.mesh.position.y = s.y + Math.sin(t * 0.9 + s.phase) * 0.36;
        });
        portal.rotation.z = t * 0.08;
        portalInner.rotation.z = -t * 0.14;
        portalInner.rotation.y = Math.sin(t * 0.35) * 0.35;
      }

      // Smooth camera banking over the 3D digital horizon
      camera.position.x = pointer.nx * 1.45;
      camera.position.y = 3.55 - pointer.ny * 0.55;
      camera.lookAt(pointer.nx * 0.45, 0.35, -1.2);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      themeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      planeGeo.dispose();
      wireMat.dispose();
      ptsMat.dispose();
      dotTex.dispose();
      shardWireGeo.dispose();
      shardMat.dispose();
      portalGeo.dispose();
      portalMat.dispose();
      portalInnerGeo.dispose();
      portalInnerMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglFailed]);

  if (webglFailed) {
    return (
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_50%_75%,rgba(124,110,255,0.28),transparent_60%)]"
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      className="pointer-events-none absolute inset-0 overflow-hidden [&_canvas]:block"
      aria-hidden="true"
    />
  );
}
