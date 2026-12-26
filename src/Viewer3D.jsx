import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';

function createPBRMaterial(type, options = {}) {
  const size = 1024;
  const c = document.createElement('canvas'); c.width = size; c.height = size;
  const ctx = c.getContext('2d');
  const b = document.createElement('canvas'); b.width = size; b.height = size;
  const bctx = b.getContext('2d');
  bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, size, size);

  if (type === 'stone' || type === 'travertine') {
    ctx.fillStyle = '#dfd3c3'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 128) {
      ctx.fillStyle = y % 256 === 0 ? 'rgba(195,180,162,0.35)' : 'rgba(235,226,214,0.35)';
      ctx.fillRect(0, y + 4, size, 120);
      ctx.strokeStyle = 'rgba(110, 95, 78, 0.45)'; ctx.lineWidth = 4; ctx.strokeRect(0, y, size, 128);
      bctx.strokeStyle = '#202020'; bctx.lineWidth = 6; bctx.strokeRect(0, y, size, 128);
    }
  } else if (type === 'mashrabiya' || type === 'louvers') {
    ctx.fillStyle = '#7c4a27'; ctx.fillRect(0, 0, size, size);
    for (let x = 0; x < size; x += 32) {
      ctx.fillStyle = '#5c3419'; ctx.fillRect(x, 0, 18, size);
      ctx.fillStyle = '#1e293b'; ctx.fillRect(x + 18, 0, 14, size);
      bctx.fillStyle = '#ffffff'; bctx.fillRect(x, 0, 18, size);
      bctx.fillStyle = '#101010'; bctx.fillRect(x + 18, 0, 14, size);
    }
  } else if (type === 'wood' || type === 'parquet') {
    ctx.fillStyle = '#9a5b2e'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 64) {
      ctx.fillStyle = y % 128 === 0 ? '#874c23' : '#ab693a'; ctx.fillRect(0, y + 2, size, 60);
      ctx.strokeStyle = 'rgba(40,20,10,0.45)'; ctx.lineWidth = 3; ctx.strokeRect(0, y, size, 64);
      bctx.strokeStyle = '#303030'; bctx.lineWidth = 4; bctx.strokeRect(0, y, size, 64);
    }
  } else if (type === 'walnut') {
    ctx.fillStyle = '#4a210b'; ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 64) {
      ctx.fillStyle = y % 128 === 0 ? '#3d1906' : '#59290f'; ctx.fillRect(0, y + 2, size, 60);
      bctx.strokeStyle = '#303030'; bctx.lineWidth = 4; bctx.strokeRect(0, y, size, 64);
    }
  }
export default function Viewer3D({ wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, onToggleMode }) {
  const mountRef = useRef(null), cameraRef = useRef(null), controlsRef = useRef(null), rendererRef = useRef(null);
  const [walkMode, setWalkMode] = useState(false);
  const [isFull, setIsFull] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [measuredDist, setMeasuredDist] = useState(null);
  const [facadeView, setFacadeView] = useState(false);
  const [localFloor, setLocalFloor] = useState(floorType || 'marble');
  const [localPaint, setLocalPaint] = useState(wallColor || '#f8fafc');
  const [doorStyle, setDoorStyle] = useState('wood');
  const measureModeRef = useRef(false); measureModeRef.current = measureMode;

  useEffect(() => { setLocalFloor(floorType); }, [floorType]);
  useEffect(() => { setLocalPaint(wallColor); }, [wallColor]);
  useEffect(() => { setFacadeView(false); }, [wallSegments]);

  useEffect(() => {
    const container = mountRef.current; if (!container) return;
    const scene = new THREE.Scene(), walkableMeshes = [];

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.5));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = nightMode ? 1.15 : 1.08;
    rendererRef.current = renderer; container.innerHTML = ''; container.appendChild(renderer.domElement);

    const sky = new Sky(); sky.scale.setScalar(450); scene.add(sky);
    const skyU = sky.material.uniforms;
    skyU['turbidity'].value = nightMode ? 2 : 6; skyU['rayleigh'].value = nightMode ? 0.2 : 1.8;
    skyU['mieCoefficient'].value = 0.005; skyU['mieDirectionalG'].value = 0.8;
    const sunVec = new THREE.Vector3();
    sunVec.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90 - (nightMode ? -8 : 28)), THREE.MathUtils.degToRad(145));
    skyU['sunPosition'].value.copy(sunVec);
    scene.fog = new THREE.FogExp2(nightMode ? '#090d16' : '#e2e8f0', 0.0018);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = nightMode ? 0.18 : 0.45;

    const camera = new THREE.PerspectiveCamera(walkMode ? 62 : 46, container.clientWidth / container.clientHeight, 0.1, 1000);
    if (walkMode) camera.position.set(0, 1.85, 6.5);
    else if (facadeView) camera.position.set(15, 8.2, 26);
    else camera.position.set(17, 19 + activeFloor * 3.4, 24);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.dampingFactor = 0.06;
    if (walkMode) { controls.target.set(0, 1.75, 2.0); controls.maxPolarAngle = Math.PI * 0.85; controls.minDistance = 0.2; controls.maxDistance = 3.5; }
    else { controls.target.set(0, walkMode ? 1.75 : (facadeView ? 4.2 : activeFloor * 3.4), walkMode ? 2.0 : 0); controls.maxPolarAngle = Math.PI / 2 - 0.02; }
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(nightMode ? 0x1e3a8a : 0xfffbeb, 0x44403c, nightMode ? 0.35 : 0.55));
    const sun = new THREE.DirectionalLight(nightMode ? 0x60a5fa : 0xffedd5, nightMode ? 0.25 : 1.45);
    sun.position.set(24, 38, 28); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004;
    sun.shadow.camera.left = -35; sun.shadow.camera.right = 35; sun.shadow.camera.top = 35; sun.shadow.camera.bottom = -35;
    scene.add(sun);
    const street = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), createPBRMaterial('asphalt', { skeleton: isSkeletonMode, repeat: 14, roughness: 0.85 }));
    street.rotation.x = -Math.PI / 2; street.receiveShadow = true; scene.add(street);
    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(36, 0.16, 36), createPBRMaterial('paver', { skeleton: isSkeletonMode, repeat: 10, roughness: 0.65 }));
    sidewalk.position.set(0, 0.08, -2); sidewalk.receiveShadow = true; scene.add(sidewalk); walkableMeshes.push(sidewalk);

    const plasterMat = createPBRMaterial('stucco', { skeleton: isSkeletonMode, tint: isSkeletonMode ? '#94a3b8' : '#efeae1', roughness: 0.6 });
    const stoneMat = createPBRMaterial('travertine', { skeleton: isSkeletonMode, roughness: 0.65 });
    const mashMat = createPBRMaterial('louvers', { skeleton: isSkeletonMode, roughness: 0.4 });
    const woodMat = createPBRMaterial('wood', { skeleton: isSkeletonMode, roughness: 0.38 });
    const darkFrame = new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.5, roughness: 0.25 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#0f172a', metalness: 0.2, roughness: 0.04, transmission: 0.35, transparent: true, opacity: 0.72 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.88, roughness: 0.18 });
    const warmLedMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', emissive: '#f59e0b', emissiveIntensity: nightMode ? 3.5 : 1.1 });
    const doorMaterials = { wood: woodMat, white: createPBRMaterial('stucco', { skeleton: isSkeletonMode, tint: '#ffffff', roughness: 0.28 }), black: new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.5, roughness: 0.25 }), glass: new THREE.MeshPhysicalMaterial({ color: '#38bdf8', transparent: true, opacity: 0.45, roughness: 0.04, metalness: 0.15 }) };
    const activeDoorMat = doorMaterials[doorStyle] || woodMat;

    let isDisposed = false;
    const draco = new DRACOLoader(); draco.setDecoderPath('/draco/');
    const loader = new GLTFLoader(); loader.setDRACOLoader(draco);

    if (!isSkeletonMode) {
      [[-11.8, 9.6], [-10.0, 9.6], [-8.2, 9.6], [-6.4, 9.6], [12.5, -10.5], [-12.5, -10.5]].forEach(([sx, sz]) => { const s = buildLushTree(0.6); s.position.set(sx, 0.16, sz); scene.add(s); });
      const tL = buildLushTree(1.9); tL.position.set(-13.5, 0.16, 4.5);
      const tR = buildLushTree(1.7); tR.position.set(13.8, 0.16, 3.0);
      scene.add(tL, tR);
    }

    if (facadeView && !walkMode) {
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
      if (!isSkeletonMode) { loader.load('/models/car.glb', (g) => { if (!isDisposed) { const c1 = g.scene; c1.scale.set(1.15, 1.15, 1.15); c1.position.set(-3.0, 0.16, 7.6); c1.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); const c2 = c1.clone(); c2.position.set(0.0, 0.16, 7.6); const cs = c1.clone(); cs.position.set(7.2, 0.02, 13.5); cs.rotation.y = Math.PI / 2; scene.add(c1, c2, cs); } }); }
      const gBody = new THREE.Mesh(new THREE.BoxGeometry(19, 3.8, 13), plasterMat); gBody.position.set(0, 2.0, -1.5); gBody.castShadow = true;
      const fBody = new THREE.Mesh(new THREE.BoxGeometry(19.6, 4.1, 14.2), plasterMat); fBody.position.set(0.2, 5.9, -0.6); fBody.castShadow = true;
      const rMash = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.2, 0.35), mashMat); rMash.position.set(5.6, 5.9, 6.55);
      const lCant = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.2, 3.4), stoneMat); lCant.position.set(-7.4, 4.8, 5.4);
      const lMash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.35), mashMat); lMash.position.set(-7.6, 7.6, 4.6);
      const lWf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.3), darkFrame); lWf.position.set(-5.3, 7.6, 4.65);
      const lWg = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.32), glassMat); lWg.position.set(-5.3, 7.6, 4.65);
      const rSuite = new THREE.Mesh(new THREE.BoxGeometry(13.5, 3.2, 10.5), plasterMat); rSuite.position.set(1.8, 9.5, -1.8);
      scene.add(gBody, fBody, rMash, lCant, lMash, lWf, lWg, rSuite);
    }
    else {
      const fenceMat = createPBRMaterial('stucco', { skeleton: isSkeletonMode, tint: isSkeletonMode ? '#64748b' : '#f8fafc', roughness: 0.55 });
      [[0, -16, 32, 2.8, 0.32], [0, 16, 32, 2.8, 0.32], [-16, 0, 0.32, 32, 2.8], [16, 0, 0.32, 32, 2.8]].forEach(([x, z, w, d, h]) => { const fm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat); fm.position.set(x, h / 2 + 0.16, z); fm.castShadow = true; fm.receiveShadow = true; scene.add(fm); });
      const wallLed = new THREE.Mesh(new THREE.BoxGeometry(31.4, 0.06, 0.08), warmLedMat); wallLed.position.set(0, 2.65, -15.8); scene.add(wallLed);
      const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.7, 0.36), darkFrame); gateFrame.position.set(-7.5, 1.5, 16.02);
      const gateDoor = new THREE.Mesh(new THREE.BoxGeometry(5.3, 2.55, 0.38), activeDoorMat); gateDoor.position.set(-7.5, 1.43, 16.02);
      scene.add(gateFrame, gateDoor);

      if (!isSkeletonMode) {
        const poolB = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.28, 3.8), createPBRMaterial('travertine', { roughness: 0.3 })); poolB.position.set(8.8, 0.28, 11.8);
        const poolW = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.28, 3.1), new THREE.MeshPhysicalMaterial({ color: '#06b6d4', roughness: 0.04, metalness: 0.08, clearcoat: 1.0, clearcoatRoughness: 0.05 })); poolW.position.set(8.8, 0.32, 11.8);
        const poolLed = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.06, 0.08), new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: nightMode ? 4.0 : 1.0 })); poolLed.position.set(8.8, 0.38, 10.3);
        const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 1.75), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 })); l1.position.set(12.8, 0.3, 11.0);
        const l2 = l1.clone(); l2.position.set(12.8, 0.3, 12.6);
        scene.add(poolB, poolW, poolLed, l1, l2);
      }

      let minX = -8, maxX = 8, minZ = -10, maxZ = 10;
      if (wallSegments.length > 0) {
        minX = Infinity; maxX = -Infinity; minZ = Infinity; maxZ = -Infinity;
        wallSegments.forEach(([x1, z1, x2, z2]) => { minX = Math.min(minX, x1, x2); maxX = Math.max(maxX, x1, x2); minZ = Math.min(minZ, z1, z2); maxZ = Math.max(maxZ, z1, z2); });
      }
      const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, slabW = Math.max(8, (maxX - minX)), slabD = Math.max(8, (maxZ - minZ));
      const validTex = ['marble', 'porcelain', 'ceramic', 'terrazzo', 'parquet', 'walnut'].includes(localFloor) ? localFloor : 'marble';
      const innerFloorMat = createPBRMaterial(validTex, { skeleton: isSkeletonMode, repeat: 6 });
      const wallMat = createPBRMaterial('stucco', { skeleton: isSkeletonMode, tint: isSkeletonMode ? '#64748b' : localPaint, roughness: 0.42, transparent: !isSkeletonMode && !walkMode, opacity: (!isSkeletonMode && !walkMode) ? 0.92 : 1.0 });
      const maxRenderFloor = walkMode ? Math.max(activeFloor, 1) : activeFloor;

      for (let fl = 0; fl <= maxRenderFloor; fl++) {
        const yBase = fl * 3.4 + 0.16, scaleFloor = fl === 2 ? 0.65 : 1.0;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(slabW * scaleFloor, 0.25, slabD * scaleFloor), innerFloorMat); slab.position.set(cx, yBase + 0.12, cz); slab.receiveShadow = true; scene.add(slab); walkableMeshes.push(slab);
        if (!isSkeletonMode && (walkMode || fl < maxRenderFloor)) {
          const ceil = new THREE.Mesh(new THREE.BoxGeometry(slabW * scaleFloor * 0.98, 0.12, slabD * scaleFloor * 0.98), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 })); ceil.position.set(cx, yBase + 3.22, cz); scene.add(ceil);
          const cove = new THREE.Mesh(new THREE.BoxGeometry(slabW * scaleFloor * 0.72, 0.05, 0.08), warmLedMat); cove.position.set(cx, yBase + 3.14, cz); scene.add(cove);
          const rl = new THREE.PointLight(0xfff1d6, nightMode ? 4.2 : 2.2, 16); rl.position.set(cx, yBase + 2.85, cz); scene.add(rl);
        }
        if (!isSkeletonMode && fl === 0) { const st = buildInteriorStaircase(yBase + 0.24, 3.4, woodMat, glassMat, goldMat, walkableMeshes); st.position.set(cx, 0, cz + 1.5); scene.add(st); }
        wallSegments.forEach(([x1, z1, x2, z2], idx) => {
          const sx1 = cx + (x1 - cx) * scaleFloor, sz1 = cz + (z1 - cz) * scaleFloor, sx2 = cx + (x2 - cx) * scaleFloor, sz2 = cz + (z2 - cz) * scaleFloor;
          const dx = sx2 - sx1, dz = sz2 - sz1, length = Math.sqrt(dx * dx + dz * dz); if (length < 0.15) return;
          const midX = (sx1 + sx2) / 2, midZ = (sz1 + sz2) / 2, angle = -Math.atan2(dz, dx);
          const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 3.2, 0.22), wallMat); wall.position.set(midX, yBase + 1.6, midZ); wall.rotation.y = angle; wall.castShadow = true; wall.receiveShadow = true; scene.add(wall);
          if (!isSkeletonMode && length >= 3.0) {
            if (idx % 2 === 0) { const wf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.45, 0.27), darkFrame); wf.position.set(midX, yBase + 1.75, midZ); wf.rotation.y = angle; const wg = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.28, 0.29), glassMat); wg.position.set(midX, yBase + 1.75, midZ); wg.rotation.y = angle; scene.add(wf, wg); }
            else { const df = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.3, 0.26), darkFrame); df.position.set(midX, yBase + 1.15, midZ); df.rotation.y = angle; const dl = new THREE.Mesh(new THREE.BoxGeometry(1.06, 2.2, 0.28), activeDoorMat); dl.position.set(midX, yBase + 1.1, midZ); dl.rotation.y = angle; const hd = new THREE.Mesh(new THREE.SphereGeometry(0.05), goldMat); hd.position.set(midX + Math.cos(angle) * 0.38, yBase + 1.05, midZ - Math.sin(angle) * 0.38 + 0.15); scene.add(df, dl, hd); }
          }
        });
      }

      if (!isSkeletonMode) {
        const sc = activeFloor === 2 ? 0.65 : 1.0, fy = activeFloor * 3.4 + 0.42, roomX = cx + slabW * 0.22 * sc, roomZ = cz + slabD * 0.22 * sc;
        const rug = new THREE.Mesh(new THREE.BoxGeometry(3.4 * sc, 0.03, 2.5 * sc), createPBRMaterial('rug', { repeat: 1, roughness: 0.92 })); rug.position.set(roomX, fy + 0.02, roomZ); rug.receiveShadow = true; scene.add(rug);
        loader.load('/models/car.glb', (g) => { if (!isDisposed) { const c = g.scene; c.scale.set(1.15, 1.15, 1.15); c.position.set(-7.5, 0.16, 13.5); c.rotation.y = Math.PI / 2; c.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); scene.add(c); } });
        loader.load('/models/sofa.glb', (g) => { if (!isDisposed) { const s = g.scene; s.scale.set(1.3 * sc, 1.3 * sc, 1.3 * sc); s.position.set(roomX, fy, roomZ - 0.85 * sc); s.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); scene.add(s); } });
        loader.load('/models/chair.glb', (g) => { if (!isDisposed) { const c1 = g.scene; c1.scale.set(1.2 * sc, 1.2 * sc, 1.2 * sc); c1.position.set(roomX - 1.35 * sc, fy, roomZ + 0.3 * sc); c1.rotation.y = Math.PI / 2; c1.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); const c2 = c1.clone(); c2.position.set(roomX + 1.35 * sc, fy, roomZ + 0.3 * sc); c2.rotation.y = -Math.PI / 2; scene.add(c1, c2); } });
        const woodM = createPBRMaterial('walnut', { roughness: 0.32 }), beigeM = new THREE.MeshStandardMaterial({ color: '#f5f5f4', roughness: 0.55 }), navyM = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.65 });
        const dx = cx - slabW * 0.22 * sc, dz = cz + slabD * 0.22 * sc;
        const dTop = new THREE.Mesh(new THREE.BoxGeometry(2.0 * sc, 0.08, 1.0 * sc), woodM); dTop.position.set(dx, fy + 0.75, dz); dTop.castShadow = true;
        const dBase = new THREE.Mesh(new THREE.BoxGeometry(0.9 * sc, 0.72, 0.4 * sc), goldMat); dBase.position.set(dx, fy + 0.36, dz); scene.add(dTop, dBase);
        [[-0.65, -0.68], [0, -0.68], [0.65, -0.68], [-0.65, 0.68], [0, 0.68], [0.65, 0.68]].forEach(([ox, oz]) => { const ch = new THREE.Mesh(new THREE.BoxGeometry(0.38 * sc, 0.45, 0.38 * sc), navyM); ch.position.set(dx + ox * sc, fy + 0.22, dz + oz * sc); ch.castShadow = true; scene.add(ch); });
        const kx = cx + slabW * 0.22 * sc, kz = cz - slabD * 0.25 * sc;
        const kC = new THREE.Mesh(new THREE.BoxGeometry(2.4 * sc, 0.88, 0.65 * sc), beigeM); kC.position.set(kx, fy + 0.44, kz); kC.castShadow = true;
        const kT = new THREE.Mesh(new THREE.BoxGeometry(2.45 * sc, 0.05, 0.7 * sc), createPBRMaterial('marble', { roughness: 0.12 })); kT.position.set(kx, fy + 0.9, kz); scene.add(kC, kT);
        const bx = cx - slabW * 0.22 * sc, bz = cz - slabD * 0.24 * sc;
        const bed = new THREE.Mesh(new THREE.BoxGeometry(1.9 * sc, 0.42, 2.1 * sc), woodM); bed.position.set(bx, fy + 0.21, bz); bed.castShadow = true;
        const matt = new THREE.Mesh(new THREE.BoxGeometry(1.75 * sc, 0.22, 1.95 * sc), beigeM); matt.position.set(bx, fy + 0.52, bz);
        const head = new THREE.Mesh(new THREE.BoxGeometry(2.0 * sc, 1.15, 0.14), navyM); head.position.set(bx, fy + 0.65, bz - 0.98 * sc); scene.add(bed, matt, head);
      }
    }
    const raycaster = new THREE.Raycaster(), downRay = new THREE.Raycaster(), mouse = new THREE.Vector2();
    let measurePoints = [], measureGroup = new THREE.Group(); scene.add(measureGroup);
    const onPointerDown = (event) => {
      if (!measureModeRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1; mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      if (hits.length > 0) {
        const pt = hits[0].point;
        if (measurePoints.length === 2) { measurePoints = []; measureGroup.clear(); }
        measurePoints.push(pt);
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.16), new THREE.MeshBasicMaterial({ color: '#ef4444' })); dot.position.copy(pt); measureGroup.add(dot);
        if (measurePoints.length === 2) { setMeasuredDist(measurePoints[0].distanceTo(measurePoints[1]).toFixed(2)); measureGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(measurePoints), new THREE.LineBasicMaterial({ color: '#ef4444' }))); }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    const keys = {};
    const onKeyDown = (e) => { keys[e.code] = true; }, onKeyUp = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const speed = walkMode ? 0.12 : 0.24, forward = new THREE.Vector3();
      camera.getWorldDirection(forward); forward.y = 0; forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
      let moved = false;
      if (keys['KeyW'] || keys['ArrowUp']) { camera.position.addScaledVector(forward, speed); controls.target.addScaledVector(forward, speed); moved = true; }
      if (keys['KeyS'] || keys['ArrowDown']) { camera.position.addScaledVector(forward, -speed); controls.target.addScaledVector(forward, -speed); moved = true; }
      if (keys['KeyD'] || keys['ArrowRight']) { camera.position.addScaledVector(right, speed); controls.target.addScaledVector(right, speed); moved = true; }
      if (keys['KeyA'] || keys['ArrowLeft']) { camera.position.addScaledVector(right, -speed); controls.target.addScaledVector(right, -speed); moved = true; }

      if (walkMode && moved && walkableMeshes.length > 0) {
        downRay.set(new THREE.Vector3(camera.position.x, camera.position.y + 0.6, camera.position.z), new THREE.Vector3(0, -1, 0));
        const groundHits = downRay.intersectObjects(walkableMeshes, false);
        if (groundHits.length > 0) { const dy = (groundHits[0].point.y + 1.68) - camera.position.y; camera.position.y += dy * 0.28; controls.target.y += dy * 0.28; }
      }
      const downRay = new THREE.Raycaster();
      if (walkMode && walkableMeshes.length > 0) {
        downRay.set(new THREE.Vector3(camera.position.x, camera.position.y + 0.6, camera.position.z), new THREE.Vector3(0, -1, 0));
        const gHits = downRay.intersectObjects(walkableMeshes, false);
        if (gHits.length > 0) { const dy = (gHits[0].point.y + 1.68) - camera.position.y; camera.position.y += dy * 0.25; controls.target.y += dy * 0.25; }
      }
      controls.update(); renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => { if (!container) return; camera.aspect = container.clientWidth / container.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(container.clientWidth, container.clientHeight); };
    window.addEventListener('resize', handleResize);
    return () => { isDisposed = true; cancelAnimationFrame(animId); renderer.domElement.removeEventListener('pointerdown', onPointerDown); window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('resize', handleResize); pmrem.dispose(); renderer.dispose(); };
  }, [wallSegments, finishLevel, localFloor, localPaint, doorStyle, isSkeletonMode, activeFloor, walkMode, nightMode, facadeView]);



