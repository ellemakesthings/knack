// Knack dice: two real 3D dice (three.js) that tumble, bounce and land.
// Dice.init(canvas, { paper }) · Dice.setColors(bodyA, bodyB, pip) · Dice.roll(ms)
// paper: true = matte folded-paper cubes with punched-dot pips (Knack)

(function () {
  const T = THREE;
  let renderer, scene, camera, ground, running = false, paper = false;
  const dice = [];
  const up = new T.Vector3(0, 1, 0);

  // opposite faces add to 7, like real dice
  const FACES = [
    { n: new T.Vector3(0, 1, 0), v: 1 }, { n: new T.Vector3(0, -1, 0), v: 6 },
    { n: new T.Vector3(1, 0, 0), v: 2 }, { n: new T.Vector3(-1, 0, 0), v: 5 },
    { n: new T.Vector3(0, 0, 1), v: 3 }, { n: new T.Vector3(0, 0, -1), v: 4 },
  ];
  const PIPS = {
    1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]],
    4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
    6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
  };

  // a cube whose edges and corners are rounded off with radius r
  function roundedBox(size, r, seg) {
    const g = new T.BoxGeometry(size, size, size, seg, seg, seg);
    const pos = g.attributes.position, nor = g.attributes.normal;
    const h = size / 2 - r, v = new T.Vector3(), inner = new T.Vector3(), n = new T.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      inner.set(T.MathUtils.clamp(v.x, -h, h), T.MathUtils.clamp(v.y, -h, h), T.MathUtils.clamp(v.z, -h, h));
      n.subVectors(v, inner).normalize();
      v.copy(inner).addScaledVector(n, r);
      pos.setXYZ(i, v.x, v.y, v.z);
      nor.setXYZ(i, n.x, n.y, n.z);   // smooth normals, no seams
    }
    return g;
  }

  // a little fiber texture so paper dice read as card stock, not plastic
  function fiberTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), img = g.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 228 + Math.random() * 27;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    g.globalAlpha = 0.18; g.strokeStyle = '#8a7a66';
    for (let k = 0; k < 140; k++) {   // stray fibers
      const x = Math.random() * 256, y = Math.random() * 256, a = Math.random() * Math.PI;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke();
    }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping;
    return t;
  }

  function makeDie() {
    const body = paper
      ? new T.MeshStandardMaterial({ color: 0xdb3a26, roughness: 0.95, metalness: 0, map: fiberTexture() })
      : new T.MeshPhysicalMaterial({ color: 0xb23a3a, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 });
    const pip = new T.MeshStandardMaterial({ color: 0xf4f0e5, roughness: paper ? 0.95 : 0.55 });
    const mesh = new T.Mesh(roundedBox(1, paper ? 0.07 : 0.16, 12), body);
    mesh.castShadow = true;
    let pipGeo;
    if (paper) {   // punched paper dot, flat on the face
      pipGeo = new T.CylinderGeometry(0.095, 0.095, 0.012, 28);
      pipGeo.rotateX(Math.PI / 2);
    } else {
      pipGeo = new T.SphereGeometry(0.088, 20, 12);
      pipGeo.scale(1, 1, 0.3);   // flattened dot, sits just proud of the face
    }
    for (const f of FACES) {
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), f.n);
      for (const [a, b] of PIPS[f.v]) {
        const p = new T.Mesh(pipGeo, pip);
        p.position.set(a * 0.25, b * 0.25, paper ? 0.503 : 0.497).applyQuaternion(q);
        p.quaternion.copy(q);
        mesh.add(p);
      }
    }
    return { mesh, body, pip, from: new T.Quaternion(), to: new T.Quaternion(), axis: new T.Vector3(), spin: 0,
             wobAxis: new T.Vector3(), bodyTo: new T.Color(0xb23a3a), pipTo: new T.Color(0xf4f0e5) };
  }

  // orientation with face `v` up and a little random yaw
  function restFor(v) {
    const f = FACES.find(f => f.v === v);
    const q = new T.Quaternion().setFromUnitVectors(f.n, up);
    return q.premultiply(new T.Quaternion().setFromAxisAngle(up, (Math.random() - 0.5) * 0.9));
  }

  function init(canvas, opts = {}) {
    paper = !!opts.paper;
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(28, 1, 0.1, 50);
    camera.position.set(0, 3.1, 5.6);
    camera.lookAt(0, 0.55, 0);

    scene.add(new T.HemisphereLight(0xffffff, 0x807060, 0.75));
    const sun = new T.DirectionalLight(0xffffff, 0.95);
    sun.position.set(-2.5, 6, 3.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.radius = 6;
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 15 });
    scene.add(sun);

    ground = new T.Mesh(new T.PlaneGeometry(12, 12), new T.ShadowMaterial({ opacity: paper ? 0.3 : 0.2 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.5;
    ground.receiveShadow = true;
    scene.add(ground);

    [-0.72, 0.72].forEach(x => {
      const d = makeDie();
      d.home = x;
      d.mesh.position.set(x, 0, 0);
      d.mesh.quaternion.copy(restFor(1 + Math.floor(Math.random() * 6)));
      scene.add(d.mesh);
      dice.push(d);
    });
    resize();
    addEventListener('resize', resize);
  }

  // The dice are framed for a BASE_H-tall view at the bottom of the canvas;
  // everything above that is headroom so the hop never gets clipped.
  const BASE_H = 210;
  function resize() {
    const c = renderer.domElement, w = c.clientWidth, h = c.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / BASE_H;
    camera.setViewOffset(w, BASE_H, 0, BASE_H - h, w, h);
    camera.updateProjectionMatrix();
    kick();
  }

  let first = true;
  function setColors(a, b, pip) {
    dice[0].bodyTo.set(a); dice[1].bodyTo.set(b);
    dice.forEach(d => {
      d.pipTo.set(pip);
      if (first) { d.body.color.copy(d.bodyTo); d.pip.color.copy(d.pipTo); }
    });
    first = false;
    kick();
  }

  // ---------- the roll ----------
  let t0 = 0, dur = 820;
  function roll(ms) {
    dur = ms;
    t0 = performance.now();
    dice.forEach((d, i) => {
      d.from.copy(d.mesh.quaternion);
      d.to.copy(restFor(1 + Math.floor(Math.random() * 6)));
      // tumble mostly end over end, around a random-ish horizontal axis
      d.axis.set(Math.random() - 0.5, (Math.random() - 0.5) * 0.4, Math.random() - 0.5).normalize();
      d.spin = Math.PI * 2 * (2 + Math.random()) * (Math.random() < 0.5 ? -1 : 1);
      d.wobAxis.set(Math.random() - 0.5, 0, Math.random() - 0.5).normalize();
      d.delay = i * 0.04;
    });
    kick();
  }

  const easeOut = x => 1 - Math.pow(1 - x, 3);
  // height of the hop: up, land, one little bounce, settle
  function hop(t) {
    if (t < 0.38) return 1.55 * easeOut(t / 0.38);
    if (t < 0.68) { const u = (t - 0.38) / 0.3; return 1.55 * (1 - u * u); }
    if (t < 0.84) { const u = (t - 0.68) / 0.16; return 0.28 * Math.sin(Math.PI * u); }
    return 0;
  }

  const qa = new T.Quaternion(), qb = new T.Quaternion(), qw = new T.Quaternion();
  // ease a color toward its target; snap once it's close enough to stop
  function approach(col, target) {
    if (col.equals(target)) return false;
    col.lerp(target, 0.14);
    if (Math.abs(col.r - target.r) + Math.abs(col.g - target.g) + Math.abs(col.b - target.b) < 0.004) col.copy(target);
    return true;
  }
  function frame(now) {
    let busy = false;
    const raw = (now - t0) / dur;
    dice.forEach((d, i) => {
      const t = Math.min(1, Math.max(0, raw - d.delay));
      if (t0 && raw - d.delay < 1) busy = true;
      if (t0) {
        const side = i ? 1 : -1;
        d.mesh.position.set(d.home + side * 0.18 * Math.sin(Math.PI * Math.min(1, t / 0.7)), hop(t), 0);
        // extra spin that unwinds to zero as it lands on the target face
        const s = easeOut(Math.min(1, t / 0.7));
        qa.setFromAxisAngle(d.axis, d.spin * (1 - s)).multiply(d.to);
        // blend out of the old resting pose over the first moment
        qb.copy(d.from).slerp(qa, Math.min(1, t / 0.12));
        // small rock after landing
        if (t > 0.68) qb.premultiply(qw.setFromAxisAngle(d.wobAxis, 0.12 * Math.sin((t - 0.68) / 0.32 * Math.PI * 3) * (1 - t)));
        d.mesh.quaternion.copy(qb);
      }
      // colors glide to the new theme
      if (approach(d.body.color, d.bodyTo) | approach(d.pip.color, d.pipTo)) busy = true;
    });
    renderer.render(scene, camera);
    if (busy) requestAnimationFrame(frame); else running = false;
  }
  function kick() {
    if (running || !renderer) return;
    running = true;
    requestAnimationFrame(frame);
  }

  window.Dice = { init, setColors, roll };
})();
