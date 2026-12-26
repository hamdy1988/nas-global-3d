import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';

function createPBRMaterial(type, options = {}) {
  const size = 512;
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  const b = document.createElement('canvas'); b.width = size; b.height = size;
  const bctx = b.getContext('2d');
  bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, size, size);

  if (type === 'stone' || type === 'travertine') {
    ctx.fillStyle = '#d6c7b2'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 32) {
      for (let x = 0; x < size; x += 96) {
        const ox = (y / 32) % 2 === 0 ? 0 : 48;
        ctx.fillStyle = (x + y) % 64 === 0 ? '#cbb9a1' : '#dfd2bf';
        ctx.fillRect((x + ox) % size + 1, y + 1, 94, 30);
        bctx.strokeStyle = '#303030'; bctx.lineWidth = 2; bctx.strokeRect((x + ox) % size, y, 96, 32);
      }
    }
  } else if (type === 'mashrabiya' || type === 'louvers') {
    ctx.fillStyle = '#e5e0d8'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 24) {
      for (let x = 0; x < size; x += 24) {
        ctx.fillStyle = '#475569';
        ctx.beginPath(); ctx.arc(x + 12, y + 12, 7, 0, Math.PI * 2); ctx.fill();
        bctx.fillStyle = '#101010';
        bctx.beginPath(); bctx.arc(x + 12, y + 12, 7, 0, Math.PI * 2); bctx.fill();
      }
    }
  } else if (type === 'wood' || type === 'parquet') {
    ctx.fillStyle = '#7c4324'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 24) {
      ctx.fillStyle = y % 48 === 0 ? '#6b371b' : '#8c4e2c'; ctx.fillRect(0, y + 1, size, 22);
      ctx.strokeStyle = 'rgba(30,15,5,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(0, y, size, 24);
      bctx.strokeStyle = '#252525'; bctx.lineWidth = 2; bctx.strokeRect(0, y, size, 24);
    }
  } else if (type === 'walnut') {
    ctx.fillStyle = '#4a210b'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#3d1906' : '#59290f'; ctx.fillRect(0, y + 1, size, 30);
    }
  } else if (type === 'marble') {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      ctx.beginPath(); ctx.moveTo(Math.random() * size, 0);
      ctx.bezierCurveTo(Math.random() * size, size * 0.33, Math.random() * size, size * 0.66, Math.random() * size, size);
      ctx.stroke();
    }
  } else if (type === 'porcelain' || type === 'ceramic') {
    ctx.fillStyle = type === 'porcelain' ? '#cbd5e1' : '#e7e5e4'; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(100,116,139,0.28)'; ctx.lineWidth = 2;
    for (let g = 0; g < size; g += 128) {
      ctx.strokeRect(g, 0, 128, size); ctx.strokeRect(0, g, size, 128);
    }
  } else if (type === 'paver') {
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 32) {
      for (let x = 0; x < size; x += 64) {
        const ox = (y / 32) % 2 === 0 ? 0 : 32;
        ctx.fillStyle = (x + y) % 64 === 0 ? '#d8e0e8' : '#c2ccd6';
        ctx.fillRect((x + ox) % size + 1, y + 1, 62, 30);
      }
    }
  } else if (type === 'asphalt') {
    ctx.fillStyle = '#475569'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#64748b' : '#334155';
      ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
  } else if (type === 'rug') {
    ctx.fillStyle = '#f1f5f9'; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 18; ctx.strokeRect(22, 22, size - 44, size - 44);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 6; ctx.strokeRect(46, 46, size - 92, size - 92);
  } else {
    ctx.fillStyle = options.tint || '#eae6df'; ctx.fillRect(0, 0, size, size);
  }

  const repeat = options.repeat || 3;
  const map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(repeat, repeat); map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(b); bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(repeat, repeat);

  return new THREE.MeshStandardMaterial({
    map: options.skeleton ? null : map,
    bumpMap: options.skeleton ? null : bumpMap,
    bumpScale: 0.02,
    color: options.tint || '#ffffff',
    roughness: options.roughness !== undefined ? options.roughness : (type === 'marble' ? 0.14 : 0.65),
    metalness: options.metalness || 0.04,
    transparent: options.transparent || false,
    opacity: options.opacity !== undefined ? options.opacity : 1.0
  });
}

function buildLushTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.22 * scale, 1.8 * scale, 10), new THREE.MeshStandardMaterial({ color: '#4a3525', roughness: 0.85 }));
  trunk.position.y = 0.9 * scale; trunk.castShadow = true;
  g.add(trunk);
  const leafCols = ['#2d4c2b', '#3a5f37', '#233d21'];
  [[0, 2.3, 0, 1.15], [0.55, 2.7, 0.35, 0.9], [-0.55, 2.6, -0.3, 0.95], [0, 3.2, 0, 0.85]].forEach(([x, y, z, r], i) => {
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), new THREE.MeshStandardMaterial({ color: leafCols[i % 3], roughness: 0.8 }));
    crown.position.set(x * scale, y * scale, z * scale); crown.castShadow = true;
    g.add(crown);
  });
  return g;
}

function buildPlanterShrub() {
  const g = new THREE.Group();
  const cols = ['#3f6236', '#4d7542', '#324f2b'];
  [[0, 0.45, 0, 0.35, 0.85], [0.18, 0.75, 0.1, 0.28, 0.75], [-0.15, 0.65, -0.1, 0.28, 0.7]].forEach(([x, y, z, r, h], i) => {
    const bush = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), new THREE.MeshStandardMaterial({ color: cols[i % 3], roughness: 0.8 }));
    bush.position.set(x, y, z); bush.castShadow = true;
    g.add(bush);
  });
  return g;
}

function buildInteriorStaircase(yStart, height, woodMat, glassMat, goldMat, walkableMeshes) {
  const g = new THREE.Group();
  const steps = 14, stepH = height / steps, stepD = 0.28, stepW = 1.15;
  for (let i = 0; i < steps; i++) {
    const tread = new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.06, stepD), woodMat);
    tread.position.set(0, yStart + (i + 1) * stepH, -i * stepD);
    tread.castShadow = true; tread.receiveShadow = true;
    g.add(tread); walkableMeshes.push(tread);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.95, steps * stepD * 1.15), glassMat);
  rail.position.set(stepW / 2 - 0.04, yStart + height / 2 + 0.45, -(steps * stepD) / 2);
  rail.rotation.x = Math.atan2(height, steps * stepD);
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, steps * stepD * 1.15), goldMat);
  topBar.position.set(stepW / 2 - 0.04, yStart + height / 2 + 0.92, -(steps * stepD) / 2);
  topBar.rotation.x = Math.atan2(height, steps * stepD);
  g.add(rail, topBar);
  return g;
}

function createProceduralCar(color = '#1e293b') {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, metalness: 0.7, roughness: 0.22 });
  const glassM = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8, roughness: 0.1 });
  const lightM = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 1.5 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.8 });
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.56, 4.2), bodyMat); chassis.position.y = 0.5; chassis.castShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.48, 2.1), glassM); cabin.position.set(0, 0.98, -0.15);
  const hl1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.08), lightM); hl1.position.set(-0.62, 0.56, 2.11);
  const hl2 = hl1.clone(); hl2.position.set(0.62, 0.56, 2.11);
  car.add(chassis, cabin, hl1, hl2);
  [[-0.9, 1.3], [0.9, 1.3], [-0.9, -1.3], [0.9, -1.3]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16), wheelMat);
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.34, wz); car.add(w);
  });
  return car;
}
  export default function Viewer3D({ wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, onToggleMode, planTrigger, customRooms }) {

  const [aiStyle, setAiStyle] = useState('modern_saudi');
  const [renderError, setRenderError] = useState('');
  const mountRef = useRef(null), cameraRef = useRef(null), controlsRef = useRef(null), rendererRef = useRef(null);
  const targetPosRef = useRef(null);
  const [walkMode, setWalkMode] = useState(false);
  const [autoTour, setAutoTour] = useState(false);
  const [isFull, setIsFull] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [measuredDist, setMeasuredDist] = useState(null);
  const [facadeView, setFacadeView] = useState(true);
  const [localFloor, setLocalFloor] = useState(floorType || 'marble');
  const [localPaint, setLocalPaint] = useState(wallColor || '#eae6df');
  const [doorStyle, setDoorStyle] = useState('wood');
  const [studioImg, setStudioImg] = useState(null);
  const [isRendering, setIsRendering] = useState(false);
    const [showRoomLabels, setShowRoomLabels] = useState(true);


  const measureModeRef = useRef(false); measureModeRef.current = measureMode;
  const walkModeRef = useRef(false); walkModeRef.current = walkMode;
  const autoTourRef = useRef(false); autoTourRef.current = autoTour;

  useEffect(() => { setLocalFloor(floorType); }, [floorType]);
  useEffect(() => { setLocalPaint(wallColor); }, [wallColor]);
    useEffect(() => {
      if (planTrigger > 0) {
        setFacadeView(false);
        setWalkMode(false);
        setAutoTour(false);
      }
    }, [planTrigger]);


  useEffect(() => {
    const container = mountRef.current; if (!container) return;
    const scene = new THREE.Scene(), walkableMeshes = [], wallColliders = [];

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = nightMode ? 0.9 : 1.15;
    rendererRef.current = renderer; container.innerHTML = ''; container.appendChild(renderer.domElement);

    const sky = new Sky(); sky.scale.setScalar(450); scene.add(sky);
    const skyU = sky.material.uniforms;
    skyU['turbidity'].value = nightMode ? 2 : 4;
    skyU['rayleigh'].value = nightMode ? 0.15 : 1.4;
    skyU['mieCoefficient'].value = 0.004;
    skyU['mieDirectionalG'].value = 0.8;
    const sunVec = new THREE.Vector3();
    sunVec.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - (nightMode ? -8 : 34)), THREE.MathUtils.degToRad(138));
    skyU['sunPosition'].value.copy(sunVec);
    scene.background = new THREE.Color(nightMode ? '#0f172a' : '#dbeafe');

    const camera = new THREE.PerspectiveCamera(walkMode || autoTour ? 60 : 42, container.clientWidth / container.clientHeight, 0.1, 1000);
    if (walkMode) camera.position.set(0, Math.max(0, activeFloor) * 3.4 + 1.72, 6.2);
    else if (facadeView) camera.position.set(0, 5.2, 27);
    else camera.position.set(17, 19 + Math.max(0, activeFloor) * 3.4, 24);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.06;
    if (walkMode) {
      controls.target.set(0, Math.max(0, activeFloor) * 3.4 + 1.68, 2.0);
      controls.maxPolarAngle = Math.PI * 0.88; controls.minDistance = 0.15; controls.maxDistance = 2.5;
    } else {
      controls.target.set(0, facadeView ? 4.4 : Math.max(0, activeFloor) * 3.4, 0);
      controls.maxPolarAngle = Math.PI / 2 - 0.01;
    }
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(nightMode ? 0x334155 : 0xffffff, nightMode ? 0.5 : 0.95));
    scene.add(new THREE.HemisphereLight(nightMode ? 0x1e3a8a : 0xffffff, 0xd6d3d1, nightMode ? 0.45 : 0.85));
    const sun = new THREE.DirectionalLight(nightMode ? 0x93c5fd : 0xfffbeb, nightMode ? 0.45 : 1.65);
    sun.position.set(22, 36, 28); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004;
    sun.shadow.camera.left = -35; sun.shadow.camera.right = 35; sun.shadow.camera.top = 35; sun.shadow.camera.bottom = -35;
    scene.add(sun);

    const street = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), createPBRMaterial('asphalt', { skeleton: isSkeletonMode, repeat: 16, roughness: 0.85 }));
    street.rotation.x = -Math.PI / 2; street.receiveShadow = true; scene.add(street);
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(42, 0.16, 38), createPBRMaterial('paver', { skeleton: isSkeletonMode, repeat: 12, roughness: 0.7 }));
    sidewalk.position.set(0, 0.08, -2); sidewalk.receiveShadow = true; scene.add(sidewalk); walkableMeshes.push(sidewalk);

    const plasterMat = createPBRMaterial('stucco', { skeleton: isSkeletonMode, tint: isSkeletonMode ? '#94a3b8' : '#e6e2da', roughness: 0.65 });
    const stoneMat = createPBRMaterial('travertine', { skeleton: isSkeletonMode, roughness: 0.7 });
    const mashMat = createPBRMaterial('mashrabiya', { skeleton: isSkeletonMode, roughness: 0.5 });
    const woodMat = createPBRMaterial('wood', { skeleton: isSkeletonMode, roughness: 0.42 });
    const darkFrame = new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.5, roughness: 0.25 });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.7, roughness: 0.1, transparent: true, opacity: 0.75 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.85, roughness: 0.2 });
    const warmLedMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#f59e0b', emissiveIntensity: nightMode ? 3.5 : 0.8 });
    const activeDoorMat = woodMat;

    if (!isSkeletonMode) {
      [-11.8, -9.8, -7.8, -5.8, 6.2, 8.0, 9.8, 11.6].forEach((sx) => {
        const s = buildPlanterShrub(); s.position.set(sx, 0.16, 10.6); scene.add(s);
      });
      const tL1 = buildLushTree(1.9); tL1.position.set(-14.2, 0.16, 6.5);
      const tL2 = buildLushTree(1.5); tL2.position.set(-15.5, 0.16, 1.5);
      const tR1 = buildLushTree(1.7); tR1.position.set(14.5, 0.16, 5.5);
      const tR2 = buildLushTree(1.4); tR2.position.set(15.8, 0.16, 0.5);
      scene.add(tL1, tL2, tR1, tR2);
    }

    if (facadeView && !walkMode && !autoTour) {
      const gWallL = new THREE.Mesh(new THREE.BoxGeometry(7.6, 3.2, 0.42), plasterMat); gWallL.position.set(-8.6, 1.76, 9.8); gWallL.castShadow = true; gWallL.receiveShadow = true;
      const sideDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.8, 0.44), darkFrame); sideDoorFrame.position.set(-13.2, 1.56, 9.6);
      const sideDoor = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.7, 0.46), activeDoorMat); sideDoor.position.set(-13.2, 1.5, 9.6);
      const gTopBeam = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.55, 6.6), plasterMat); gTopBeam.position.set(-0.2, 3.35, 6.7); gTopBeam.castShadow = true;
      const gColL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.2, 6.4), plasterMat); gColL.position.set(-4.55, 1.76, 6.7);
      const gColR = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.2, 6.4), plasterMat); gColR.position.set(4.15, 1.76, 6.7);
      const gDarkBack = new THREE.Mesh(new THREE.BoxGeometry(8.3, 3.1, 0.3), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.9 })); gDarkBack.position.set(-0.2, 1.7, 3.7);
      const gShutter = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.35, 0.16), woodMat); gShutter.position.set(-0.2, 2.42, 9.75); gShutter.castShadow = true;
      const rStoneWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.3, 0.52), stoneMat); rStoneWall.position.set(8.6, 1.8, 9.8); rStoneWall.castShadow = true; rStoneWall.receiveShadow = true;
      const rWhiteWall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.6, 0.42), plasterMat); rWhiteWall.position.set(13.2, 1.96, 9.4);
      scene.add(gWallL, sideDoorFrame, sideDoor, gTopBeam, gColL, gColR, gDarkBack, gShutter, rStoneWall, rWhiteWall);

      if (!isSkeletonMode) {
        const c1 = createProceduralCar('#0f172a'); c1.position.set(-2.1, 0.16, 7.2);
        const c2 = createProceduralCar('#cbd5e1'); c2.position.set(1.7, 0.16, 7.2);
        const c3 = createProceduralCar('#1e293b'); c3.position.set(14.5, 0.16, 13.2); c3.rotation.y = Math.PI / 2;
        scene.add(c1, c2, c3);
      }

      const mainMass = new THREE.Mesh(new THREE.BoxGeometry(18.2, 4.3, 12.5), plasterMat); mainMass.position.set(0.4, 6.2, -1.2); mainMass.castShadow = true; mainMass.receiveShadow = true;
      const topTrim = new THREE.Mesh(new THREE.BoxGeometry(18.3, 0.12, 12.6), darkFrame); topTrim.position.set(0.4, 8.38, -1.2);
      const rightMash = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.9, 0.12), mashMat); rightMash.position.set(5.4, 6.2, 5.08);
      const rightStoneSide = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.1, 4.2), stoneMat); rightStoneSide.position.set(9.6, 6.1, 2.8);
      const leftStoneBox = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.8, 3.2), stoneMat); leftStoneBox.position.set(-7.2, 4.4, 5.2); leftStoneBox.castShadow = true;
      const leftUpperMash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 0.15), mashMat); leftUpperMash.position.set(-8.1, 7.0, 4.8);
      const leftWinF = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.2, 0.25), darkFrame); leftWinF.position.set(-5.8, 7.0, 4.85);
      const leftWinG = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.02, 0.28), glassMat); leftWinG.position.set(-5.8, 7.0, 4.85);
      const roofSuite = new THREE.Mesh(new THREE.BoxGeometry(12.8, 2.6, 9.8), plasterMat); roofSuite.position.set(1.2, 9.6, -2.4); roofSuite.castShadow = true;
      scene.add(mainMass, topTrim, rightMash, rightStoneSide, leftStoneBox, leftUpperMash, leftWinF, leftWinG, roofSuite);
    } else {
      const fenceMat = createPBRMaterial('stucco', { skeleton: isSkeletonMode, tint: isSkeletonMode ? '#64748b' : '#f8fafc', roughness: 0.55 });
      [[0, -16, 32, 2.8, 0.32], [0, 16, 32, 2.8, 0.32], [-16, 0, 0.32, 32, 2.8], [16, 0, 0.32, 32, 2.8]].forEach(([x, z, w, d, h]) => {
        const fm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat); fm.position.set(x, h / 2 + 0.16, z); fm.castShadow = true; fm.receiveShadow = true;
        scene.add(fm); wallColliders.push(fm);
      });

      if (!isSkeletonMode) {
        const poolB = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 3.8), createPBRMaterial('travertine', { roughness: 0.3 })); poolB.position.set(8.8, 0.28, 11.8);
        const poolW = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.28, 3.1), new THREE.MeshStandardMaterial({ color: '#06b6d4', roughness: 0.1, metalness: 0.2 })); poolW.position.set(8.8, 0.32, 11.8);
        scene.add(poolB, poolW);
      }

      let minX = -8, maxX = 8, minZ = -10, maxZ = 10;
      if (wallSegments.length > 0) {
        minX = Infinity; maxX = -Infinity; minZ = Infinity; maxZ = -Infinity;
        wallSegments.forEach(([x1, z1, x2, z2]) => {
          minX = Math.min(minX, x1, x2); maxX = Math.max(maxX, x1, x2);
          minZ = Math.min(minZ, z1, z2); maxZ = Math.max(maxZ, z1, z2);
        });
      }
      const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, slabW = Math.max(8, (maxX - minX)), slabD = Math.max(8, (maxZ - minZ));
      const validTex = ['marble', 'porcelain', 'ceramic', 'terrazzo', 'parquet', 'walnut'].includes(localFloor) ? localFloor : 'marble';
      const innerFloorMat = createPBRMaterial(validTex, { skeleton: isSkeletonMode, repeat: 6 });
      const wallMat = createPBRMaterial('stucco', { skeleton: isSkeletonMode, tint: isSkeletonMode ? '#64748b' : localPaint, roughness: 0.45, transparent: !isSkeletonMode && !walkMode && !autoTour, opacity: (!isSkeletonMode && !walkMode && !autoTour) ? 0.92 : 1.0 });
      const maxRenderFloor = activeFloor === -1 ? 2 : ((walkMode || autoTour) ? Math.max(activeFloor, 1) : activeFloor);

      for (let fl = 0; fl <= maxRenderFloor; fl++) {
        const yBase = fl * 3.4 + 0.16, scaleFloor = fl === 2 ? 0.65 : 1.0;
        const cols = 18, rows = 18;
        const cellW = (slabW * scaleFloor) / cols, cellD = (slabD * scaleFloor) / rows;
        const startX = cx - (slabW * scaleFloor) / 2, startZ = cz - (slabD * scaleFloor) / 2;
        const scaledSegs = wallSegments.map(([x1, z1, x2, z2]) => [
          cx + (x1 - cx) * scaleFloor, cz + (z1 - cz) * scaleFloor,
          cx + (x2 - cx) * scaleFloor, cz + (z2 - cz) * scaleFloor
        ]);
        const ceilMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 });
        const colMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#94a3b8' : '#e2e8f0', roughness: 0.5 });

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const px = startX + (c + 0.5) * cellW, pz = startZ + (r + 0.5) * cellD;
            let hitL = false, hitR = false, hitT = false, hitB = false;
            for (let k = 0; k < scaledSegs.length; k++) {
              const [x1, z1, x2, z2] = scaledSegs[k];
              if ((z1 <= pz && z2 >= pz) || (z2 <= pz && z1 >= pz)) {
                const ix = x1 + ((pz - z1) / ((z2 - z1) || 0.0001)) * (x2 - x1);
                if (ix <= px + cellW * 0.6) hitL = true;
                if (ix >= px - cellW * 0.6) hitR = true;
              }
              if ((x1 <= px && x2 >= px) || (x2 <= px && x1 >= px)) {
                const iz = z1 + ((px - x1) / ((x2 - x1) || 0.0001)) * (z2 - z1);
                if (iz <= pz + cellD * 0.6) hitT = true;
                if (iz >= pz - cellD * 0.6) hitB = true;
              }
            }
            if ((hitL && hitR) || (hitT && hitB)) {
              const tile = new THREE.Mesh(new THREE.BoxGeometry(cellW * 1.02, 0.25, cellD * 1.02), innerFloorMat);
              tile.position.set(px, yBase + 0.12, pz); tile.receiveShadow = true; scene.add(tile); walkableMeshes.push(tile);
              if (!isSkeletonMode && (walkMode || autoTour || fl < maxRenderFloor)) {
                const cTile = new THREE.Mesh(new THREE.BoxGeometry(cellW * 1.01, 0.12, cellD * 1.01), ceilMat);
                cTile.position.set(px, yBase + 3.22, pz); scene.add(cTile);
              }
            }
          }
        }
        const rl = new THREE.PointLight(0xfffbeb, nightMode ? 3.2 : 1.8, 24);
        rl.position.set(cx, yBase + 2.85, cz); scene.add(rl);
        const joints = new Set();
        scaledSegs.forEach(([x1, z1, x2, z2]) => {
          [[x1, z1], [x2, z2]].forEach(([jx, jz]) => {
            const key = Math.round(jx) + ',' + Math.round(jz);
            if (!joints.has(key) && joints.size < 36) {
              joints.add(key);
              const colMesh = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.25, 0.35), colMat);
              colMesh.position.set(jx, yBase + 1.62, jz); colMesh.castShadow = true; scene.add(colMesh);
            }
          });
        });
        if (!isSkeletonMode && fl === 0) {
          const st = buildInteriorStaircase(yBase + 0.24, 3.4, woodMat, glassMat, goldMat, walkableMeshes);
          st.position.set(cx, 0, cz + 1.5); scene.add(st);
        }

        wallSegments.forEach(([x1, z1, x2, z2], idx) => {
          const sx1 = cx + (x1 - cx) * scaleFloor, sz1 = cz + (z1 - cz) * scaleFloor, sx2 = cx + (x2 - cx) * scaleFloor, sz2 = cz + (z2 - cz) * scaleFloor;
          const dx = sx2 - sx1, dz = sz2 - sz1, length = Math.sqrt(dx * dx + dz * dz); if (length < 0.15) return;
          const midX = (sx1 + sx2) / 2, midZ = (sz1 + sz2) / 2, angle = -Math.atan2(dz, dx);
          const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 3.2, 0.22), wallMat);
          wall.position.set(midX, yBase + 1.6, midZ); wall.rotation.y = angle; wall.castShadow = true; wall.receiveShadow = true;
          scene.add(wall); wallColliders.push(wall);

          if (!isSkeletonMode && length >= 3.0) {
            if (idx % 2 === 0) {
              const wf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.45, 0.27), darkFrame); wf.position.set(midX, yBase + 1.75, midZ); wf.rotation.y = angle;
              const wg = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.28, 0.29), glassMat); wg.position.set(midX, yBase + 1.75, midZ); wg.rotation.y = angle;
              scene.add(wf, wg);
            } else {
              const df = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.3, 0.26), darkFrame); df.position.set(midX, yBase + 1.15, midZ); df.rotation.y = angle;
              const dl = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.2, 0.28), activeDoorMat); dl.position.set(midX, yBase + 1.1, midZ); dl.rotation.y = angle;
              scene.add(df, dl);
            }
          }
        });
      }

      if (!isSkeletonMode) {
        const sc = activeFloor === 2 ? 0.65 : 1.0, fy = Math.max(0, activeFloor) * 3.4 + 0.42, roomX = cx + slabW * 0.22 * sc, roomZ = cz + slabD * 0.22 * sc;
        const rug = new THREE.Mesh(new THREE.BoxGeometry(3.4 * sc, 0.03, 2.5 * sc), createPBRMaterial('rug', { repeat: 1, roughness: 0.92 }));
        rug.position.set(roomX, fy + 0.02, roomZ); rug.receiveShadow = true; scene.add(rug);
        const woodM = createPBRMaterial('walnut', { roughness: 0.32 }), beigeM = new THREE.MeshStandardMaterial({ color: '#f5f5f4', roughness: 0.55 }), navyM = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.65 });

        const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(2.6 * sc, 0.42, 0.85 * sc), navyM); sofaBase.position.set(roomX, fy + 0.21, roomZ - 0.85 * sc); sofaBase.castShadow = true;
        const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.6 * sc, 0.55, 0.2 * sc), navyM); sofaBack.position.set(roomX, fy + 0.65, roomZ - 1.18 * sc);
        const coffeeT = new THREE.Mesh(new THREE.BoxGeometry(1.2 * sc, 0.38, 0.7 * sc), woodM); coffeeT.position.set(roomX, fy + 0.19, roomZ + 0.15 * sc);
        scene.add(sofaBase, sofaBack, coffeeT);

        const dx = cx - slabW * 0.22 * sc, dz = cz + slabD * 0.22 * sc;
        const dTop = new THREE.Mesh(new THREE.BoxGeometry(2.0 * sc, 0.08, 1.0 * sc), woodM); dTop.position.set(dx, fy + 0.75, dz); dTop.castShadow = true;
        const dBase = new THREE.Mesh(new THREE.BoxGeometry(0.9 * sc, 0.72, 0.4 * sc), goldMat); dBase.position.set(dx, fy + 0.36, dz); scene.add(dTop, dBase);
        [[-0.65, -0.68], [0, -0.68], [0.65, -0.68], [-0.65, 0.68], [0, 0.68], [0.65, 0.68]].forEach(([ox, oz]) => {
          const ch = new THREE.Mesh(new THREE.BoxGeometry(0.38 * sc, 0.45, 0.38 * sc), navyM); ch.position.set(dx + ox * sc, fy + 0.22, dz + oz * sc); ch.castShadow = true; scene.add(ch);
        });

        const kx = cx + slabW * 0.22 * sc, kz = cz - slabD * 0.25 * sc;
        const kC = new THREE.Mesh(new THREE.BoxGeometry(2.4 * sc, 0.88, 0.65 * sc), beigeM); kC.position.set(kx, fy + 0.44, kz); kC.castShadow = true;
        const kT = new THREE.Mesh(new THREE.BoxGeometry(2.45 * sc, 0.05, 0.7 * sc), createPBRMaterial('marble', { roughness: 0.12 })); kT.position.set(kx, fy + 0.9, kz); scene.add(kC, kT);

        const bx = cx - slabW * 0.22 * sc, bz = cz - slabD * 0.24 * sc;
        const bed = new THREE.Mesh(new THREE.BoxGeometry(1.9 * sc, 0.42, 2.1 * sc), woodM); bed.position.set(bx, fy + 0.21, bz); bed.castShadow = true;
        const matt = new THREE.Mesh(new THREE.BoxGeometry(1.75 * sc, 0.22, 1.95 * sc), beigeM); matt.position.set(bx, fy + 0.52, bz);
        const head = new THREE.Mesh(new THREE.BoxGeometry(2.0 * sc, 1.15, 0.14), navyM); head.position.set(bx, fy + 0.65, bz - 0.98 * sc); scene.add(bed, matt, head);
      }
    }
    const raycaster = new THREE.Raycaster(), downRay = new THREE.Raycaster(), colRay = new THREE.Raycaster(), mouse = new THREE.Vector2();
    let measurePoints = [], measureGroup = new THREE.Group(); scene.add(measureGroup);
    const clickRing = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.32, 24), new THREE.MeshBasicMaterial({ color: '#10b981', side: THREE.DoubleSide }));
    clickRing.rotation.x = -Math.PI / 2; clickRing.visible = false; scene.add(clickRing);

    const onPointerDown = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      if (measureModeRef.current) {
        const hits = raycaster.intersectObjects(scene.children, true);
        if (hits.length > 0) {
          const pt = hits[0].point;
          if (measurePoints.length === 2) { measurePoints = []; measureGroup.clear(); }
          measurePoints.push(pt);
          const dot = new THREE.Mesh(new THREE.SphereGeometry(0.16), new THREE.MeshBasicMaterial({ color: '#ef4444' })); dot.position.copy(pt); measureGroup.add(dot);
          if (measurePoints.length === 2) {
            setMeasuredDist(measurePoints[0].distanceTo(measurePoints[1]).toFixed(2));
            measureGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(measurePoints), new THREE.LineBasicMaterial({ color: '#ef4444' })));
          }
        }
        return;
      }

      if (walkModeRef.current && event.detail === 2 && walkableMeshes.length > 0) {
        const floorHits = raycaster.intersectObjects(walkableMeshes, false);
        if (floorHits.length > 0) {
          const dest = floorHits[0].point;
          targetPosRef.current = new THREE.Vector3(dest.x, dest.y + 1.68, dest.z);
          clickRing.position.set(dest.x, dest.y + 0.03, dest.z);
          clickRing.visible = true;
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const keys = {};
    const onKeyDown = (e) => { keys[e.code] = true; targetPosRef.current = null; setAutoTour(false); }, onKeyUp = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp);

    const canMoveTo = (dirVec, dist) => {
      if (!walkModeRef.current || wallColliders.length === 0) return true;
      colRay.set(new THREE.Vector3(camera.position.x, camera.position.y - 0.4, camera.position.z), dirVec.clone().normalize());
      const hits = colRay.intersectObjects(wallColliders, false);
      return !(hits.length > 0 && hits[0].distance < dist + 0.45);
    };

    const tourWaypoints = [
      { pos: new THREE.Vector3(0, 5.2, 26), tgt: new THREE.Vector3(0, 4.4, 0) },
      { pos: new THREE.Vector3(-4, 2.4, 15.5), tgt: new THREE.Vector3(0, 2.0, 4) },
      { pos: new THREE.Vector3(-2.5, 1.75, -2.5), tgt: new THREE.Vector3(-3, 1.65, -7.5) },
      { pos: new THREE.Vector3(-1.2, 1.75, 3.8), tgt: new THREE.Vector3(-3.5, 1.5, 6.5) },
      { pos: new THREE.Vector3(2.5, 1.75, 4.0), tgt: new THREE.Vector3(4.8, 1.5, 5.8) }
    ];
    let tourIdx = 0;

    let animId;
    if (showRoomLabels && !facadeView) {
      const dFl = Math.max(0, activeFloor);
      const lY = dFl * 3.4 + 2.85;
      const rms = (customRooms && customRooms.length > 0) ? customRooms.filter(r => activeFloor === -1 || r.floor === dFl).map(r => ({ n: r.name, d: r.dim, x: r.x, z: r.z })) : [];

      rms.forEach((rm) => {
        const c = document.createElement('canvas');
        c.width = 360; c.height = 110;
        const ctx = c.getContext('2d');
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.beginPath(); ctx.roundRect(10, 10, 340, 90, 22); ctx.fill();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(rm.n, 180, 48);
        ctx.fillStyle = '#34d399'; ctx.font = 'bold 21px sans-serif';
        ctx.fillText(rm.d, 180, 82);
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
        sp.position.set(rm.x, lY, rm.z);
        sp.scale.set(3.4, 1.05, 1);
        scene.add(sp);
      });
    }

    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (autoTourRef.current) {
        const wp = tourWaypoints[tourIdx];
        camera.position.lerp(wp.pos, 0.018);
        controls.target.lerp(wp.tgt, 0.022);
        if (camera.position.distanceTo(wp.pos) < 0.65) {
          tourIdx = (tourIdx + 1) % tourWaypoints.length;
        }
      } else {
        const speed = walkModeRef.current ? 0.12 : 0.25, forward = new THREE.Vector3();
        camera.getWorldDirection(forward); forward.y = 0; forward.normalize();
        const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
        let moved = false;

        if ((keys['KeyW'] || keys['ArrowUp']) && canMoveTo(forward, speed)) { camera.position.addScaledVector(forward, speed); controls.target.addScaledVector(forward, speed); moved = true; }
        if ((keys['KeyS'] || keys['ArrowDown']) && canMoveTo(forward.clone().negate(), speed)) { camera.position.addScaledVector(forward, -speed); controls.target.addScaledVector(forward, -speed); moved = true; }
        if ((keys['KeyD'] || keys['ArrowRight']) && canMoveTo(right, speed)) { camera.position.addScaledVector(right, speed); controls.target.addScaledVector(right, speed); moved = true; }
        if ((keys['KeyA'] || keys['ArrowLeft']) && canMoveTo(right.clone().negate(), speed)) { camera.position.addScaledVector(right, -speed); controls.target.addScaledVector(right, -speed); moved = true; }

        if (walkModeRef.current && targetPosRef.current) {
          const diff = new THREE.Vector3().subVectors(targetPosRef.current, camera.position);
          diff.y = 0;
          if (diff.length() > 0.15 && canMoveTo(diff, 0.12)) {
            const step = diff.normalize().multiplyScalar(0.12);
            camera.position.add(step); controls.target.add(step); moved = true;
          } else {
            targetPosRef.current = null; clickRing.visible = false;
          }
        }

        if (walkModeRef.current && moved && walkableMeshes.length > 0) {
          downRay.set(new THREE.Vector3(camera.position.x, camera.position.y + 0.6, camera.position.z), new THREE.Vector3(0, -1, 0));
          const groundHits = downRay.intersectObjects(walkableMeshes, false);
          if (groundHits.length > 0) {
            const dy = (groundHits[0].point.y + 1.68) - camera.position.y;
            camera.position.y += dy * 0.25; controls.target.y += dy * 0.25;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight; camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [wallSegments, finishLevel, localFloor, localPaint, doorStyle, isSkeletonMode, activeFloor, walkMode, autoTour, nightMode, facadeView, showRoomLabels, customRooms]);
    


  const jumpToRoom = (rx, rz, tx, tz) => {
    setFacadeView(false); setAutoTour(false); setWalkMode(true); targetPosRef.current = null;
    setTimeout(() => {
      if (cameraRef.current && controlsRef.current) {
        const y = Math.max(0, activeFloor) * 3.4 + 1.68;
        cameraRef.current.position.set(rx, y, rz);
        controlsRef.current.target.set(tx, y, tz);
      }
    }, 50);
  };

  const resetOrbit = () => {
    setWalkMode(false); setFacadeView(false); setAutoTour(false); targetPosRef.current = null;
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(17, 19 + Math.max(0, activeFloor) * 3.4, 24);
      controlsRef.current.target.set(0, Math.max(0, activeFloor) * 3.4, 0);
    }
  };

  
  const moveStep = (dir) => {
    if (!cameraRef.current || !controlsRef.current) return;
    setFacadeView(false); setAutoTour(false); setWalkMode(true);
    const cam = cameraRef.current, ctrl = controlsRef.current;
    const forward = new THREE.Vector3();
    cam.getWorldDirection(forward); forward.y = 0; forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, cam.up).normalize();
    const step = 1.1;

    if (dir === 'fwd') { cam.position.addScaledVector(forward, step); ctrl.target.addScaledVector(forward, step); }
    if (dir === 'back') { cam.position.addScaledVector(forward, -step); ctrl.target.addScaledVector(forward, -step); }
    if (dir === 'right') { cam.position.addScaledVector(right, step); ctrl.target.addScaledVector(right, step); }
    if (dir === 'left') { cam.position.addScaledVector(right, -step); ctrl.target.addScaledVector(right, -step); }
    if (dir === 'turnL' || dir === 'turnR') {
      const angle = dir === 'turnL' ? 0.35 : -0.35;
      const offset = new THREE.Vector3().subVectors(ctrl.target, cam.position);
      offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
      ctrl.target.copy(cam.position).add(offset);
    }
    if (Math.abs(cam.position.x) < 1.2 && cam.position.z <= 2.2 && cam.position.z >= -2.5 && cam.position.y < 5.0) {
      const progress = Math.max(0, Math.min(1, (2.0 - cam.position.z) / 3.9));
      const newY = 1.84 + progress * 3.4;
      const dy = newY - cam.position.y;
      cam.position.y += dy; ctrl.target.y += dy;
    }
  };

  const goToStairs = () => {
    setFacadeView(false); setAutoTour(false); setWalkMode(true);
    setTimeout(() => {
      if (cameraRef.current && controlsRef.current) {
        cameraRef.current.position.set(0, 1.84, 3.2);
        controlsRef.current.target.set(0, 2.3, -1.5);
      }
    }, 60);
  };


   

  const captureStudioRender = async (useAI = true) => {
    if (!rendererRef.current || !mountRef.current) return;
    setIsRendering(true);
    setRenderError('');
       const renderer = rendererRef.current;
    const rawSnapshot = renderer.domElement.toDataURL('image/jpeg', 0.92);


    if (!useAI) {
      setStudioImg(rawSnapshot);
      setIsRendering(false);
      return;
    }

    try {
      const response = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: rawSnapshot,
          style: aiStyle,
          isExterior: facadeView && !walkMode
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'تعذر الاتصال بمحرك الرندر السحابي');
      setStudioImg(data.renderedImage || rawSnapshot);
      if (data.message) setRenderError(data.message);
    } catch (err) {
      setStudioImg(rawSnapshot);
      setRenderError(err.message);
    } finally {
      setIsRendering(false);
    }
  };

  return (
    <div className={isFull ? 'fixed inset-0 z-[100] w-screen h-screen bg-slate-900' : 'relative w-full h-[650px] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-xl bg-slate-900'}>
      <div ref={mountRef} className={`w-full h-full ${measureMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`} />
      <div className="absolute top-4 right-4 left-4 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
        <div className="flex flex-wrap gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={() => { setWalkMode(false); setAutoTour(false); setFacadeView(true); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${facadeView ? 'bg-indigo-700 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>🏛️ الواجهة المودرن</button>
          <button onClick={resetOrbit} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!walkMode && !facadeView && !autoTour ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>منظور جوي 3D</button>
          <button onClick={() => { setFacadeView(false); setWalkMode(false); setAutoTour(!autoTour); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${autoTour ? 'bg-rose-600 text-white animate-pulse' : 'bg-rose-50 text-rose-800 hover:bg-rose-100'}`}>🎬 {autoTour ? 'إيقاف الجولة' : 'جولة سينمائية'}</button>
          <button onClick={() => jumpToRoom(-3, -3.2, -3, -7.8)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700">المجلس</button>
          <button onClick={() => jumpToRoom(-1.5, 4.0, -3.5, 6.5)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-800 text-white hover:bg-blue-900">الطعام</button>
          <button onClick={() => jumpToRoom(2.5, 4.0, 4.8, 5.8)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-600 text-white hover:bg-amber-700">النوم</button>
                    <button onClick={goToStairs} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-purple-700 text-white hover:bg-purple-800">🪜 السلم</button>

          <button onClick={() => { setMeasureMode(!measureMode); setMeasuredDist(null); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${measureMode ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'}`}>📏 {measureMode ? 'إيقاف' : 'ليزر'}</button>
        </div>          <button onClick={() => setShowRoomLabels(!showRoomLabels)} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${showRoomLabels ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700'}`}>🏷️ الغرف</button>

        <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={() => { setIsFull(!isFull); setTimeout(() => window.dispatchEvent(new Event('resize')), 80); }} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-950 text-white hover:bg-blue-900 transition">{isFull ? '✕' : '⛶'}</button>
          <select value={aiStyle} onChange={(e) => setAiStyle(e.target.value)} className="px-2 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-800 border border-slate-300 outline-none">
            <option value="modern_saudi">طراز مودرن سعودي</option>
            <option value="neoclassic">طراز نيوكلاسيك</option>
            <option value="minimalist">طراز مينيمال</option>
          </select>
          <button onClick={() => captureStudioRender(true)} disabled={isRendering} className="px-3 py-1.5 rounded-lg text-xs font-extrabold bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow hover:opacity-95 transition">
            {isRendering ? '⏳ جاري التوليد الواقعي...' : '✨ تصوير سينمائي واقعي 8K'}
          </button>
          <button onClick={() => captureStudioRender(false)} disabled={isRendering} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 transition">📸 4K</button>
          <button onClick={() => setNightMode(!nightMode)} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${nightMode ? 'bg-indigo-900 text-amber-300' : 'bg-amber-100 text-amber-900'}`}>{nightMode ? '☀️' : '🌙'}</button>
          <button onClick={() => onToggleMode(true)} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${isSkeletonMode ? 'bg-slate-800 text-white' : 'text-slate-600'}`}>العظم</button>
          <button onClick={() => onToggleMode(false)} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${!isSkeletonMode ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}>التشطيب</button>
        </div>
      </div>

      {studioImg && (
        <div className="fixed inset-0 z-[150] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-5xl w-full overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="bg-amber-500 text-slate-950 text-xs font-black px-2.5 py-0.5 rounded-full">AI PHOTOREALISTIC 8K</span>
                <h3 className="text-white font-bold text-sm">استوديو الرندر السينمائي الواقعي - منصة ناس العالمية</h3>
              </div>
              <button onClick={() => setStudioImg(null)} className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-xl text-xs font-bold">✕ إغلاق</button>
            </div>
            {renderError && (
              <div className="bg-amber-500/20 border-b border-amber-500/40 px-6 py-2 text-amber-300 text-xs font-bold">
                ⚠️ تنبيه: {renderError}
              </div>
            )}
            <div className="p-4 bg-black flex justify-center">
              <img src={studioImg} alt="AI 8K Render" className="max-h-[66vh] w-auto rounded-xl object-contain" />
            </div>
            <div className="px-6 py-4 bg-slate-900 border-t border-slate-800 flex flex-wrap justify-between items-center gap-3">
                                      <span className="text-xs text-slate-400">معالجة معمارية واقعية (V-Ray / Lumion AI Engine)</span>
              <a href={studioImg} download="NAS_GLOBAL_AI_8K_Render.png" target="_blank" rel="noreferrer" className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black px-5 py-2.5 rounded-xl text-xs transition shadow-lg">
                ⬇️ تحميل الصورة الواقعية الكاملة
              </a>
            </div>
          </div>
        </div>
      )}

      {measureMode && (
        <div className="absolute top-16 right-4 bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg">
          {measuredDist ? `المسافة المقاسة: ${measuredDist} متر` : 'انقر نقطتين على المجسم لقياس المسافة بالمتر'}
        </div>
      )}
      <div className="absolute bottom-3 right-4 bg-blue-950/85 text-white text-xs px-3.5 py-2 rounded-xl backdrop-blur">
        {autoTour ? '🎬 جولة تصوير سينمائية جارية...' : walkMode ? '🚶 وضع التجول الداخلي: استخدم WASD للمشي أو انقر مرتين على أي أرضية' : 'اختر الطراز المعماري واضغط "✨ تصوير سينمائي واقعي 8K" لتحويل المجسم إلى صورة فوتوغرافية حقيقية'}
      </div>
                        <div className="absolute bottom-3 left-4 flex items-center gap-1.5 bg-white/95 backdrop-blur p-2 rounded-2xl shadow-xl pointer-events-auto border border-slate-200">
        <button onClick={() => moveStep('turnL')} className="w-8 h-8 rounded-lg bg-indigo-100 hover:bg-indigo-700 hover:text-white text-indigo-900 font-bold text-sm transition" title="التفاف يسار">↺</button>
        <button onClick={() => moveStep('left')} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-900 hover:text-white font-bold text-sm transition" title="خطوة يسار">◀</button>
        <div className="flex flex-col gap-1">
          <button onClick={() => moveStep('fwd')} className="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition" title="تقدم / صعود السلم">▲</button>
          <button onClick={() => moveStep('back')} className="w-8 h-8 rounded-lg bg-slate-200 hover:bg-blue-900 hover:text-white font-bold text-sm transition" title="رجوع للخلف">▼</button>
        </div>
        <button onClick={() => moveStep('right')} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-blue-900 hover:text-white font-bold text-sm transition" title="خطوة يمين">▶</button>
        <button onClick={() => moveStep('turnR')} className="w-8 h-8 rounded-lg bg-indigo-100 hover:bg-indigo-700 hover:text-white text-indigo-900 font-bold text-sm transition" title="التفاف يمين">↻</button>
      </div>
          </div>
  );
}

