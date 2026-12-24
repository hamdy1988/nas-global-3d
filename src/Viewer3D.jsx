import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function createPBRTexture(type) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  if (type === 'marble') {
    ctx.fillStyle = '#fafaf9'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 25; i++) {
      ctx.beginPath(); ctx.moveTo(Math.random() * 512, 0);
      ctx.bezierCurveTo(Math.random() * 512, 170, Math.random() * 512, 340, Math.random() * 512, 512);
      ctx.stroke();
    }
  } else if (type === 'parquet') {
    ctx.fillStyle = '#78350f'; ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#713f12' : '#92400e';
      ctx.fillRect(0, y, 512, 30);
    }
  } else if (type === 'grass') {
    ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#166534' : '#22c55e';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 4);
    }
  } else if (type === 'asphalt') {
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0f172a' : '#334155';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }
  } else if (type === 'rug') {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 24; ctx.strokeRect(24, 24, 464, 464);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 8; ctx.strokeRect(52, 52, 408, 408);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(type === 'rug' ? 1 : 8, type === 'rug' ? 1 : 8);
  return tex;
}

function buildCar(color = '#0f172a', isSUV = false) {
  const car = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color, metalness: 0.78, roughness: 0.16, clearcoat: 1.0 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#090d16', roughness: 0.05, transparent: true, opacity: 0.85 });
  const tireM = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });
  const rimM = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.2 });
  const hB = isSUV ? 0.72 : 0.54, lB = isSUV ? 4.6 : 4.4;
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.92, hB, lB), paint); body.position.y = 0.58; body.castShadow = true;
  const cL = isSUV ? 2.9 : 2.25, cH = isSUV ? 0.62 : 0.48, cZ = isSUV ? -0.35 : -0.15;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, cH, cL), paint); cabin.position.set(0, 0.58 + hB / 2 + cH / 2 - 0.05, cZ); cabin.castShadow = true;
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.68, cH * 0.82, cL * 1.02), glass); win.position.copy(cabin.position);
  car.add(body, cabin, win);
  const wheels = [[-0.92, 0.36, 1.35], [0.92, 0.36, 1.35], [-0.92, 0.36, -1.35], [0.92, 0.36, -1.35]];
  wheels.forEach(([x, y, z]) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20), tireM); t.rotation.z = Math.PI / 2; t.position.set(x, y, z);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.27, 14), rimM); r.rotation.z = Math.PI / 2; r.position.set(x, y, z);
    car.add(t, r);
  });
  [-0.65, 0.65].forEach(lx => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.08), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fef08a', emissiveIntensity: 1.8 })); hl.position.set(lx, 0.62, lB / 2 + 0.01);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.08), new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#ef4444', emissiveIntensity: 1.5 })); tl.position.set(lx, 0.66, -lB / 2 - 0.01);
    car.add(hl, tl);
  });
  return car;
}

function buildPalm() {
  const g = new THREE.Group();
  const trM = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });
  const lfM = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.65, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.2 - i * 0.01, 0.24 - i * 0.01, 0.75, 8), trM);
    s.position.y = 0.37 + i * 0.7; g.add(s);
  }
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 5), lfM);
    f.position.set(Math.cos(ang) * 0.85, 4.3, Math.sin(ang) * 0.85);
    f.rotation.z = -Math.cos(ang) * 1.05; f.rotation.x = Math.sin(ang) * 1.05;
    g.add(f);
  }
  return g;
}
export default function Viewer3D({ wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, onToggleMode }) {
  const mountRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const rendererRef = useRef(null);
  const [walkMode, setWalkMode] = useState(false);
  const [isFull, setIsFull] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [measuredDist, setMeasuredDist] = useState(null);
  const [showFurniture, setShowFurniture] = useState(true);
  const measureModeRef = useRef(false);
  measureModeRef.current = measureMode;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const bgCol = isSkeletonMode ? '#e2e8f0' : (nightMode ? '#090d16' : '#bae6fd');
    scene.background = new THREE.Color(bgCol);
    scene.fog = new THREE.FogExp2(bgCol, 0.0028);

    const camera = new THREE.PerspectiveCamera(52, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(19, 17, 24);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = nightMode ? 1.28 : 1.08;
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = nightMode ? 0.35 : 0.95;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(nightMode ? 0x38bdf8 : 0xffffff, 0x475569, nightMode ? 0.45 : 0.95));
    const sun = new THREE.DirectionalLight(nightMode ? 0x93c5fd : 0xfffbeb, nightMode ? 0.35 : 1.55);
    sun.position.set(28, 48, 28); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    scene.add(sun);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: createPBRTexture('asphalt'), roughness: 0.85 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

    if (!isSkeletonMode) {
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(27, 0.05, 30), new THREE.MeshStandardMaterial({ map: createPBRTexture('grass'), roughness: 0.92 }));
      lawn.position.set(0, 0.025, 0); lawn.receiveShadow = true;
      const driveway = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 8.8), new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.55 }));
      driveway.position.set(-7.8, 0.04, 10.2); driveway.receiveShadow = true;

      const c1 = buildCar('#0f172a', false); c1.position.set(-9.3, 0.08, 10.2); c1.rotation.y = Math.PI;
      const c2 = buildCar('#f8fafc', true); c2.position.set(-6.3, 0.08, 10.2); c2.rotation.y = Math.PI;

      const poolB = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.16, 4.0), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 })); poolB.position.set(8.6, 0.08, 12.2);
      const poolW = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.19, 3.3), new THREE.MeshPhysicalMaterial({ color: '#0284c7', roughness: 0.05 })); poolW.position.set(8.6, 0.095, 12.2);
      scene.add(lawn, driveway, c1, c2, poolB, poolW);

      const palms = [[-11.5, 13], [-11.5, -13], [11.5, -13], [11.5, 5]];
      palms.forEach(([px, pz]) => {
        const p = buildPalm(); p.position.set(px, 0.05, pz); scene.add(p);
      });
    }

    const fenceMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : '#f8fafc', roughness: 0.5 });
    const gateMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.75, roughness: 0.25 });
    const wallsOut = [[0, -15, 27, 2.8, 0.3], [0, 15, 27, 2.8, 0.3], [-13.5, 0, 0.3, 30, 2.8], [13.5, 0, 0.3, 30, 2.8]];
    wallsOut.forEach(([x, z, w, d, h]) => {
      const fm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat); fm.position.set(x, h / 2, z); fm.castShadow = true; fm.receiveShadow = true; scene.add(fm);
    });
    const gate = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.7, 0.35), gateMat); gate.position.set(-7.8, 1.35, 15.05); scene.add(gate);

    let minX = -8, maxX = 8, minZ = -10, maxZ = 10;
    if (wallSegments.length > 0) {
      minX = Infinity; maxX = -Infinity; minZ = Infinity; maxZ = -Infinity;
      wallSegments.forEach(([x1, z1, x2, z2]) => {
        minX = Math.min(minX, x1, x2); maxX = Math.max(maxX, x1, x2);
        minZ = Math.min(minZ, z1, z2); maxZ = Math.max(maxZ, z1, z2);
      });
    }
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
    const slabW = Math.max(8, (maxX - minX) * 1.02), slabD = Math.max(8, (maxZ - minZ) * 1.02);

    const floorTex = floorType === 'parquet' ? createPBRTexture('parquet') : createPBRTexture('marble');
    const innerFloorMat = new THREE.MeshStandardMaterial({ map: isSkeletonMode ? null : floorTex, color: isSkeletonMode ? '#94a3b8' : '#ffffff', roughness: 0.16 });
    const wallMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : wallColor, roughness: 0.42, transparent: !isSkeletonMode && !walkMode, opacity: (!isSkeletonMode && !walkMode) ? 0.85 : 1.0 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#38bdf8', transparent: true, opacity: 0.42, roughness: 0.05 });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35 });
    const doorMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.4 });

    for (let fl = 0; fl <= activeFloor; fl++) {
      const yBase = fl * 3.4, scaleFloor = fl === 2 ? 0.65 : 1.0;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(slabW * scaleFloor, 0.25, slabD * scaleFloor), innerFloorMat);
      slab.position.set(cx, yBase + 0.12, cz); slab.receiveShadow = true; slab.castShadow = true; scene.add(slab);

      wallSegments.forEach(([x1, z1, x2, z2], idx) => {
        const sx1 = cx + (x1 - cx) * scaleFloor, sz1 = cz + (z1 - cz) * scaleFloor;
        const sx2 = cx + (x2 - cx) * scaleFloor, sz2 = cz + (z2 - cz) * scaleFloor;
        const dx = sx2 - sx1, dz = sz2 - sz1, length = Math.sqrt(dx * dx + dz * dz);
        if (length < 0.15) return;
        const midX = (sx1 + sx2) / 2, midZ = (sz1 + sz2) / 2, angle = -Math.atan2(dz, dx);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 3.2, 0.22), wallMat);
        wall.position.set(midX, yBase + 1.6, midZ); wall.rotation.y = angle; wall.castShadow = true; wall.receiveShadow = true; scene.add(wall);

        if (!isSkeletonMode && length >= 4.0) {
          if (idx % 2 === 0) {
            const wf = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 0.28), frameMat); wf.position.set(midX, yBase + 1.7, midZ); wf.rotation.y = angle;
            const wg = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 0.3), glassMat); wg.position.set(midX, yBase + 1.7, midZ); wg.rotation.y = angle;
            scene.add(wf, wg);
          } else {
            const dr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.28), doorMat); dr.position.set(midX, yBase + 1.1, midZ); dr.rotation.y = angle; scene.add(dr);
          }
        }
      });
    }
    const floorY = activeFloor * 3.4;
    if (!isSkeletonMode && showFurniture) {
      const warmL = new THREE.PointLight(0xffedd5, nightMode ? 2.8 : 1.1, 30); warmL.position.set(cx, floorY + 2.8, cz); scene.add(warmL);
      const velvet = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.75 });
      const beige = new THREE.MeshStandardMaterial({ color: '#e7e5e4', roughness: 0.7 });
      const gold = new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.85, roughness: 0.2 });
      const wood = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.35 });

      const mx = cx - slabW * 0.2, mz = cz - slabD * 0.24;
      const rug = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.03, 2.8), new THREE.MeshStandardMaterial({ map: createPBRTexture('rug'), roughness: 0.9 })); rug.position.set(mx, floorY + 0.26, mz + 0.9);
      const sMain = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.42, 0.9), velvet); sMain.position.set(mx, floorY + 0.46, mz);
      const sBack = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.55, 0.22), velvet); sBack.position.set(mx, floorY + 0.85, mz - 0.34);
      const sWing = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, 2.2), velvet); sWing.position.set(mx - 1.45, floorY + 0.46, mz + 1.05);
      const cTab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.8), beige); cTab.position.set(mx + 0.1, floorY + 0.46, mz + 1.1);
      const tvU = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.48, 0.42), wood); tvU.position.set(mx, floorY + 0.48, mz + 2.45);
      const tvS = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.92, 0.06), new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.1 })); tvS.position.set(mx, floorY + 1.22, mz + 2.45);
      const chand = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.32, 0.28, 16), gold); chand.position.set(mx, floorY + 2.95, mz + 0.9);
      scene.add(rug, sMain, sBack, sWing, cTab, tvU, tvS, chand);

      const kx = cx + slabW * 0.24, kz = cz - slabD * 0.24;
      const kB = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.88, 0.68), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35 })); kB.position.set(kx, floorY + 0.68, kz);
      const kM = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.06, 0.72), beige); kM.position.set(kx, floorY + 1.14, kz);
      const kU = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 0.4), wood); kU.position.set(kx, floorY + 2.25, kz - 0.12);
      scene.add(kB, kM, kU);

      const dx = cx - slabW * 0.2, dz = cz + slabD * 0.24;
      const dTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.1), wood); dTop.position.set(dx, floorY + 0.92, dz);
      const dPed = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.65, 0.45), gold); dPed.position.set(dx, floorY + 0.58, dz);
      scene.add(dTop, dPed);
      const chairs = [[-0.7, -0.75], [0, -0.75], [0.7, -0.75], [-0.7, 0.75], [0, 0.75], [0.7, 0.75]];
      chairs.forEach(([ox, oz]) => {
        const cs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.42), beige); cs.position.set(dx + ox, floorY + 0.46, dz + oz);
        const cb = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.08), velvet); cb.position.set(dx + ox, floorY + 0.85, dz + oz + (oz < 0 ? -0.17 : 0.17));
        scene.add(cs, cb);
      });

      const bx = cx + slabW * 0.22, bz = cz + slabD * 0.22;
      const bBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.36, 2.2), wood); bBase.position.set(bx, floorY + 0.42, bz);
      const matt = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.26, 2.05), beige); matt.position.set(bx, floorY + 0.7, bz);
      const head = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 0.16), velvet); head.position.set(bx, floorY + 0.9, bz - 1.05);
      const duv = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.28, 1.25), gold); duv.position.set(bx, floorY + 0.71, bz + 0.35);
      const ward = new THREE.Mesh(new THREE.BoxGeometry(0.58, 2.15, 1.9), wood); ward.position.set(bx + 1.5, floorY + 1.32, bz);
      scene.add(bBase, matt, head, duv, ward);
    }

    const raycaster = new THREE.Raycaster(), mouse = new THREE.Vector2();
    let measurePoints = [], measureGroup = new THREE.Group(); scene.add(measureGroup);
    const onPointerDown = (event) => {
      if (!measureModeRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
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
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    const keys = {};
    const onKeyDown = (e) => { keys[e.code] = true; }, onKeyUp = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const speed = 0.22, forward = new THREE.Vector3();
      camera.getWorldDirection(forward); forward.y = 0; forward.normalize();
      const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();
      if (keys['KeyW'] || keys['ArrowUp']) { camera.position.addScaledVector(forward, speed); controls.target.addScaledVector(forward, speed); }
      if (keys['KeyS'] || keys['ArrowDown']) { camera.position.addScaledVector(forward, -speed); controls.target.addScaledVector(forward, -speed); }
      if (keys['KeyD'] || keys['ArrowRight']) { camera.position.addScaledVector(right, speed); controls.target.addScaledVector(right, speed); }
      if (keys['KeyA'] || keys['ArrowLeft']) { camera.position.addScaledVector(right, -speed); controls.target.addScaledVector(right, -speed); }
      controls.update(); renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight; camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(animId); renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', handleResize); pmrem.dispose(); renderer.dispose();
    };
  }, [wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, walkMode, nightMode, showFurniture]);

  const jumpToRoom = (rx, rz, tx, tz) => {
    setWalkMode(true);
    if (cameraRef.current && controlsRef.current) {
      const y = activeFloor * 3.4 + 1.65;
      cameraRef.current.position.set(rx, y, rz); controlsRef.current.target.set(tx, y, tz);
    }
  };

  const resetOrbit = () => {
    setWalkMode(false);
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(19, 17 + activeFloor * 3.4, 24); controlsRef.current.target.set(0, activeFloor * 3.4, 0);
    }
  };

  const takeSnapshot = () => {
    if (!rendererRef.current) return;
    const link = document.createElement('a'); link.download = 'NAS_GLOBAL_3D_Render.png';
    link.href = rendererRef.current.domElement.toDataURL('image/png'); link.click();
  };

  return (
    <div className={isFull ? "fixed inset-0 z-[100] w-screen h-screen bg-slate-900" : "relative w-full h-[640px] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-xl bg-slate-900"}>
      <div ref={mountRef} className={`w-full h-full ${measureMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`} />
      <div className="absolute top-4 right-4 left-4 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
        <div className="flex flex-wrap gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={resetOrbit} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!walkMode ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>منظور جوي 3D</button>
          <button onClick={() => jumpToRoom(-3, -2.5, -3, -7.8)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700">دخول المجلس</button>
          <button onClick={() => jumpToRoom(-7.8, 14.5, -7.8, 10.2)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-white hover:bg-slate-900">موقف السيارات</button>
          <button onClick={() => setShowFurniture(!showFurniture)} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${showFurniture ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-700'}`}>🛋️ {showFurniture ? 'إخفاء الأثاث' : 'إظهار الأثاث'}</button>
          <button onClick={() => { setMeasureMode(!measureMode); setMeasuredDist(null); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${measureMode ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'}`}>📏 {measureMode ? 'إيقاف القياس' : 'القياس بالليزر'}</button>
        </div>
        <div className="flex gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={() => { setIsFull(!isFull); setTimeout(() => window.dispatchEvent(new Event("resize")), 80); }} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-900 text-white hover:bg-blue-800 transition">{isFull ? "✕ تصغير الشاشة" : "⛶ ملء الشاشة"}</button>
          <button onClick={takeSnapshot} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-100 text-sky-900 hover:bg-sky-200 transition">📸 حفظ لقطة HD</button>
          <button onClick={() => setNightMode(!nightMode)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${nightMode ? 'bg-indigo-900 text-amber-300' : 'bg-amber-100 text-amber-900'}`}>
            {nightMode ? '☀️ إضاءة النهار' : '🌙 وضع الليل'}
          </button>
          <button onClick={() => onToggleMode(true)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${isSkeletonMode ? 'bg-slate-800 text-white' : 'text-slate-600'}`}>مرحلة العظم</button>
          <button onClick={() => onToggleMode(false)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!isSkeletonMode ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}>التشطيب النهائي</button>
        </div>
      </div>
      {measureMode && (
        <div className="absolute top-16 right-4 bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg">
          {measuredDist ? `المسافة المقاسة: ${measuredDist} متر (انقر نقطتين جديدتين لإعادة القياس)` : 'انقر بالماوس على نقطتين داخل المجسم لقياس المسافة بالمتر'}
        </div>
      )}
      <div className="absolute bottom-3 right-4 bg-blue-950/85 text-white text-xs px-3 py-1.5 rounded-lg backdrop-blur">
        استخدم الماوس للتدوير 360° • وأسهم لوحة المفاتيح (WASD) للمشي داخل الغرف
      </div>
    </div>
  );
}
