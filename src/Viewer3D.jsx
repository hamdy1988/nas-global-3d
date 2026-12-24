import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function createPBRTexture(type) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (type === 'marble') {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)'; ctx.lineWidth = 2;
    for (let i = 0; i < 22; i++) {
      ctx.beginPath(); ctx.moveTo(Math.random() * 512, 0);
      ctx.bezierCurveTo(Math.random() * 512, 170, Math.random() * 512, 340, Math.random() * 512, 512);
      ctx.stroke();
    }
  } else if (type === 'parquet') {
    ctx.fillStyle = '#92400e'; ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#78350f' : '#a16207';
      ctx.fillRect(0, y, 512, 30);
    }
  } else if (type === 'grass') {
    ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3500; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#166534' : '#22c55e';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 4);
    }
  } else if (type === 'rug') {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 18;
    ctx.strokeRect(24, 24, 464, 464);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 6;
    ctx.strokeRect(48, 48, 416, 416);
  } else {
    ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    for (let x = 0; x < 512; x += 4) ctx.fillRect(x, 0, 1, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(type === 'rug' ? 1 : 6, type === 'rug' ? 1 : 6);
  return tex;
}

export default function Viewer3D({ wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, onToggleMode }) {
  const mountRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const rendererRef = useRef(null);
  const [walkMode, setWalkMode] = useState(false); const [isFull, setIsFull] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [measuredDist, setMeasuredDist] = useState(null);
  const measureModeRef = useRef(false);
  measureModeRef.current = measureMode;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const bgCol = isSkeletonMode ? '#e2e8f0' : (nightMode ? '#090d16' : '#bae6fd');
    scene.background = new THREE.Color(bgCol);
    scene.fog = new THREE.FogExp2(bgCol, 0.004);

    const camera = new THREE.PerspectiveCamera(56, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(16, 17, 21);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = nightMode ? 1.25 : 1.08;
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(nightMode ? 0x38bdf8 : 0xffffff, 0x475569, nightMode ? 0.35 : 0.9));
    const sunLight = new THREE.DirectionalLight(nightMode ? 0x93c5fd : 0xfffbeb, nightMode ? 0.25 : 1.25);
    sunLight.position.set(25, 45, 25); sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    scene.add(sunLight); if (!isSkeletonMode) { const dr = new DRACOLoader(); dr.setDecoderPath('https://gstatic.com'); const ld = new GLTFLoader(); ld.setDRACOLoader(dr); ld.load('https://githubusercontent.com', g => { g.scene.scale.set(1.2,1.2,1.2); g.scene.position.set(-7.6,0.08,10.2); g.scene.rotation.y=Math.PI; scene.add(g.scene); }); ld.load('https://githubusercontent.com', g => { g.scene.scale.set(1.4,1.4,1.4); g.scene.position.set(-3,activeFloor*3.4+0.26,-4.5); scene.add(g.scene); }); }

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: nightMode ? '#1e293b' : '#cbd5e1', roughness: 0.9 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    scene.add(ground);

    if (!isSkeletonMode && wallSegments.length <= 20) {
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(25.4, 0.04, 28.4), new THREE.MeshStandardMaterial({ map: createPBRTexture('grass'), roughness: 0.95 }));
      lawn.position.set(0, 0.02, 0); lawn.receiveShadow = true;
      scene.add(lawn);

      const poolBorder = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.15, 3.6), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3 }));
      poolBorder.position.set(8.8, 0.08, 12.2);
      const poolWater = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.18, 3.0), new THREE.MeshPhysicalMaterial({ color: '#0284c7', emissive: nightMode ? '#0369a1' : '#000000', roughness: 0.05 }));
      poolWater.position.set(8.8, 0.09, 12.2);
      const lounger1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 0.65), new THREE.MeshStandardMaterial({ color: '#f8fafc' }));
      lounger1.position.set(4.5, 0.2, 12.2);
      scene.add(poolBorder, poolWater, lounger1);
    }

    const fenceMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : '#f8fafc', roughness: 0.5 });
    const gateMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.7, roughness: 0.25 });
    [[0, -14.5, 26, 2.6, 0.3], [0, 14.5, 26, 2.6, 0.3], [-13, 0, 0.3, 29, 2.6], [13, 0, 0.3, 29, 2.6]].forEach(([x, z, w, d, h]) => {
      const fMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat);
      fMesh.position.set(x, h / 2, z); fMesh.castShadow = true; fMesh.receiveShadow = true;
      scene.add(fMesh);
    });
    const mainGate = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 0.4), gateMat);
    mainGate.position.set(-6, 1.25, 14.55);
    scene.add(mainGate);

    [[-11, 12.5], [-11, -12.5], [11, -12.5]].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.6), new THREE.MeshStandardMaterial({ color: '#78350f' })); trunk.position.set(tx, 0.8, tz);
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 16), new THREE.MeshStandardMaterial({ color: '#15803d' })); c1.position.set(tx, 2.1, tz);
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 16), new THREE.MeshStandardMaterial({ color: '#16a34a' })); c2.position.set(tx + 0.4, 2.7, tz - 0.3);
      scene.add(trunk, c1, c2);
    });

    const floorOffsetY = activeFloor * 3.4;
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
    const innerFloorMat = new THREE.MeshStandardMaterial({
      map: isSkeletonMode ? null : floorTex,
      color: isSkeletonMode ? '#94a3b8' : (floorType === 'porcelain' ? '#94a3b8' : '#ffffff'),
      roughness: floorType === 'marble' ? 0.12 : 0.55
    });

    const slab = new THREE.Mesh(new THREE.BoxGeometry(slabW, 0.25, slabD), innerFloorMat);
    slab.position.set(cx, floorOffsetY + 0.12, cz); slab.receiveShadow = true;
    scene.add(slab);

    if (!isSkeletonMode && wallSegments.length <= 20) {
      const warmLight = new THREE.PointLight(0xffedd5, nightMode ? 2.4 : 0.9, 26);
      warmLight.position.set(cx, floorOffsetY + 2.8, cz);
      scene.add(warmLight);

      const sofaMat = new THREE.MeshStandardMaterial({ map: createPBRTexture('fabric'), roughness: 0.85 });
      const cushionMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.7 });
      const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.35 });
      const goldMat = new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.8, roughness: 0.2 });
      const rugMat = new THREE.MeshStandardMaterial({ map: createPBRTexture('rug'), roughness: 0.9 });

      const mx = cx - slabW * 0.18, mz = cz - slabD * 0.28;
      const rug = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.03, 2.6), rugMat); rug.position.set(mx, floorOffsetY + 0.26, mz + 0.8);
      const sofa1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.42, 0.85), sofaMat); sofa1.position.set(mx, floorOffsetY + 0.48, mz);
      const sofa1Back = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.6, 0.2), sofaMat); sofa1Back.position.set(mx, floorOffsetY + 0.88, mz - 0.32);
      const sofaSide = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.42, 2.0), sofaMat); sofaSide.position.set(mx - 1.35, floorOffsetY + 0.48, mz + 1.0);
      const cTable = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 0.75), woodMat); cTable.position.set(mx + 0.1, floorOffsetY + 0.46, mz + 1.1);
      const tvUnit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.48, 0.4), woodMat); tvUnit.position.set(mx, floorOffsetY + 0.48, mz + 2.3);
      const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.06), new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.1 })); tvScreen.position.set(mx, floorOffsetY + 1.18, mz + 2.3);
      const chandelier = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.3, 0.25, 16), goldMat); chandelier.position.set(mx, floorOffsetY + 2.95, mz + 0.8);
      scene.add(rug, sofa1, sofa1Back, sofaSide, cTable, tvUnit, tvScreen, chandelier);

      const kx = cx + slabW * 0.25, kz = cz - slabD * 0.25;
      const kCounter = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.88, 0.65), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.3 }));
      kCounter.position.set(kx, floorOffsetY + 0.68, kz);
      const kTop = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.06, 0.7), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.1 }));
      kTop.position.set(kx, floorOffsetY + 1.14, kz);
      scene.add(kCounter, kTop);

      const dx = cx - slabW * 0.2, dz = cz + slabD * 0.28;
      const dTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 1.05), woodMat); dTop.position.set(dx, floorOffsetY + 0.92, dz);
      const dBase = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.45), goldMat); dBase.position.set(dx, floorOffsetY + 0.58, dz);
      scene.add(dTop, dBase);
      [[-0.65, -0.72], [0, -0.72], [0.65, -0.72], [-0.65, 0.72], [0, 0.72], [0.65, 0.72]].forEach(([ox, oz]) => {
        const ch = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.44, 0.4), sofaMat); ch.position.set(dx + ox, floorOffsetY + 0.46, dz + oz);
        const chB = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.07), woodMat); chB.position.set(dx + ox, floorOffsetY + 0.82, dz + oz + (oz < 0 ? -0.16 : 0.16));
        scene.add(ch, chB);
      });

      const bx = cx + slabW * 0.24, bz = cz + slabD * 0.25;
      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.36, 2.2), woodMat); bedFrame.position.set(bx, floorOffsetY + 0.42, bz);
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.26, 2.05), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.8 })); mattress.position.set(bx, floorOffsetY + 0.7, bz);
      const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.25, 0.16), sofaMat); headboard.position.set(bx, floorOffsetY + 0.88, bz - 1.05);
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.28, 1.2), cushionMat); blanket.position.set(bx, floorOffsetY + 0.71, bz + 0.35);
      const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.38), cushionMat); pillow1.position.set(bx - 0.45, floorOffsetY + 0.88, bz - 0.72);
      const pillow2 = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.16, 0.38), cushionMat); pillow2.position.set(bx + 0.45, floorOffsetY + 0.88, bz - 0.72);
      const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.1, 1.8), woodMat); wardrobe.position.set(bx + 1.45, floorOffsetY + 1.3, bz);
      scene.add(bedFrame, mattress, headboard, blanket, pillow1, pillow2, wardrobe);
    }

    const wallMat = new THREE.MeshStandardMaterial({
      color: isSkeletonMode ? '#64748b' : wallColor,
      roughness: isSkeletonMode ? 0.95 : 0.45,
      transparent: !isSkeletonMode && !walkMode,
      opacity: (!isSkeletonMode && !walkMode) ? 0.82 : 1.0
    });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#38bdf8', transparent: true, opacity: 0.4, roughness: 0.05 });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35 });
    const doorMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.4 });

    wallSegments.forEach(([x1, z1, x2, z2], idx) => {
      const dx = x2 - x1, dz = z2 - z1, length = Math.sqrt(dx * dx + dz * dz);
      if (length < 0.1) return;
      const midX = (x1 + x2) / 2, midZ = (z1 + z2) / 2, angle = -Math.atan2(dz, dx);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 3.2, 0.22), wallMat);
      wall.position.set(midX, floorOffsetY + 1.6, midZ); wall.rotation.y = angle; wall.castShadow = true; wall.receiveShadow = true;
      scene.add(wall);

      if (!isSkeletonMode && length >= 4.5) {
        if (idx % 2 === 0) {
          const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 0.28), frameMat); winFrame.position.set(midX, floorOffsetY + 1.7, midZ); winFrame.rotation.y = angle;
          const winGlass = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 0.3), glassMat); winGlass.position.set(midX, floorOffsetY + 1.7, midZ); winGlass.rotation.y = angle;
          scene.add(winFrame, winGlass);
        } else {
          const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.28), doorMat); door.position.set(midX, floorOffsetY + 1.1, midZ); door.rotation.y = angle;
          scene.add(door);
        }
      }
    });

    const raycaster = new THREE.Raycaster(), mouse = new THREE.Vector2();
    let measurePoints = [], measureGroup = new THREE.Group();
    scene.add(measureGroup);

    const onPointerDown = (event) => {
      if (!measureModeRef.current) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);
      if (intersects.length > 0) {
        const pt = intersects[0].point;
        if (measurePoints.length === 2) { measurePoints = []; measureGroup.clear(); }
        measurePoints.push(pt);
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.16), new THREE.MeshBasicMaterial({ color: '#ef4444' }));
        dot.position.copy(pt); measureGroup.add(dot);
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
      window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, walkMode, nightMode]);

  const jumpToRoom = (rx, rz, tx, tz) => {
    setWalkMode(true);
    if (cameraRef.current && controlsRef.current) {
      const y = activeFloor * 3.4 + 1.65;
      cameraRef.current.position.set(rx, y, rz);
      controlsRef.current.target.set(tx, y, tz);
    }
  };

  const resetOrbit = () => {
    setWalkMode(false);
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(16, 17 + activeFloor * 3.4, 21);
      controlsRef.current.target.set(0, activeFloor * 3.4, 0);
    }
  };

  const takeSnapshot = () => {
    if (!rendererRef.current) return;
    const link = document.createElement('a');
    link.download = 'NAS_GLOBAL_3D_Render.png';
    link.href = rendererRef.current.domElement.toDataURL('image/png');
    link.click();
  };

  return (
    <div className={isFull ? "fixed inset-0 z-[100] w-screen h-screen bg-slate-900" : "relative w-full h-[620px] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-xl bg-slate-900"}>
      <div ref={mountRef} className={`w-full h-full ${measureMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`} />
      <div className="absolute top-4 right-4 left-4 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
        <div className="flex flex-wrap gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={resetOrbit} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!walkMode ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>منظور جوي 3D</button>
          <button onClick={() => jumpToRoom(-3, -3.2, -3, -7.8)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700">دخول المجلس</button>
          <button onClick={() => jumpToRoom(-1.5, 4.0, -3.5, 6.5)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-800 text-white hover:bg-blue-900">صالة الطعام</button>
          <button onClick={() => jumpToRoom(2.5, 4.0, 4.8, 5.8)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-600 text-white hover:bg-amber-700">غرفة النوم</button>
          <button onClick={() => { setMeasureMode(!measureMode); setMeasuredDist(null); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${measureMode ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'}`}>📏 {measureMode ? 'إيقاف القياس' : 'القياس بالليزر'}</button>
        </div>
        <div className="flex gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={() => { setIsFull(!isFull); setTimeout(() => window.dispatchEvent(new Event("resize")), 80); }} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-900 text-white hover:bg-blue-800 transition">{isFull ? "✕ تصغير الشاشة" : "⛶ ملء الشاشة"}</button><button onClick={takeSnapshot} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-100 text-sky-900 hover:bg-sky-200 transition">📸 حفظ لقطة HD</button>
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
