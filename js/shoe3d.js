// Procedural 3D sneaker (Three.js). No model files needed.
function makeShoe([U, T, H, S], high) {
  const g = new THREE.Group();
  const mat = (c, r = 0.55) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0.05 });
  // narrow the shoe toward the heel and toe so it reads as a foot shape from above
  const taper = (geo) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const t = Math.min(1, Math.max(0, (p.getX(i) + 2) / 4.4));
      p.setZ(i, p.getZ(i) * (0.6 + 0.42 * Math.sin(Math.PI * Math.pow(t, 0.9))));
    }
    geo.computeVertexNormals();
  };
  const ext = (shape, depth, m, b = 0.05) => {
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 24 });
    geo.translate(0, 0, -depth / 2); taper(geo); g.add(new THREE.Mesh(geo, m));
  };
  const k = high ? 1.65 : 1.0, th = Math.max(0.8, k - 0.45);
  const up = new THREE.Shape();
  up.moveTo(-1.9, 0.3); up.lineTo(-1.95, k - 0.7);
  up.bezierCurveTo(-2.0, k - 0.3, -1.85, k, -1.6, k);
  up.bezierCurveTo(-1.35, k + 0.05, -1.2, th + 0.2, -1.0, th);
  up.bezierCurveTo(-0.6, 0.8, -0.1, 0.78, 0.4, 0.7);
  up.bezierCurveTo(1.2, 0.6, 1.9, 0.55, 2.05, 0.3); up.lineTo(-1.9, 0.3);
  ext(up, 1.0, mat(U, 0.7), 0.06);
  const toe = new THREE.Shape();
  toe.moveTo(1.0, 0.3); toe.bezierCurveTo(1.2, 0.68, 1.9, 0.58, 2.06, 0.3); toe.lineTo(1.0, 0.3);
  ext(toe, 1.06, mat(T), 0.05);
  const hl = new THREE.Shape();
  hl.moveTo(-1.9, 0.3); hl.lineTo(-1.95, k - 0.7); hl.bezierCurveTo(-2.0, k - 0.3, -1.9, k - 0.05, -1.7, k - 0.05);
  hl.lineTo(-1.2, 0.9); hl.lineTo(-1.2, 0.3); hl.lineTo(-1.9, 0.3);
  ext(hl, 1.06, mat(H), 0.05);
  const so = new THREE.Shape();
  so.moveTo(-2.0, -0.02); so.lineTo(2.1, -0.02); so.bezierCurveTo(2.4, -0.02, 2.45, 0.3, 2.1, 0.32);
  so.lineTo(-2.0, 0.32); so.bezierCurveTo(-2.15, 0.3, -2.15, 0, -2.0, -0.02);
  ext(so, 1.14, mat(S, 0.8), 0.06);
  const lace = mat(0xf4f4f0, 0.9);
  for (let i = 0; i < 4; i++) {
    const t = i / 3, c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 8), lace);
    c.rotation.x = Math.PI / 2; c.position.set(-0.9 + t * 1.2, th + 0.04 - t * (th - 0.78), 0); g.add(c);
  }
  return g;
}
function disposeGroup(g) { g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
function addLights(scene) {
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f9c, 0.95));
  const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(4, 6, 5); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.45); rim.position.set(-5, 3, -4); scene.add(rim);
}
function makeShadow() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(0,0,0,.35)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(7, 3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = -0.04; return m;
}

// Still image of the shoe from one angle (ry = turn left/right, rx = tilt). Returns a PNG data URL.
let _snap;
function shoeSnapshot(colors, high, ry, rx) {
  if (!_snap) {
    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(800, 600, false);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 50);
    cam.position.set(0, 1.3, 9.2); cam.lookAt(0, 0.75, 0);
    addLights(scene);
    const shadow = makeShadow(); scene.add(shadow);
    const holder = new THREE.Group(); scene.add(holder);
    _snap = { canvas, renderer, scene, cam, holder, shadow };
  }
  const s = _snap, shoe = makeShoe(colors, high);
  s.holder.add(shoe); s.holder.rotation.set(rx, ry, 0);
  s.shadow.visible = Math.abs(rx) < 0.5;
  s.renderer.render(s.scene, s.cam);
  const url = s.canvas.toDataURL("image/png");
  s.holder.remove(shoe); disposeGroup(shoe);
  return url;
}

// Live, draggable 3D view
function createShoe3D(canvas, colors, opts = {}) {
  const spin = opts.spin ?? 0.6;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 1.5, 10.5); cam.lookAt(0, 0.75, 0);
  addLights(scene); scene.add(makeShadow());
  const shoe = new THREE.Group(); scene.add(shoe);
  function build(cols, high) {
    while (shoe.children.length) { const o = shoe.children[0]; shoe.remove(o); disposeGroup(o); }
    const n = makeShoe(cols, high); while (n.children.length) shoe.add(n.children[0]);
  }
  build(colors, opts.high !== false);

  let rot = 0.55, vel = 0, drag = false, lastX = 0, visible = true, raf, last = performance.now();
  canvas.addEventListener("pointerdown", (e) => { drag = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); canvas.style.cursor = "grabbing"; });
  canvas.addEventListener("pointermove", (e) => { if (drag) { vel = (e.clientX - lastX) * 0.012; rot += vel; lastX = e.clientX; } });
  const release = () => { drag = false; canvas.style.cursor = "grab"; };
  canvas.addEventListener("pointerup", release); canvas.addEventListener("pointercancel", release);
  const ro = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
  }); ro.observe(canvas);
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }); io.observe(canvas);
  (function loop(now) {
    raf = requestAnimationFrame(loop); const dt = Math.min((now - last) / 1000, 0.05); last = now;
    if (!visible) return;
    if (!drag) { vel *= 0.95; rot += vel; if (!still) rot += spin * dt; }
    shoe.rotation.y = rot; shoe.position.y = -0.05 + (still ? 0 : Math.sin(now / 900) * 0.04);
    renderer.render(scene, cam);
  })(last);
  return { build, dispose() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); } };
}
