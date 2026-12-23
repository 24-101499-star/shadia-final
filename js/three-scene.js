/* SHADIA — Three.js interactive cinema atmosphere.
   Fixed WebGL layer with golden film dust, subtle cinema aperture rings,
   cursor 3D parallax, room-based color morphing, and live audio reactivity.
   Includes a graceful Canvas 2D fallback if Three.js CDN or WebGL is unavailable. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const host = document.getElementById("gl-bg");
  if (!host) return;

  // Shared reactive state controlled by main.js
  const state = (window.SHADIA_GL = {
    audioLevel: 0,
    scrollVel: 0,
    room: "enter",
    burst: null,
    setRoom(name) {
      this.room = name || "enter";
    },
    triggerBurst(clientX, clientY) {
      this.burst = {
        x: (clientX / innerWidth - 0.5) * 2,
        y: -(clientY / innerHeight - 0.5) * 2,
        t: 0
      };
    }
  });

  const ROOM_PALETTES = {
    enter:    { p1: 0xf4c20d, p2: 0xd1202a, ring: 0xf4c20d, op: 0.22 },
    clock:    { p1: 0xe6b962, p2: 0x3b8b96, ring: 0xd4a24a, op: 0.20 },
    coquette: { p1: 0xffc83b, p2: 0xb81b3a, ring: 0xf4c20d, op: 0.18 },
    voice:    { p1: 0xf7d046, p2: 0x1c9aa8, ring: 0xf4c20d, op: 0.26 },
    scenes:   { p1: 0xf4c20d, p2: 0xd1202a, ring: 0xd1202a, op: 0.16 },
    mahfouz:  { p1: 0xffe4a1, p2: 0x9b1d24, ring: 0xf4c20d, op: 0.14 },
    stage:    { p1: 0xffcf40, p2: 0x9a1019, ring: 0xf4c20d, op: 0.24 },
    farewell: { p1: 0xe8d5a8, p2: 0x804765, ring: 0xd6b779, op: 0.20 },
    archive:  { p1: 0xf4c20d, p2: 0xb3141c, ring: 0x6e5a33, op: 0.12 },
    lost:     { p1: 0xf4c20d, p2: 0xd1202a, ring: 0xf4c20d, op: 0.24 }
  };

  let pointerX = 0, pointerY = 0;
  let targetX = 0, targetY = 0;
  window.addEventListener("pointermove", (e) => {
    targetX = (e.clientX / innerWidth - 0.5) * 2;
    targetY = -(e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ---------- Soft radial glow texture ---------- */
  function makeGlowTexture(inner, mid) {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, inner);
    g.addColorStop(0.35, mid);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return c;
  }

  /* ---------- Three.js Path ---------- */
  function initThree() {
    const THREE = window.THREE;
    if (!THREE) return false;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      return false;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(innerWidth, innerHeight);
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 100);
    camera.position.z = 12;

    const group = new THREE.Group();
    scene.add(group);

    // 1. Primary golden dust field
    const count1 = innerWidth < 700 ? 110 : 220;
    const pos1 = new Float32Array(count1 * 3);
    const spd1 = new Float32Array(count1);
    for (let i = 0; i < count1; i++) {
      pos1[i * 3]     = (Math.random() - 0.5) * 26;
      pos1[i * 3 + 1] = (Math.random() - 0.5) * 18;
      pos1[i * 3 + 2] = (Math.random() - 0.5) * 16;
      spd1[i] = 0.004 + Math.random() * 0.012;
    }
    const geo1 = new THREE.BufferGeometry();
    geo1.setAttribute("position", new THREE.BufferAttribute(pos1, 3));
    const tex1 = new THREE.CanvasTexture(makeGlowTexture("rgba(255,244,200,1)", "rgba(244,194,13,0.45)"));
    const mat1 = new THREE.PointsMaterial({
      size: 0.24,
      map: tex1,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color(ROOM_PALETTES[state.room].p1)
    });
    const dust1 = new THREE.Points(geo1, mat1);
    group.add(dust1);

    // 2. Secondary crimson/accent bokeh orbs
    const count2 = innerWidth < 700 ? 28 : 56;
    const pos2 = new Float32Array(count2 * 3);
    for (let i = 0; i < count2; i++) {
      pos2[i * 3]     = (Math.random() - 0.5) * 24;
      pos2[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pos2[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    const geo2 = new THREE.BufferGeometry();
    geo2.setAttribute("position", new THREE.BufferAttribute(pos2, 3));
    const tex2 = new THREE.CanvasTexture(makeGlowTexture("rgba(255,210,180,0.9)", "rgba(209,32,42,0.35)"));
    const mat2 = new THREE.PointsMaterial({
      size: 0.95,
      map: tex2,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color(ROOM_PALETTES[state.room].p2)
    });
    const bokeh = new THREE.Points(geo2, mat2);
    group.add(bokeh);

    // 3. Delicate cinema aperture rings (gives subtle 3D depth)
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(ROOM_PALETTES[state.room].ring),
      transparent: true,
      opacity: ROOM_PALETTES[state.room].op,
      wireframe: false,
      side: THREE.DoubleSide
    });
    const ring1 = new THREE.Mesh(new THREE.RingGeometry(4.6, 4.64, 96), ringMat);
    ring1.position.z = -3.5;
    group.add(ring1);

    const ring2Mat = ringMat.clone();
    ring2Mat.opacity = 0.1;
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(6.1, 6.13, 96), ring2Mat);
    ring2.position.z = -5;
    group.add(ring2);

    // 3b. True 3D tilted golden orbital rings (gives cinematic perspective on mouse move & preloader!)
    const orbitMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xf4c20d),
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    const orbitA = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.018, 12, 120), orbitMat);
    orbitA.rotation.x = Math.PI * 0.36;
    orbitA.rotation.y = Math.PI * 0.14;
    group.add(orbitA);

    const orbitBMat = orbitMat.clone();
    orbitBMat.color.setHex(0xd1202a);
    orbitBMat.opacity = 0.22;
    const orbitB = new THREE.Mesh(new THREE.TorusGeometry(5.1, 0.014, 12, 120), orbitBMat);
    orbitB.rotation.x = -Math.PI * 0.32;
    orbitB.rotation.y = -Math.PI * 0.18;
    group.add(orbitB);

    // 3c. Orbiting 3D stardust helix ribbon
    const helixCount = 90;
    const helixPos = new Float32Array(helixCount * 3);
    for (let i = 0; i < helixCount; i++) {
      const a = (i / helixCount) * Math.PI * 4;
      const rad = 3.8 + Math.sin(a * 0.5) * 0.9;
      helixPos[i * 3]     = Math.cos(a) * rad;
      helixPos[i * 3 + 1] = ((i / helixCount) - 0.5) * 7.2;
      helixPos[i * 3 + 2] = Math.sin(a) * rad - 1.2;
    }
    const helixGeo = new THREE.BufferGeometry();
    helixGeo.setAttribute("position", new THREE.BufferAttribute(helixPos, 3));
    const helixMat = new THREE.PointsMaterial({
      size: 0.16,
      map: tex1,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color(0xffe17d)
    });
    const helix = new THREE.Points(helixGeo, helixMat);
    group.add(helix);

    // Subtle dashed outer ticks using Points on a circle
    const tickCount = 72;
    const tickPos = new Float32Array(tickCount * 3);
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      tickPos[i * 3]     = Math.cos(a) * 5.35;
      tickPos[i * 3 + 1] = Math.sin(a) * 5.35;
      tickPos[i * 3 + 2] = -4.2;
    }
    const tickGeo = new THREE.BufferGeometry();
    tickGeo.setAttribute("position", new THREE.BufferAttribute(tickPos, 3));
    const tickMat = new THREE.PointsMaterial({
      size: 0.08,
      color: new THREE.Color(0xf4c20d),
      transparent: true,
      opacity: 0.35,
      depthWrite: false
    });
    const ticks = new THREE.Points(tickGeo, tickMat);
    group.add(ticks);

    // 4. Interactive click-ripple burst ring
    const burstMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xf4c20d),
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    const burstRing = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.24, 48), burstMat);
    burstRing.position.z = 2;
    scene.add(burstRing);

    // Resize
    window.addEventListener("resize", () => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
    }, { passive: true });

    const c1 = new THREE.Color();
    const c2 = new THREE.Color();
    const cR = new THREE.Color();
    const clock = new THREE.Clock();

    function tick() {
      requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      const lv = state.audioLevel || 0;
      const sv = Math.min(1.5, Math.abs(state.scrollVel || 0));

      // Smooth pointer lerp
      pointerX += (targetX - pointerX) * 0.04;
      pointerY += (targetY - pointerY) * 0.04;

      // Room palette morph
      const pal = ROOM_PALETTES[state.room] || ROOM_PALETTES.enter;
      c1.setHex(pal.p1);
      c2.setHex(pal.p2);
      cR.setHex(pal.ring);
      mat1.color.lerp(c1, 0.03);
      mat2.color.lerp(c2, 0.03);
      ringMat.color.lerp(cR, 0.03);
      ring2Mat.color.lerp(cR, 0.03);
      tickMat.color.lerp(c1, 0.03);
      ringMat.opacity += (pal.op + lv * 0.25 - ringMat.opacity) * 0.05;

      // Group tilt + gentle breathing
      group.rotation.y = pointerX * 0.14;
      group.rotation.x = -pointerY * 0.09;

      if (!reduce) {
        const pArr = geo1.attributes.position.array;
        for (let i = 0; i < count1; i++) {
          pArr[i * 3 + 1] += spd1[i] * (1 + sv * 2.5 + lv * 3.0);
          pArr[i * 3]     += Math.sin(t * 0.4 + i) * 0.002;
          if (pArr[i * 3 + 1] > 9) pArr[i * 3 + 1] = -9;
        }
        geo1.attributes.position.needsUpdate = true;

        bokeh.rotation.z = t * 0.025 + sv * 0.08;
        ticks.rotation.z = -t * 0.05;
        orbitA.rotation.z = t * 0.14 + sv * 0.12;
        orbitA.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.4) * 0.1 + pointerY * 0.22;
        orbitB.rotation.z = -t * 0.11 - sv * 0.1;
        orbitB.rotation.y = -Math.PI * 0.18 + Math.cos(t * 0.35) * 0.1 + pointerX * 0.22;
        helix.rotation.y = t * 0.2 + lv * 0.4;
        ring1.scale.setScalar(1 + Math.sin(t * 0.8) * 0.03 + lv * 0.16);
        ring2.scale.setScalar(1 + Math.cos(t * 0.6) * 0.025 + lv * 0.22);
        mat1.size = 0.24 + lv * 0.18;
      }

      // Decay scroll velocity smoothly
      state.scrollVel *= 0.92;

      // Update click-ripple burst
      if (state.burst) {
        state.burst.t += 0.045;
        const bt = state.burst.t;
        burstRing.position.x = state.burst.x * (innerWidth / innerHeight) * 6.2;
        burstRing.position.y = state.burst.y * 5.2;
        burstRing.scale.setScalar(1 + bt * 14);
        burstMat.opacity = Math.max(0, (1 - bt) * 0.55);
        if (bt >= 1) {
          burstMat.opacity = 0;
          state.burst = null;
        }
      }

      renderer.render(scene, camera);
    }
    tick();
    return true;
  }

  /* ---------- Fallback Canvas 2D golden dust ---------- */
  function initFallback() {
    const c = document.createElement("canvas");
    c.style.cssText = "width:100%;height:100%;display:block";
    host.appendChild(c);
    const ctx = c.getContext("2d");
    let w = (c.width = innerWidth), h = (c.height = innerHeight);
    window.addEventListener("resize", () => {
      w = c.width = innerWidth;
      h = c.height = innerHeight;
    }, { passive: true });
    const pts = Array.from({ length: 75 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.8 + Math.random() * 2.4,
      v: 0.15 + Math.random() * 0.45,
      a: 0.25 + Math.random() * 0.55
    }));
    function draw() {
      requestAnimationFrame(draw);
      ctx.clearRect(0, 0, w, h);
      const lv = state.audioLevel || 0;
      for (const p of pts) {
        p.y -= p.v * (1 + lv * 2.2);
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 + lv * 0.5), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(244,194,13,${p.a})`;
        ctx.fill();
      }
    }
    draw();
  }

  if (!initThree()) {
    initFallback();
  }
})();
