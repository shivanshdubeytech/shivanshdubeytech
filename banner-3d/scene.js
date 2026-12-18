(function () {
  const params = new URLSearchParams(window.location.search);
  const captureMode = params.get("capture") === "1";
  if (captureMode) {
    document.body.classList.add("capture-mode");
  }

  const canvas = document.getElementById("hero-canvas");
  const container = canvas.parentElement;
  const width = container.clientWidth || 960;
  const height = container.clientHeight || 240;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true
  });
  renderer.setPixelRatio(captureMode ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
  camera.position.set(0, 0, 7.2);

  // Subtle lighting for the 3D crystalline centerpiece
  const ambientLight = new THREE.AmbientLight(0xc4b5fd, 0.7);
  scene.add(ambientLight);

  const violetLight = new THREE.PointLight(0xa855f7, 3.2, 18);
  violetLight.position.set(4.0, 2.0, 3.5);
  scene.add(violetLight);

  const cyanLight = new THREE.PointLight(0x38bdf8, 1.8, 16);
  cyanLight.position.set(1.2, -2.0, 3.0);
  scene.add(cyanLight);

  // Right-side 3D centerpiece aligned over the Nano Banana glass ridges
  const rig = new THREE.Group();
  rig.position.set(2.95, 0.04, 0);
  scene.add(rig);

  // Outer wireframe icosahedron
  const outerGeo = new THREE.IcosahedronGeometry(1.08, 1);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0xc084fc,
    wireframe: true,
    transparent: true,
    opacity: 0.28
  });
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  rig.add(outerMesh);

  // Inner faceted crystal core
  const coreGeo = new THREE.OctahedronGeometry(0.56, 0);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x6d28d9,
    emissive: 0x4c1d95,
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.78,
    transparent: true,
    opacity: 0.85
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  rig.add(coreMesh);

  // Two thin orbital rings
  const ringGeo1 = new THREE.TorusGeometry(1.42, 0.009, 12, 96);
  const ringMat1 = new THREE.MeshBasicMaterial({
    color: 0xa855f7,
    transparent: true,
    opacity: 0.42
  });
  const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
  ring1.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
  rig.add(ring1);

  const ringGeo2 = new THREE.TorusGeometry(1.66, 0.007, 12, 96);
  const ringMat2 = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.26
  });
  const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
  ring2.rotation.set(-Math.PI * 0.28, Math.PI * 0.26, 0);
  rig.add(ring2);

  // Subtle orbiting micro-particles
  const particleCount = 42;
  const positions = new Float32Array(particleCount * 3);
  const baseAngles = [];
  const radii = [];
  const yOffsets = [];
  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 2;
    const radius = 1.25 + (i % 5) * 0.22;
    const yOff = ((i % 7) - 3) * 0.22;
    baseAngles.push(angle);
    radii.push(radius);
    yOffsets.push(yOff);
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = yOff;
    positions[i * 3 + 2] = Math.sin(angle) * radius * 0.6;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xe9d5ff,
    size: 0.036,
    transparent: true,
    opacity: 0.7
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  rig.add(particles);

  function renderAtProgress(progress) {
    const tau = Math.PI * 2;
    const t = progress * tau;

    outerMesh.rotation.y = t;
    outerMesh.rotation.x = Math.sin(t) * 0.22;

    coreMesh.rotation.y = -t * 2;
    coreMesh.rotation.z = Math.cos(t) * 0.3;

    ring1.rotation.z = t;
    ring2.rotation.z = -t;

    const posAttr = particleGeo.getAttribute("position");
    for (let i = 0; i < particleCount; i++) {
      const a = baseAngles[i] + t;
      const r = radii[i];
      posAttr.setXYZ(
        i,
        Math.cos(a) * r,
        yOffsets[i] + Math.sin(t + i) * 0.08,
        Math.sin(a) * r * 0.55
      );
    }
    posAttr.needsUpdate = true;

    renderer.render(scene, camera);
  }

  window.setLoopProgress = function (p) {
    renderAtProgress(p);
  };

  if (captureMode) {
    renderAtProgress(0);
  } else {
    const start = performance.now();
    const cycleMs = 8000;
    function animate(now) {
      const progress = ((now - start) % cycleMs) / cycleMs;
      renderAtProgress(progress);
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }
})();
