import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

function createPBRMaterial(type, options = {}) {
  const size = 512;
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  const b = document.createElement('canvas'); b.width = size; b.height = size;
  const bctx = b.getContext('2d');
  bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, size, size);

  if (type === 'stone' || type === 'travertine') {
    ctx.fillStyle = '#dfd3c3'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 64) {
      ctx.fillStyle = y % 128 === 0 ? 'rgba(195,180,162,0.35)' : 'rgba(235,226,214,0.35)';
      ctx.fillRect(0, y + 2, size, 60);
      ctx.strokeStyle = 'rgba(110, 95, 78, 0.45)'; ctx.lineWidth = 2; ctx.strokeRect(0, y, size, 64);
      bctx.strokeStyle = '#202020'; bctx.lineWidth = 3; bctx.strokeRect(0, y, size, 64);
    }
  } else if (type === 'mashrabiya' || type === 'louvers') {
    ctx.fillStyle = '#7c4a27'; ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 16) {
      ctx.fillStyle = '#5c3419'; ctx.fillRect(x, 0, 9, size);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 9, 0, 7, size);
      bctx.fillStyle = '#ffffff'; bctx.fillRect(x, 0, 9, size);
      bctx.fillStyle = '#101010'; bctx.fillRect(x + 9, 0, 7, size);
    }
  } else if (type === 'wood' || type === 'parquet') {
    ctx.fillStyle = '#9a5b2e'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#874c23' : '#ab693a'; ctx.fillRect(0, y + 1, size, 30);
      ctx.strokeStyle = 'rgba(40,20,10,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(0, y, size, 32);
      bctx.strokeStyle = '#303030'; bctx.lineWidth = 2; bctx.strokeRect(0, y, size, 32);
    }
  } else if (type === 'walnut') {
    ctx.fillStyle = '#4a210b'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#3d1906' : '#59290f'; ctx.fillRect(0, y + 1, size, 30);
      bctx.strokeStyle = '#303030'; bctx.lineWidth = 2; bctx.strokeRect(0, y, size, 32);
    }
  } else if (type === 'marble') {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      ctx.beginPath(); ctx.moveTo(Math.random() * size, 0);
      ctx.bezierCurveTo(Math.random() * size, size * 0.33, Math.random() * size, size * 0.66, Math.random() * size, size);
      ctx.stroke();
    }
  } else if (type === 'porcelain' || type === 'ceramic') {
    ctx.fillStyle = type === 'porcelain' ? '#cbd5e1' : '#e7e5e4'; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(100,116,139,0.28)'; ctx.lineWidth = 2;
    for (let g = 0; g < size; g += 128) {
      ctx.strokeRect(g, 0, 128, size); ctx.strokeRect(0, g, size, 128);
      bctx.strokeStyle = '#404040'; bctx.lineWidth = 2; bctx.strokeRect(g, 0, 128, size);
    }
  } else if (type === 'paver') {
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 32) {
      for (let x = 0; x < size; x += 64) {
        const ox = (y / 32) % 2 === 0 ? 0 : 32;
        ctx.fillStyle = (x + y) % 64 === 0 ? '#a8b5c4' : '#8896a8';
        ctx.fillRect((x + ox) % size + 1, y + 1, 62, 30);
        bctx.strokeStyle = '#303030'; bctx.lineWidth = 2; bctx.strokeRect((x + ox) % size, y, 64, 32);
      }
    }
  } else if (type === 'asphalt') {
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#334155' : '#0f172a';
      ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
  } else if (type === 'rug') {
    ctx.fillStyle = '#f1f5f9'; ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 18; ctx.strokeRect(22, 22, size - 44, size - 44);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 6; ctx.strokeRect(46, 46, size - 92, size - 92);
  } else {
    ctx.fillStyle = options.tint || '#f8fafc'; ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 2500; i++) {
      ctx.fillStyle = 'rgba(0,0,0,0.02)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
  }

  const repeat = options.repeat || 3;
  const map = new THREE.CanvasTexture(c); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(repeat, repeat); map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(b); bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping; bumpMap.repeat.set(repeat, repeat);

  return new THREE.MeshStandardMaterial({
    map: options.skeleton ? null : map,
    bumpMap: options.skeleton ? null : bumpMap,
    bumpScale: 0.018,
    color: options.tint || '#ffffff',
    roughness: options.roughness !== undefined ? options.roughness : (type === 'marble' ? 0.1 : 0.5),
    metalness: options.metalness || 0.08,
    transparent: options.transparent || false,
    opacity: options.opacity !== undefined ? options.opacity : 1.0
  });
}

function buildLushTree(scale = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * scale, 0.24 * scale, 1.5 * scale, 10), new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.85 }));
  trunk.position.y = 0.75 * scale; trunk.castShadow = true;
  g.add(trunk);
  const leafCols = ['#15803d', '#166534', '#22c55e'];
  [[0, 1.9, 0, 1.05], [0.45, 2.3, 0.3, 0.8], [-0.45, 2.2, -0.25, 0.85], [0, 2.7, 0, 0.75]].forEach(([x, y, z, r], i) => {
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), new THREE.MeshStandardMaterial({ color: leafCols[i % 3], roughness: 0.75 }));
    crown.position.set(x * scale, y * scale, z * scale); crown.castShadow = true;
    g.add(crown);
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

function createProceduralCar() {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.14, clearcoat: 1.0 });
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#38bdf8', metalness: 0.2, roughness: 0.05, opacity: 0.65, transparent: true });
  const wheelMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.8 });
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.58, 4.3), bodyMat); chassis.position.y = 0.52; chassis.castShadow = true;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.52, 2.2), glassM); cabin.position.set(0, 1.02, -0.15);
  car.add(chassis, cabin);
  [[-0.92, 1.3], [0.92, 1.3], [-0.92, -1.3], [0.92, -1.3]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.24, 16), wheelMat);
    w.rotation.z = Math.PI / 2; w.position.set(wx, 0.36, wz); car.add(w);
  });
  return car;
}
export default function Viewer3D({ wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, onToggleMode }) {
  const mountRef = useRef(null), cameraRef = useRef(null), controlsRef = useRef(null), rendererRef = useRef(null), composerRef = useRef(null);
  const targetPosRef = useRef(null);
  const [walkMode, setWalkMode] = useState(false);
  const [autoTour, setAutoTour] = useState(false);
  const [isFull, setIsFull] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [measuredDist, setMeasuredDist] = useState(null);
  const [facadeView, setFacadeView] = useState(false);
  const [localFloor, setLocalFloor] = useState(floorType || 'marble');
  const [localPaint, setLocalPaint] = useState(wallColor || '#f8fafc');
  const [doorStyle, setDoorStyle] = useState('wood');
  const [studioImg, setStudioImg] = useState(null);
  const [studioRes, setStudioRes] = useState('8K');
  const [isRendering, setIsRendering] = useState(false);

  const measureModeRef = useRef(false); measureModeRef.current = measureMode;
  const walkModeRef = useRef(false); walkModeRef.current = walkMode;
  const autoTourRef = useRef(false); autoTourRef.current = autoTour;

  useEffect(() => { setLocalFloor(floorType); }, [floorType]);
  useEffect(() => { setLocalPaint(wallColor); }, [wallColor]);
  useEffect(() => { setFacadeView(false); setAutoTour(false); }, [wallSegments]);

  useEffect(() => {
    const container = mountRef.current; if (!container) return;
    const scene = new THREE.Scene(), walkableMeshes = [], wallColliders = [];

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = nightMode ? 1.18 : 1.06;
    rendererRef.current = renderer; container.innerHTML = ''; container.appendChild(renderer.domElement);

    const sky = new Sky(); sky.scale.setScalar(450); scene.add(sky);
    const skyU = sky.material.uniforms;
    skyU['turbidity'].value = nightMode ? 2 : 5; skyU['rayleigh'].value = nightMode ? 0.2 : 1.6;
    skyU['mieCoefficient'].value = 0.005; skyU['mieDirectionalG'].value = 0.82;
    const sunVec = new THREE.Vector3();
    sunVec.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - (nightMode ? -8 : 26)), THREE.MathUtils.degToRad(142));
    skyU['sunPosition'].value.copy(sunVec);
    scene.fog = new THREE.FogExp2(nightMode ? '#090d16' : '#e2e8f0', 0.0015);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = nightMode ? 0.22 : 0.52;

    const camera = new THREE.PerspectiveCamera(walkMode || autoTour ? 62 : 45, container.clientWidth / container.clientHeight, 0.1, 1000);
    if (walkMode) camera.position.set(0, activeFloor * 3.4 + 1.72, 6.2);
    else if (facadeView) camera.position.set(15, 8.2, 26);
    else camera.position.set(17, 19 + activeFloor * 3.4, 24);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.06;
    if (walkMode) {
      controls.target.set(0, activeFloor * 3.4 + 1.68, 2.0);
      controls.maxPolarAngle = Math.PI * 0.88; controls.minDistance = 0.15; controls.maxDistance = 2.5;
    } else {
      controls.target.set(0, facadeView ? 4.2 : activeFloor * 3.4, 0);
      controls.maxPolarAngle = Math.PI / 2 - 0.02;
    }
    controlsRef.current = controls;

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(container.clientWidth, container.clientHeight), nightMode ? 0.42 : 0.16, 0.65, 0.85);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    composerRef.current = composer;
    scene.add(new THREE.HemisphereLight(nightMode ? 0x1e3a8a : 0xfffbeb, 0x44403c, nightMode ? 0.45 : 0.65));
    const sun = new THREE.DirectionalLight(nightMode ? 0x60a5fa : 0xffedd5, nightMode ? 0.3 : 1.55);
    sun.position.set(24, 38, 28); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004;
    sun.shadow.camera.left = -35; sun.shadow.camera.right = 35; sun.shadow.camera.top = 35; sun.shadow.camera.bottom = -35;
    scene.add(sun);

    const street = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), createPBRMaterial('asphalt', { skeleton: isSkeletonMode, repeat: 14, roughness: 0.85 }));
    street.rotation.x = -Math.PI / 2; street.receiveShadow = true; scene.add(street);
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(36, 0.16, 36), createPBRMaterial('paver', { skeleton: isSkeletonMode, repeat: 10, roughness: 0.65 }));
    sidewalk.position.set(0, 0.08, -2); sidewalk.receiveShadow = true; scene.add(sidewalk); walkableMeshes.push(sidewalk);

    const plasterMat = createPBRMaterial('stucco', { skeleton: isSkeletonMode, tint: isSkeletonMode ? '#94a3b8' : '#efeae1', roughness: 0.58 });
    const stoneMat = createPBRMaterial('travertine', { skeleton: isSkeletonMode, roughness: 0.62 });
    const mashMat = createPBRMaterial('louvers', { skeleton: isSkeletonMode, roughness: 0.38 });
    const woodMat = createPBRMaterial('wood', { skeleton: isSkeletonMode, roughness: 0.35 });
    const darkFrame = new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.55, roughness: 0.22 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#0f172a', metalness: 0.2, roughness: 0.04, transmission: 0.35, transparent: true, opacity: 0.72 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.9, roughness: 0.16 });
    const warmLedMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#f59e0b', emissiveIntensity: nightMode ? 4.2 : 1.3 });
    const doorMaterials = {
      wood: woodMat,
      white: createPBRMaterial('stucco', { skeleton: isSkeletonMode, tint: '#ffffff', roughness: 0.28 }),
      black: new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.5, roughness: 0.25 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#38bdf8', transparent: true, opacity: 0.45, roughness: 0.04, metalness: 0.15 })
    };
    const activeDoorMat = doorMaterials[doorStyle] || woodMat;

    let isDisposed = false;
    const draco = new DRACOLoader(); draco.setDecoderPath('https://gstatic.com');
    const loader = new GLTFLoader(); loader.setDRACOLoader(draco);

    if (!isSkeletonMode) {
      [[-11.8, 9.6], [-10.0, 9.6], [-8.2, 9.6], [-6.4, 9.6], [12.5, -10.5], [-12.5, -10.5]].forEach(([sx, sz]) => {
        const s = buildLushTree(0.6); s.position.set(sx, 0.16, sz); scene.add(s);
      });
      const tL = buildLushTree(1.9); tL.position.set(-13.5, 0.16, 4.5);
      const tR = buildLushTree(1.7); tR.position.set(13.8, 0.16, 3.0);
      scene.add(tL, tR);
    }

    if (facadeView && !walkMode && !autoTour) {
      const gBox = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.4, 6.5), plasterMat); gBox.position.set(-1.5, 1.85, 6.5); gBox.castShadow = true;
      const gVoid = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.7, 6.2), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.9 })); gVoid.position.set(-1.5, 1.5, 6.7);
      const gHead = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.75, 0.35), mashMat); gHead.position.set(-1.5, 2.95, 9.76);
      const lWall = new THREE.Mesh(new THREE.BoxGeometry(7.5, 3.1, 0.45), plasterMat); lWall.position.set(-9.2, 1.7, 8.8);
      const rStone = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 0.55), stoneMat); rStone.position.set(6.2, 1.75, 8.8);
      const rEntry = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.1, 0.45), plasterMat); rEntry.position.set(11.2, 1.7, 8.4);
      const mDoor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, 0.32), activeDoorMat); mDoor.position.set(11.2, 1.45, 8.65);
      const fLed = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.08, 0.12), warmLedMat); fLed.position.set(0, 3.9, 5.1);
      scene.add(gBox, gVoid, gHead, lWall, rStone, rEntry, mDoor, fLed);
      if (nightMode) { const el = new THREE.PointLight(0xffb74d, 4.5, 18); el.position.set(6.2, 3.2, 9.5); scene.add(el); }

      if (!isSkeletonMode) {
        loader.load('/models/car.glb',
          (g) => { if (!isDisposed) { const c1 = g.scene; c1.scale.set(1.15, 1.15, 1.15); c1.position.set(-3.0, 0.16, 7.6); const c2 = c1.clone(); c2.position.set(0.0, 0.16, 7.6); scene.add(c1, c2); } },
          undefined,
          () => { if (!isDisposed) { const c1 = createProceduralCar(); c1.position.set(-3.0, 0.16, 7.6); const c2 = createProceduralCar(); c2.position.set(0.0, 0.16, 7.6); scene.add(c1, c2); } }
        );
      }

      const gBody = new THREE.Mesh(new THREE.BoxGeometry(19, 3.8, 13), plasterMat); gBody.position.set(0, 2.0, -1.5); gBody.castShadow = true;
      const fBody = new THREE.Mesh(new THREE.BoxGeometry(19.6, 4.1, 14.2), plasterMat); fBody.position.set(0.2, 5.9, -0.6); fBody.castShadow = true;
      const rMash = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.2, 0.35), mashMat); rMash.position.set(5.6, 5.9, 6.55);
      const lCant = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.2, 3.4), stoneMat); lCant.position.set(-7.4, 4.8, 5.4);
      const lMash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.35), mashMat); lMash.position.set(-7.6, 7.6, 4.6);
      const lWf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.3), darkFrame); lWf.position.set(-5.3, 7.6, 4.65);
      const lWg = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.32), glassMat); lWg.position.set(-5.3, 7.6, 4.65);
      const rSuite = new THREE.Mesh(new THREE.BoxGeometry(13.5, 3.2, 10.5), plasterMat); rSuite.position.set(1.8, 9.5, -1.8);
      scene.add(gBody, fBody, rMash, lCant, lMash, lWf, lWg, rSuite);
    } else {
      const fenceMat = createPBRMaterial('stucco', { skeleton: isSkeletonMode, tint: isSkeletonMode ? '#64748b' : '#f8fafc', roughness: 0.55 });
      [[0, -16, 32, 2.8, 0.32], [0, 16, 32, 2.8, 0.32], [-16, 0, 0.32, 32, 2.8], [16, 0, 0.32, 32, 2.8]].forEach(([x, z, w, d, h]) => {
        const fm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat); fm.position.set(x, h / 2 + 0.16, z); fm.castShadow = true; fm.receiveShadow = true;
        scene.add(fm); wallColliders.push(fm);
      });
      const wallLed = new THREE.Mesh(new THREE.BoxGeometry(31.4, 0.06, 0.08), warmLedMat); wallLed.position.set(0, 2.65, -15.8); scene.add(wallLed);
      const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.7, 0.36), darkFrame); gateFrame.position.set(-7.5, 1.5, 16.02);
      const gateDoor = new THREE.Mesh(new THREE.BoxGeometry(5.3, 2.55, 0.38), activeDoorMat); gateDoor.position.set(-7.5, 1.43, 16.02);
      scene.add(gateFrame, gateDoor);

      if (!isSkeletonMode) {
        const poolB = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 3.8), createPBRMaterial('travertine', { roughness: 0.3 })); poolB.position.set(8.8, 0.28, 11.8);
        const poolW = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.28, 3.1), new THREE.MeshPhysicalMaterial({ color: '#06b6d4', roughness: 0.04, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.05 })); poolW.position.set(8.8, 0.32, 11.8);
        const poolLed = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.06, 0.08), new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: nightMode ? 4.5 : 1.2 })); poolLed.position.set(8.8, 0.38, 10.3);
        const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 1.75), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })); l1.position.set(12.8, 0.3, 11.0);
        const l2 = l1.clone(); l2.position.set(12.8, 0.3, 12.6);
        scene.add(poolB, poolW, poolLed, l1, l2);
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
      const wallMat = createPBRMaterial('stucco', { skeleton: isSkeletonMode, tint: isSkeletonMode ? '#64748b' : localPaint, roughness: 0.42, transparent: !isSkeletonMode && !walkMode && !autoTour, opacity: (!isSkeletonMode && !walkMode && !autoTour) ? 0.92 : 1.0 });
      const maxRenderFloor = (walkMode || autoTour) ? Math.max(activeFloor, 1) : activeFloor;

      for (let fl = 0; fl <= maxRenderFloor; fl++) {
        const yBase = fl * 3.4 + 0.16, scaleFloor = fl === 2 ? 0.65 : 1.0;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(slabW * scaleFloor, 0.25, slabD * scaleFloor), innerFloorMat);
        slab.position.set(cx, yBase + 0.12, cz); slab.receiveShadow = true; scene.add(slab); walkableMeshes.push(slab);

        if (!isSkeletonMode && (walkMode || autoTour || fl < maxRenderFloor)) {
          const ceil = new THREE.Mesh(new THREE.BoxGeometry(slabW * scaleFloor * 0.98, 0.12, slabD * scaleFloor * 0.98), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 }));
          ceil.position.set(cx, yBase + 3.22, cz); scene.add(ceil);
          const cove = new THREE.Mesh(new THREE.BoxGeometry(slabW * scaleFloor * 0.72, 0.05, 0.08), warmLedMat);
          cove.position.set(cx, yBase + 3.14, cz); scene.add(cove);
          const rl = new THREE.PointLight(0xfff1d6, nightMode ? 4.5 : 2.4, 18);
          rl.position.set(cx, yBase + 2.85, cz); scene.add(rl);
        }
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
              const hd = new THREE.Mesh(new THREE.SphereGeometry(0.05), goldMat); hd.position.set(midX + Math.cos(angle) * 0.38, yBase + 1.05, midZ - Math.sin(angle) * 0.38 + 0.15);
              scene.add(df, dl, hd);
            }
          }
        });
      }

      if (!isSkeletonMode) {
        const sc = activeFloor === 2 ? 0.65 : 1.0, fy = activeFloor * 3.4 + 0.42, roomX = cx + slabW * 0.22 * sc, roomZ = cz + slabD * 0.22 * sc;
        const rug = new THREE.Mesh(new THREE.BoxGeometry(3.4 * sc, 0.03, 2.5 * sc), createPBRMaterial('rug', { repeat: 1, roughness: 0.92 }));
        rug.position.set(roomX, fy + 0.02, roomZ); rug.receiveShadow = true; scene.add(rug);
        const woodM = createPBRMaterial('walnut', { roughness: 0.32 }), beigeM = new THREE.MeshStandardMaterial({ color: '#f5f5f4', roughness: 0.55 }), navyM = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.65 });

        loader.load('/models/car.glb',
          (g) => { if (!isDisposed) { const c = g.scene; c.scale.set(1.15, 1.15, 1.15); c.position.set(-7.5, 0.16, 13.5); c.rotation.y = Math.PI / 2; scene.add(c); } },
          undefined,
          () => { if (!isDisposed) { const c = createProceduralCar(); c.position.set(-7.5, 0.16, 13.5); c.rotation.y = Math.PI / 2; scene.add(c); } }
        );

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
      { pos: new THREE.Vector3(12, 5.5, 19), tgt: new THREE.Vector3(0, 2.2, 0) },
      { pos: new THREE.Vector3(8.5, 2.4, 14.5), tgt: new THREE.Vector3(4, 1.5, 6) },
      { pos: new THREE.Vector3(0, 1.85, 8.5), tgt: new THREE.Vector3(0, 1.7, 0) },
      { pos: new THREE.Vector3(-2.5, 1.75, -2.5), tgt: new THREE.Vector3(-3, 1.65, -7.5) },
      { pos: new THREE.Vector3(-1.2, 1.75, 3.8), tgt: new THREE.Vector3(-3.5, 1.5, 6.5) },
      { pos: new THREE.Vector3(2.5, 1.75, 4.0), tgt: new THREE.Vector3(4.8, 1.5, 5.8) }
    ];
    let tourIdx = 0;

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (autoTourRef.current) {
        const wp = tourWaypoints[tourIdx];
        camera.position.lerp(wp.pos, 0.015);
        controls.target.lerp(wp.tgt, 0.02);
        if (camera.position.distanceTo(wp.pos) < 0.65) {
          tourIdx = (tourIdx + 1) % tourWaypoints.length;
        }
      } else {
        const speed = walkModeRef.current ? 0.11 : 0.24, forward = new THREE.Vector3();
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
      composer.render();
    };
    animate();
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight; camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      composer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      isDisposed = true; cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('resize', handleResize);
      pmrem.dispose(); composer.dispose(); renderer.dispose();
    };
  }, [wallSegments, finishLevel, localFloor, localPaint, doorStyle, isSkeletonMode, activeFloor, walkMode, autoTour, nightMode, facadeView]);

  const jumpToRoom = (rx, rz, tx, tz) => {
    setFacadeView(false); setAutoTour(false); setWalkMode(true); targetPosRef.current = null;
    setTimeout(() => {
      if (cameraRef.current && controlsRef.current) {
        const y = activeFloor * 3.4 + 1.68;
        cameraRef.current.position.set(rx, y, rz);
        controlsRef.current.target.set(tx, y, tz);
      }
    }, 50);
  };

  const resetOrbit = () => {
    setWalkMode(false); setFacadeView(false); setAutoTour(false); targetPosRef.current = null;
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(17, 19 + activeFloor * 3.4, 24);
      controlsRef.current.target.set(0, activeFloor * 3.4, 0);
    }
  };

  const captureStudioRender = (res = '8K') => {
    if (!rendererRef.current || !composerRef.current || !mountRef.current) return;
    setIsRendering(true); setStudioRes(res);
    const renderer = rendererRef.current, composer = composerRef.current, container = mountRef.current;
    const origW = container.clientWidth, origH = container.clientHeight;
    const targetW = res === '8K' ? 7680 : 3840;
    const targetH = res === '8K' ? 4320 : 2160;
    setTimeout(() => {
      renderer.setSize(targetW, targetH, false);
      composer.setSize(targetW, targetH);
      composer.render();
      const dataUrl = renderer.domElement.toDataURL('image/png', 1.0);
      setStudioImg(dataUrl);
      renderer.setSize(origW, origH, false);
      composer.setSize(origW, origH);
      setIsRendering(false);
    }, 120);
  };

  return (
    <div className={isFull ? 'fixed inset-0 z-[100] w-screen h-screen bg-slate-900' : 'relative w-full h-[650px] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-xl bg-slate-900'}>
      <div ref={mountRef} className={`w-full h-full ${measureMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`} />
      <div className="absolute top-4 right-4 left-4 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
        <div className="flex flex-wrap gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={resetOrbit} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!walkMode && !facadeView && !autoTour ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>منظور جوي 3D</button>
          <button onClick={() => { setWalkMode(false); setAutoTour(false); setFacadeView(true); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${facadeView ? 'bg-indigo-700 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>🏛️ الواجهة</button>
          <button onClick={() => { setFacadeView(false); setWalkMode(false); setAutoTour(!autoTour); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${autoTour ? 'bg-rose-600 text-white animate-pulse' : 'bg-rose-50 text-rose-800 hover:bg-rose-100'}`}>🎬 {autoTour ? 'إيقاف الجولة' : 'جولة سينمائية'}</button>
          <button onClick={() => jumpToRoom(-3, -3.2, -3, -7.8)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700">المجلس</button>
          <button onClick={() => jumpToRoom(-1.5, 4.0, -3.5, 6.5)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-800 text-white hover:bg-blue-900">الطعام</button>
          <button onClick={() => jumpToRoom(2.5, 4.0, 4.8, 5.8)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-600 text-white hover:bg-amber-700">النوم</button>
          <button onClick={() => { setMeasureMode(!measureMode); setMeasuredDist(null); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${measureMode ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'}`}>📏 {measureMode ? 'إيقاف' : 'ليزر'}</button>
        </div>
        <div className="flex flex-wrap gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={() => { setIsFull(!isFull); setTimeout(() => window.dispatchEvent(new Event('resize')), 80); }} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-950 text-white hover:bg-blue-900 transition">{isFull ? '✕' : '⛶'}</button>
          <button onClick={() => captureStudioRender('4K')} disabled={isRendering} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 transition">📸 4K</button>
          <button onClick={() => captureStudioRender('8K')} disabled={isRendering} className="px-3 py-1.5 rounded-lg text-xs font-extrabold bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow hover:opacity-95 transition">{isRendering ? '⏳ جاري الرندر...' : '✨ تصوير سينمائي 8K'}</button>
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
                <span className="bg-amber-500 text-slate-950 text-xs font-black px-2.5 py-0.5 rounded-full">ULTRA HD {studioRes}</span>
                <h3 className="text-white font-bold text-sm">استوديو الرندر السينمائي - منصة ناس العالمية</h3>
              </div>
              <button onClick={() => setStudioImg(null)} className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-xl text-xs font-bold">✕ إغلاق</button>
            </div>
            <div className="p-4 bg-black flex justify-center">
              <img src={studioImg} alt="8K Render" className="max-h-[68vh] w-auto rounded-xl object-contain" />
            </div>
            <div className="px-6 py-4 bg-slate-900 border-t border-slate-800 flex flex-wrap justify-between items-center gap-3">
              <span className="text-xs text-slate-400">الدقة المخرجة: {studioRes === '8K' ? '7680 × 4320 بكسل (8K Ultra HD)' : '3840 × 2160 بكسل (4K UHD)'}</span>
              <a href={studioImg} download={`NAS_GLOBAL_${studioRes}_Cinematic.png`} className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black px-5 py-2.5 rounded-xl text-xs transition shadow-lg">
                ⬇️ تحميل الصورة بجودة {studioRes} الكاملة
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
        {autoTour ? '🎬 جولة تصوير سينمائية جارية... (اضغط أي زر للتحكم اليدوي)' : walkMode ? '🚶 وضع التجول الداخلي: استخدم WASD للمشي أو انقر مرتين على أي أرضية' : 'استخدم الماوس للتدوير 360° • أو اختر جولة سينمائية / تصوير 8K'}
      </div>
    </div>
  );
}
