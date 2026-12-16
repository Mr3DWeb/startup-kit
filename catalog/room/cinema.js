const HOME = {
  pos: { x: 0.35, y: 2.45, z: 7.7 },
  look: { x: 0, y: 0.85, z: -0.3 },
};

function createCinema(canvas, tagsEl, agents) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe7eee9);
  scene.fog = new THREE.Fog(0xe7eee9, 9, 18);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
  camera.position.set(HOME.pos.x, HOME.pos.y, HOME.pos.z);
  const look = { ...HOME.look };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene.add(new THREE.HemisphereLight(0xf7faf8, 0xc5d2cb, 0.9));
  const sun = new THREE.DirectionalLight(0xfff7ee, 1.25);
  sun.position.set(5, 9, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 24;
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -8;
  scene.add(sun);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(12, 48),
    new THREE.MeshStandardMaterial({ color: 0xdce6e1, roughness: 1 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const paperMat = new THREE.MeshStandardMaterial({ color: 0xf7faf8, roughness: 0.84 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0xe3ebe6, roughness: 0.92 });
  const inkMat = new THREE.MeshStandardMaterial({ color: 0x17211e, roughness: 0.45 });
  const clickables = [];
  const entries = [];

  const rows = [
    { z: 1.2, y: 0, rise: 0xe7eeea },
    { z: -0.65, y: 0.52, rise: 0xdfe8e3 },
    { z: -2.45, y: 1.12, rise: 0xd5e0da },
  ];

  rows.forEach((row) => {
    const riser = new THREE.Mesh(
      new THREE.BoxGeometry(7.4, 0.16, 1.7),
      new THREE.MeshStandardMaterial({ color: row.rise, roughness: 1 })
    );
    riser.position.set(0, row.y - 0.02, row.z);
    riser.receiveShadow = true;
    scene.add(riser);
  });

  agents.forEach((agent, index) => {
    const row = rows[Math.floor(index / 5)];
    const col = index % 5;
    const x = (col - 2) * 1.28;
    const z = row.z - Math.abs(col - 2) * 0.14;
    const group = new THREE.Group();
    group.position.set(x, row.y, z);
    const paper = paperMat.clone();
    const ink = inkMat.clone();
    const chair = seatMat.clone();
    const accent = new THREE.MeshStandardMaterial({ color: agent.color, roughness: 0.6 });

    const seat = new THREE.Group();
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.08, 0.58), chair);
    cushion.position.y = 0.3;
    cushion.castShadow = true;
    cushion.receiveShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.58, 0.08), chair);
    back.position.set(0, 0.62, -0.25);
    back.castShadow = true;
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.24, 0.46), chair);
    base.position.y = 0.12;
    base.castShadow = true;
    seat.add(base, cushion, back);

    const person = new THREE.Group();
    person.position.y = 0.34;

    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.24, 4, 14), paper);
    torso.position.y = 0.32;
    torso.castShadow = true;

    const headPivot = new THREE.Group();
    headPivot.position.y = 0.6;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 28, 18), accent);
    head.castShadow = true;
    const eyeGeo = new THREE.SphereGeometry(0.02, 10, 8);
    const eyeL = new THREE.Mesh(eyeGeo, ink);
    const eyeR = new THREE.Mesh(eyeGeo, ink);
    eyeL.position.set(0.05, 0.02, 0.125);
    eyeR.position.set(-0.05, 0.02, 0.125);
    headPivot.add(head, eyeL, eyeR);

    function arm(side) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.2, 0.48, 0);
      const limb = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.18, 4, 8), paper);
      limb.position.y = -0.14;
      limb.castShadow = true;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), paper);
      hand.position.y = -0.28;
      hand.castShadow = true;
      pivot.add(limb, hand);
      return pivot;
    }

    const armL = arm(0.95);
    const armR = arm(-0.95);
    const legGeo = new THREE.CapsuleGeometry(0.05, 0.14, 3, 8);
    const legL = new THREE.Mesh(legGeo, paper);
    const legR = new THREE.Mesh(legGeo, paper);
    legL.rotation.z = Math.PI / 2.3;
    legR.rotation.z = -Math.PI / 2.3;
    legL.rotation.x = Math.PI / 2.4;
    legR.rotation.x = Math.PI / 2.4;
    legL.position.set(0.1, 0.06, 0.16);
    legR.position.set(-0.1, 0.06, 0.16);
    legL.castShadow = true;
    legR.castShadow = true;

    person.add(torso, headPivot, armL, armR, legL, legR);
    group.add(seat, person);
    scene.add(group);

    person.traverse((obj) => {
      if (obj.isMesh) {
        obj.userData.index = index;
        clickables.push(obj);
      }
    });

    const parts = { head: headPivot, armL, armR, torso, root: person };
    const tag = document.createElement("span");
    tag.textContent = agent.name;
    tagsEl.appendChild(tag);
    entries.push({ agent, group, person, seat, parts, tag });
    startIdle(parts, agent.idle, index, reduce);
  });

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let selected = null;
  let running = false;
  let onSelect = () => {};
  let onClear = () => {};
  let placeNav = () => {};

  canvas.addEventListener("pointerdown", (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickables, false);
    if (hits.length) onSelect(hits[0].object.userData.index);
    else onClear();
  });

  function resize() {
    const width = canvas.clientWidth || canvas.parentElement.clientWidth;
    const height = canvas.clientHeight || canvas.parentElement.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  function tick() {
    if (!running) return;
    requestAnimationFrame(tick);
    camera.lookAt(look.x, look.y, look.z);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    entries.forEach((entry) => {
      if (selected != null) {
        entry.tag.hidden = true;
        return;
      }
      const point = new THREE.Vector3();
      entry.group.getWorldPosition(point);
      point.y += 0.02;
      point.project(camera);
      entry.tag.hidden = point.z > 1;
      const x = (point.x * 0.5 + 0.5) * width;
      const y = (-point.y * 0.5 + 0.5) * height;
      entry.tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, 6px)`;
    });
    if (selected != null) {
      const point = new THREE.Vector3();
      entries[selected].parts.head.getWorldPosition(point);
      point.project(camera);
      placeNav((point.x * 0.5 + 0.5) * width, (-point.y * 0.5 + 0.5) * height);
    }
    renderer.render(scene, camera);
  }

  function focus(index) {
    selected = index;
    const headPos = new THREE.Vector3();
    entries[index].parts.head.getWorldPosition(headPos);
    const cam = {
      x: headPos.x + 0.2,
      y: headPos.y + 0.05,
      z: headPos.z + 2.55,
    };
    const at = {
      x: headPos.x + 0.95,
      y: headPos.y - 0.22,
      z: headPos.z,
    };
    const duration = reduce ? 0.01 : 1.15;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(look);
    gsap.to(camera.position, { ...cam, duration, ease: "power3.inOut" });
    gsap.to(look, { ...at, duration, ease: "power3.inOut" });
    entries.forEach((entry, i) => {
      const on = i === index;
      entry.person.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.material.transparent = !on;
        obj.material.opacity = on ? 1 : 0.5;
        obj.material.depthWrite = on;
        obj.material.needsUpdate = true;
      });
    });
  }

  function clear() {
    selected = null;
    const duration = reduce ? 0.01 : 1.05;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(look);
    gsap.to(camera.position, { ...HOME.pos, duration, ease: "power3.inOut" });
    gsap.to(look, { ...HOME.look, duration, ease: "power3.inOut" });
    entries.forEach((entry) => {
      entry.person.traverse((obj) => {
        if (!obj.isMesh) return;
        obj.material.transparent = false;
        obj.material.opacity = 1;
        obj.material.depthWrite = true;
        obj.material.needsUpdate = true;
      });
    });
  }

  return {
    resize,
    start() {
      if (running) return;
      running = true;
      resize();
      tick();
    },
    stop() {
      running = false;
    },
    select: focus,
    clear,
    setHooks(hooks) {
      onSelect = hooks.onSelect;
      onClear = hooks.onClear;
      placeNav = hooks.placeNav;
    },
  };
}

function startIdle(parts, kind, index, reduce) {
  if (reduce) return;
  const delay = (index % 5) * 0.35 + (index % 3) * 0.2;
  const duration = 1.4 + (index % 4) * 0.35;
  const opts = { duration, delay, ease: "sine.inOut", repeat: -1, yoyo: true };

  if (kind === "scratch") {
    gsap.to(parts.armR.rotation, { x: -2.45, z: -0.35, ...opts });
    gsap.to(parts.head.rotation, { z: -0.28, x: 0.18, ...opts });
  } else if (kind === "shift") {
    gsap.to(parts.root.position, { x: 0.07, y: parts.root.position.y + 0.035, ...opts, duration: duration + 0.6 });
    gsap.to(parts.root.rotation, { z: 0.08, y: 0.12, ...opts, duration: duration + 0.6 });
  } else if (kind === "look") {
    gsap.to(parts.head.rotation, { y: 0.7, ...opts, duration: duration + 0.8 });
  } else if (kind === "nod") {
    gsap.to(parts.head.rotation, { x: 0.42, ...opts, duration: 1.15 });
  } else if (kind === "stretch") {
    gsap.to(parts.armL.rotation, { z: -1.05, x: -0.35, ...opts, duration: duration + 0.4 });
    gsap.to(parts.armR.rotation, { z: 1.05, x: -0.35, ...opts, duration: duration + 0.4 });
  } else {
    gsap.to(parts.torso.rotation, { z: 0.1, ...opts, duration: 0.85 });
    gsap.to(parts.head.rotation, { y: -0.35, ...opts, duration: 1.7 });
  }
}
