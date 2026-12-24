import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const REAL_3D_ASSETS = {
  car: 'https://githubusercontent.com',
  sofa: 'https://githubusercontent.com',
  chair: 'https://githubusercontent.com',
  bed: 'https://githubusercontent.com'
};

function createPBRTexture(type) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024; canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (type === 'marble') {
    ctx.fillStyle = '#fafaf9'; ctx.fillRect(0, 0, 1024, 1024);
    ctx.strokeStyle = 'rgba(168, 162, 158, 0.28)'; ctx.lineWidth = 3;
    for (let i = 0; i < 35; i++) {
      ctx.beginPath(); ctx.moveTo(Math.random() * 1024, 0);
      ctx.bezierCurveTo(Math.random() * 1024, 340, Math.random() * 1024, 680, Math.random() * 1024, 1024);
      ctx.stroke();
    }
  } else if (type === 'parquet') {
    ctx.fillStyle = '#78350f'; ctx.fillRect(0, 0, 1024, 1024);
    for (let y = 0; y < 1024; y += 64) {
      ctx.fillStyle = y % 128 === 0 ? '#713f12' : '#92400e';
      ctx.fillRect(0, y, 1024, 60);
    }
  } else if (type === 'grass') {
    ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 9000; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#166534' : '#22c55e';
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 6);
    }
  } else if (type === 'asphalt') {
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 8000; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0f172a' : '#334155';
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 4, 4);
    }
  } else if (type === 'rug') {
    ctx.fillStyle = '#f1f5f9'; ctx.fillRect(0, 0, 1024, 1024);
    ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 36;
    ctx.strokeRect(48, 48, 928, 928);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 12;
    ctx.strokeRect(96, 96, 832, 832);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(type === 'rug' ? 1 : 8, type === 'rug' ? 1 : 8);
  return tex;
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
  const [loadingModels, setLoadingModels] = useState(false);
  const measureModeRef = useRef(false);
  measureModeRef.current = measureMode;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const bgCol = isSkeletonMode ? '#e2e8f0' : (nightMode ? '#090d16' : '#bae6fd');
    scene.background = new THREE.Color(bgCol);
    scene.fog = new THREE.FogExp2(bgCol, 0.0035);

    const camera = new THREE.PerspectiveCamera(56, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(18, 18, 24);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = nightMode ? 1.25 : 1.05;
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = nightMode ? 0.35 : 0.85;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(nightMode ? 0x38bdf8 : 0xffffff, 0x475569, nightMode ? 0.4 : 0.85));
    const sunLight = new THREE.DirectionalLight(nightMode ? 0x93c5fd : 0xfffbeb, nightMode ? 0.3 : 1.4);
    sunLight.position.set(28, 48, 28);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.left = -35; sunLight.shadow.camera.right = 35;
    sunLight.shadow.camera.top = 35; sunLight.shadow.camera.bottom = -35;
    scene.add(sunLight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.MeshStandardMaterial({ map: createPBRTexture('asphalt'), roughness: 0.85 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    if (!isSkeletonMode && wallSegments.length <= 25) {
      const lawn = new THREE.Mesh(
        new THREE.BoxGeometry(26, 0.05, 29),
        new THREE.MeshStandardMaterial({ map: createPBRTexture('grass'), roughness: 0.92 })
      );
      lawn.position.set(0, 0.025, 0);
      lawn.receiveShadow = true;
      scene.add(lawn);

      const driveway = new THREE.Mesh(
        new THREE.BoxGeometry(5.5, 0.07, 8.5),
        new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.6 })
      );
      driveway.position.set(-7.5, 0.035, 10.2);
      driveway.receiveShadow = true;
      scene.add(driveway);

      const poolBorder = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 3.6), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 }));
      poolBorder.position.set(8.8, 0.08, 12.2);
      const poolWater = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.19, 3.0), new THREE.MeshPhysicalMaterial({ color: '#0284c7', emissive: nightMode ? '#0369a1' : '#000000', roughness: 0.05, transmission: 0.4 }));
      poolWater.position.set(8.8, 0.095, 12.2);
      scene.add(poolBorder, poolWater);
    }

    const fenceMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : '#f8fafc', roughness: 0.5 });
    const gateMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.75, roughness: 0.25 });
    [[0, -14.5, 26, 2.7, 0.3], [0, 14.5, 26, 2.7, 0.3], [-13, 0, 0.3, 29, 2.7], [13, 0, 0.3, 29, 2.7]].forEach(([x, z, w, d, h]) => {
      const fMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat);
      fMesh.position.set(x, h / 2, z); fMesh.castShadow = true; fMesh.receiveShadow = true;
      scene.add(fMesh);
    });
    const mainGate = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.6, 0.35), gateMat);
    mainGate.position.set(-7.5, 1.3, 14.55);
    scene.add(mainGate);

    [[-11, 12.5], [-11, -12.5], [11, -12.5], [11, 4]].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.8), new THREE.MeshStandardMaterial({ color: '#78350f' })); trunk.position.set(tx, 0.9, tz);
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 16), new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.8 })); c1.position.set(tx, 2.2, tz);
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 16), new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.8 })); c2.position.set(tx + 0.4, 2.8, tz - 0.3);
      scene.add(trunk, c1, c2);
    });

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

    const wallMat = new THREE.MeshStandardMaterial({
      color: isSkeletonMode ? '#64748b' : wallColor,
      roughness: isSkeletonMode ? 0.95 : 0.45,
      transparent: !isSkeletonMode && !walkMode,
      opacity: (!isSkeletonMode && !walkMode) ? 0.86 : 1.0
    });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#38bdf8', transparent: true, opacity: 0.42, roughness: 0.05 });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35 });
    const doorMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.4 });

    for (let fl = 0; fl <= activeFloor; fl++) {
      const yBase = fl * 3.4;
      const scaleFloor = fl === 2 ? 0.65 : 1.0;

      const slab = new THREE.Mesh(new THREE.BoxGeometry(slabW * scaleFloor, 0.25, slabD * scaleFloor), innerFloorMat);
      slab.position.set(cx, yBase + 0.12, cz);
      slab.receiveShadow = true;
      slab.castShadow = true;
      scene.add(slab);

      wallSegments.forEach(([x1, z1, x2, z2], idx) => {
        const sx1 = cx + (x1 - cx) * scaleFloor;
        const sz1 = cz + (z1 - cz) * scaleFloor;
        const sx2 = cx + (x2 - cx) * scaleFloor;
        const sz2 = cz + (z2 - cz) * scaleFloor;
        const dx = sx2 - sx1, dz = sz2 - sz1, length = Math.sqrt(dx * dx + dz * dz);
        if (length < 0.1) return;
        const midX = (sx1 + sx2) / 2, midZ = (sz1 + sz2) / 2, angle = -Math.atan2(dz, dx);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 3.2, 0.22), wallMat);
        wall.position.set(midX, yBase + 1.6, midZ);
        wall.rotation.y = angle;
        wall.castShadow = true;
        wall.receiveShadow = true;
        scene.add(wall);

        if (!isSkeletonMode && length >= 4.2) {
          if (idx % 2 === 0) {
            const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 0.28), frameMat); winFrame.position.set(midX, yBase + 1.7, midZ); winFrame.rotation.y = angle;
            const winGlass = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 0.3), glassMat); winGlass.position.set(midX, yBase + 1.7, midZ); winGlass.rotation.y = angle;
            scene.add(winFrame, winGlass);
          } else {
            const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.28), doorMat); door.position.set(midX, yBase + 1.1, midZ); door.rotation.y = angle;
            scene.add(door);
          }
        }
      });
    }


    const floorOffsetY = activeFloor * 3.4;
    let isDisposed = false;
    if (!isSkeletonMode) {
      setLoadingModels(true);
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('https://gstatic.com');
      const gltfLoader = new GLTFLoader();
      gltfLoader.setDRACOLoader(dracoLoader);

      gltfLoader.load(
        REAL_3D_ASSETS.car,
        (gltf) => {
          if (isDisposed) return;
          const car = gltf.scene;
          car.scale.set(1.15, 1.15, 1.15);
          car.position.set(-7.5, 0.08, 10.2);
          car.rotation.y = Math.PI;
          car.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
          scene.add(car);
          setLoadingModels(false);
        },
        undefined,
        () => {
          if (isDisposed) return;
          const carGroup = new THREE.Group();
          const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.65, 4.3), new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.8, roughness: 0.2 }));
          body.position.y = 0.55;
          const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.55, 2.2), new THREE.MeshPhysicalMaterial({ color: '#1e293b', roughness: 0.1 }));
          cabin.position.set(0, 1.05, -0.2);
          carGroup.add(body, cabin);
          carGroup.position.set(-7.5, 0.08, 10.2);
          scene.add(carGroup);
          setLoadingModels(false);
        }
      );

      if (wallSegments.length <= 25) {
        const warmLight = new THREE.PointLight(0xffedd5, nightMode ? 2.6 : 1.0, 28);
        warmLight.position.set(cx, floorOffsetY + 2.8, cz);
        scene.add(warmLight);

        const mx = cx - slabW * 0.18, mz = cz - slabD * 0.25;
        const rug = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.03, 2.8), new THREE.MeshStandardMaterial({ map: createPBRTexture('rug'), roughness: 0.9 }));
        rug.position.set(mx, floorOffsetY + 0.26, mz + 0.8);
        scene.add(rug);

        gltfLoader.load(
          REAL_3D_ASSETS.sofa,
          (gltf) => {
            if (isDisposed) return;
            const sofa = gltf.scene;
            sofa.scale.set(1.35, 1.35, 1.35);
            sofa.position.set(mx, floorOffsetY + 0.26, mz);
            sofa.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
            scene.add(sofa);
          },
          undefined,
          () => {
            const fallbackSofa = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.75, 0.9), new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.8 }));
            fallbackSofa.position.set(mx, floorOffsetY + 0.62, mz);
            scene.add(fallbackSofa);
          }
        );

        gltfLoader.load(
          REAL_3D_ASSETS.chair,
          (gltf) => {
            if (isDisposed) return;
            const chair1 = gltf.scene;
            chair1.scale.set(1.25, 1.25, 1.25);
            chair1.position.set(mx - 1.5, floorOffsetY + 0.26, mz + 1.2);
            chair1.rotation.y = Math.PI / 2;
            chair1.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
            const chair2 = chair1.clone();
            chair2.position.set(mx + 1.5, floorOffsetY + 0.26, mz + 1.2);
            chair2.rotation.y = -Math.PI / 2;
            scene.add(chair1, chair2);
          }
        );

        const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.35 });
        const cTable = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 0.75), woodMat); cTable.position.set(mx, floorOffsetY + 0.46, mz + 1.2);
        const tvUnit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.48, 0.4), woodMat); tvUnit.position.set(mx, floorOffsetY + 0.48, mz + 2.5);
        const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.9, 0.06), new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.1 })); tvScreen.position.set(mx, floorOffsetY + 1.2, mz + 2.5);
        scene.add(cTable, tvUnit, tvScreen);
      }
    }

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
      isDisposed = true;
      cancelAnimationFrame(animId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', handleResize);
      pmremGenerator.dispose();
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
      cameraRef.current.position.set(18, 18 + activeFloor * 3.4, 24);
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
    <div className={isFull ? "fixed inset-0 z-[100] w-screen h-screen bg-slate-900" : "relative w-full h-[640px] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-xl bg-slate-900"}>
      <div ref={mountRef} className={`w-full h-full ${measureMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`} />
      <div className="absolute top-4 right-4 left-4 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
        <div className="flex flex-wrap gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={resetOrbit} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!walkMode ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>منظور جوي 3D</button>
          <button onClick={() => jumpToRoom(-3, -2.5, -3, -7.8)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700">دخول المجلس</button>
          <button onClick={() => jumpToRoom(-7.5, 14.2, -7.5, 10.2)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-white hover:bg-slate-900">موقف السيارة</button>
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
      {loadingModels && (
        <div className="absolute bottom-12 right-4 bg-blue-900/90 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-lg animate-pulse">
          ⏳ جاري تحميل نماذج السيارات والأثاث ثلاثي الأبعاد الواقعي...
        </div>
      )}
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



function buildPalmTree() {
  const palm = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.65, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.22 - i * 0.015, 0.26 - i * 0.015, 0.75, 10), trunkMat);
    seg.position.y = 0.37 + i * 0.7;
    seg.castShadow = true;
    palm.add(seg);
  }
  for (let a = 0; a < 10; a++) {
    const angle = (a / 10) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 5), leafMat);
    frond.position.set(Math.cos(angle) * 0.85, 4.3, Math.sin(angle) * 0.85);
    frond.rotation.z = -Math.cos(angle) * 1.05;
    frond.rotation.x = Math.sin(angle) * 1.05;
    frond.castShadow = true;
    palm.add(frond);
  }
  return palm;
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
    scene.fog = new THREE.FogExp2(bgCol, 0.0032);

    const camera = new THREE.PerspectiveCamera(54, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(19, 18, 25);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = nightMode ? 1.25 : 1.06;
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = nightMode ? 0.35 : 0.85;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(nightMode ? 0x38bdf8 : 0xffffff, 0x475569, nightMode ? 0.45 : 0.9));
    const sunLight = new THREE.DirectionalLight(nightMode ? 0x93c5fd : 0xfffbeb, nightMode ? 0.35 : 1.45);
    sunLight.position.set(28, 48, 28);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.left = -35; sunLight.shadow.camera.right = 35;
    sunLight.shadow.camera.top = 35; sunLight.shadow.camera.bottom = -35;
    scene.add(sunLight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(120, 120),
      new THREE.MeshStandardMaterial({ map: createPBRTexture('asphalt'), roughness: 0.85 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    if (!isSkeletonMode) {
      const lawn = new THREE.Mesh(
        new THREE.BoxGeometry(27, 0.05, 30),
        new THREE.MeshStandardMaterial({ map: createPBRTexture('grass'), roughness: 0.92 })
      );
      lawn.position.set(0, 0.025, 0);
      lawn.receiveShadow = true;
      scene.add(lawn);

      const driveway = new THREE.Mesh(
        new THREE.BoxGeometry(7.2, 0.08, 8.8),
        new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.55 })
      );
      driveway.position.set(-7.8, 0.04, 10.2);
      driveway.receiveShadow = true;
      scene.add(driveway);

      const sedanCar = buildRealisticCar('#0f172a', false);
      sedanCar.position.set(-9.3, 0.08, 10.2);
      sedanCar.rotation.y = Math.PI;

      const suvCar = buildRealisticCar('#f8fafc', true);
      suvCar.position.set(-6.3, 0.08, 10.2);
      suvCar.rotation.y = Math.PI;
      scene.add(sedanCar, suvCar);

      const poolBorder = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.16, 3.8), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 }));
      poolBorder.position.set(8.6, 0.08, 12.2);
      const poolWater = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.19, 3.2), new THREE.MeshPhysicalMaterial({ color: '#0284c7', emissive: nightMode ? '#0369a1' : '#000000', roughness: 0.05 }));
      poolWater.position.set(8.6, 0.095, 12.2);
      scene.add(poolBorder, poolWater);

      [[-11.5, 13], [-11.5, -13], [11.5, -13], [11.5, 5]].forEach(([px, pz]) => {
        const palm = buildPalmTree();
        palm.position.set(px, 0.05, pz);
        scene.add(palm);
      });
    }

    const fenceMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : '#f8fafc', roughness: 0.5 });
    const gateMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.75, roughness: 0.25 });
    [[0, -15, 27, 2.8, 0.3], [0, 15, 27, 2.8, 0.3], [-13.5, 0, 0.3, 30, 2.8], [13.5, 0, 0.3, 30, 2.8]].forEach(([x, z, w, d, h]) => {
      const fMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat);
      fMesh.position.set(x, h / 2, z); fMesh.castShadow = true; fMesh.receiveShadow = true;
      scene.add(fMesh);
    });
    const mainGate = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.7, 0.35), gateMat);
    mainGate.position.set(-7.8, 1.35, 15.05);
    scene.add(mainGate);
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

    const wallMat = new THREE.MeshStandardMaterial({
      color: isSkeletonMode ? '#64748b' : wallColor,
      roughness: isSkeletonMode ? 0.95 : 0.45,
      transparent: !isSkeletonMode && !walkMode,
      opacity: (!isSkeletonMode && !walkMode) ? 0.85 : 1.0
    });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#38bdf8', transparent: true, opacity: 0.42, roughness: 0.05 });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35 });
    const doorMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.4 });

    for (let fl = 0; fl <= activeFloor; fl++) {
      const yBase = fl * 3.4;
      const scaleFloor = fl === 2 ? 0.65 : 1.0;

      const slab = new THREE.Mesh(new THREE.BoxGeometry(slabW * scaleFloor, 0.25, slabD * scaleFloor), innerFloorMat);
      slab.position.set(cx, yBase + 0.12, cz);
      slab.receiveShadow = true;
      slab.castShadow = true;
      scene.add(slab);

      wallSegments.forEach(([x1, z1, x2, z2], idx) => {
        const sx1 = cx + (x1 - cx) * scaleFloor;
        const sz1 = cz + (z1 - cz) * scaleFloor;
        const sx2 = cx + (x2 - cx) * scaleFloor;
        const sz2 = cz + (z2 - cz) * scaleFloor;
        const dx = sx2 - sx1, dz = sz2 - sz1, length = Math.sqrt(dx * dx + dz * dz);
        if (length < 0.15) return;
        const midX = (sx1 + sx2) / 2, midZ = (sz1 + sz2) / 2, angle = -Math.atan2(dz, dx);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 3.2, 0.22), wallMat);
        wall.position.set(midX, yBase + 1.6, midZ);
        wall.rotation.y = angle;
        wall.castShadow = true;
        wall.receiveShadow = true;
        scene.add(wall);

        if (!isSkeletonMode && length >= 4.0) {
          if (idx % 2 === 0) {
            const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, 0.28), frameMat); winFrame.position.set(midX, yBase + 1.7, midZ); winFrame.rotation.y = angle;
            const winGlass = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.2, 0.3), glassMat); winGlass.position.set(midX, yBase + 1.7, midZ); winGlass.rotation.y = angle;
            scene.add(winFrame, winGlass);
          } else {
            const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.28), doorMat); door.position.set(midX, yBase + 1.1, midZ); door.rotation.y = angle;
            scene.add(door);
          }
        }
      });
    }

    const floorOffsetY = activeFloor * 3.4;
    if (!isSkeletonMode && showFurniture) {
      const warmLight = new THREE.PointLight(0xffedd5, nightMode ? 2.8 : 1.1, 30);
      warmLight.position.set(cx, floorOffsetY + 2.8, cz);
      scene.add(warmLight);

      const velvetMat = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.75 });
      const beigeMat = new THREE.MeshStandardMaterial({ color: '#e7e5e4', roughness: 0.7 });
      const goldMat = new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.85, roughness: 0.2 });
      const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.35 });
      const rugMat = new THREE.MeshStandardMaterial({ map: createPBRTexture('rug'), roughness: 0.9 });

      const mx = cx - slabW * 0.2, mz = cz - slabD * 0.24;
      const rug = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.03, 2.8), rugMat); rug.position.set(mx, floorOffsetY + 0.26, mz + 0.9);
      const sofaMain = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.42, 0.9), velvetMat); sofaMain.position.set(mx, floorOffsetY + 0.46, mz);
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.55, 0.22), velvetMat); sofaBack.position.set(mx, floorOffsetY + 0.85, mz - 0.34);
      const sofaWing = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.42, 2.2), velvetMat); sofaWing.position.set(mx - 1.45, floorOffsetY + 0.46, mz + 1.05);
      const cTable = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 0.8), beigeMat); cTable.position.set(mx + 0.1, floorOffsetY + 0.46, mz + 1.1);
      const tvUnit = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.48, 0.42), woodMat); tvUnit.position.set(mx, floorOffsetY + 0.48, mz + 2.45);
      const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.92, 0.06), new THREE.MeshStandardMaterial({ color: '#090d16', roughness: 0.1 })); tvScreen.position.set(mx, floorOffsetY + 1.22, mz + 2.45);
      const chandelier = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.32, 0.28, 16), goldMat); chandelier.position.set(mx, floorOffsetY + 2.95, mz + 0.9);
      scene.add(rug, sofaMain, sofaBack, sofaWing, cTable, tvUnit, tvScreen, chandelier);

      const kx = cx + slabW * 0.24, kz = cz - slabD * 0.24;
      const kBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.88, 0.68), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.35 })); kBase.position.set(kx, floorOffsetY + 0.68, kz);
      const kMarble = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.06, 0.72), beigeMat); kMarble.position.set(kx, floorOffsetY + 1.14, kz);
      const kUpper = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.65, 0.4), woodMat); kUpper.position.set(kx, floorOffsetY + 2.25, kz - 0.12);
      scene.add(kBase, kMarble, kUpper);

      const dx = cx - slabW * 0.2, dz = cz + slabD * 0.24;
      const dTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.1), woodMat); dTop.position.set(dx, floorOffsetY + 0.92, dz);
      const dPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.65, 0.45), goldMat); dPedestal.position.set(dx, floorOffsetY + 0.58, dz);
      scene.add(dTop, dPedestal);
      [[-0.7, -0.75], [0, -0.75], [0.7, -0.75], [-0.7, 0.75], [0, 0.75], [0.7, 0.75]].forEach(([ox, oz]) => {
        const chSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.42), beigeMat); chSeat.position.set(dx + ox, floorOffsetY + 0.46, dz + oz);
        const chBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.08), velvetMat); chBack.position.set(dx + ox, floorOffsetY + 0.85, dz + oz + (oz < 0 ? -0.17 : 0.17));
        scene.add(chSeat, chBack);
      });

      const bx = cx + slabW * 0.22, bz = cz + slabD * 0.22;
      const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.36, 2.2), woodMat); bedBase.position.set(bx, floorOffsetY + 0.42, bz);
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.26, 2.05), beigeMat); mattress.position.set(bx, floorOffsetY + 0.7, bz);
      const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 0.16), velvetMat); headboard.position.set(bx, floorOffsetY + 0.9, bz - 1.05);
      const duvet = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.28, 1.25), goldMat); duvet.position.set(bx, floorOffsetY + 0.71, bz + 0.35);
      const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.38), beigeMat); p1.position.set(bx - 0.48, floorOffsetY + 0.88, bz - 0.72);
      const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.38), beigeMat); p2.position.set(bx + 0.48, floorOffsetY + 0.88, bz - 0.72);
      const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.58, 2.15, 1.9), woodMat); wardrobe.position.set(bx + 1.5, floorOffsetY + 1.32, bz);
      scene.add(bedBase, mattress, headboard, duvet, p1, p2, wardrobe);
    }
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
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', handleResize);
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, [wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, walkMode, nightMode, showFurniture]);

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
      cameraRef.current.position.set(19, 18 + activeFloor * 3.4, 25);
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