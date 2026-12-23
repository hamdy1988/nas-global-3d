import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function createPBRTexture(type) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (type === 'marble') {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'; ctx.lineWidth = 2;
    for (let i = 0; i < 18; i++) {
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
  } else if (type === 'fabric') {
    ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let x = 0; x < 512; x += 4) ctx.fillRect(x, 0, 1, 512);
    for (let y = 0; y < 512; y += 4) ctx.fillRect(0, y, 512, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export default function Viewer3D({ wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, onToggleMode }) {
  const mountRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const [walkMode, setWalkMode] = useState(false);
  const [measureMode, setMeasureMode] = useState(false);
  const [measuredDist, setMeasuredDist] = useState(null);
  const measureModeRef = useRef(false);
  measureModeRef.current = measureMode;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isSkeletonMode ? '#e2e8f0' : '#bae6fd');
    scene.fog = new THREE.FogExp2(isSkeletonMode ? '#e2e8f0' : '#bae6fd', 0.005);

    const camera = new THREE.PerspectiveCamera(56, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(16, 17, 21);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.85));
    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.15);
    sunLight.position.set(25, 45, 25);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    scene.add(sunLight);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.9 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    scene.add(ground);

    const fenceMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : '#f8fafc', roughness: 0.5 });
    const gateMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.7, roughness: 0.25 });
    [[0, -14.5, 26, 2.6, 0.3], [0, 14.5, 26, 2.6, 0.3], [-13, 0, 0.3, 29, 2.6], [13, 0, 0.3, 29, 2.6]].forEach(([x, z, w, d, h]) => {
      const fMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat);
      fMesh.position.set(x, h / 2, z); fMesh.castShadow = true; fMesh.receiveShadow = true;
      scene.add(fMesh);
    });
    const mainGate = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 0.4), gateMat);
    mainGate.position.set(5, 1.25, 14.55);
    scene.add(mainGate);

    const floorOffsetY = activeFloor * 3.4;
    const floorTex = floorType === 'parquet' ? createPBRTexture('parquet') : createPBRTexture('marble');
    const innerFloorMat = new THREE.MeshStandardMaterial({
      map: isSkeletonMode ? null : floorTex,
      color: isSkeletonMode ? '#94a3b8' : (floorType === 'porcelain' ? '#94a3b8' : '#ffffff'),
      roughness: floorType === 'marble' ? 0.12 : 0.55,
      metalness: floorType === 'marble' ? 0.1 : 0.0
    });

    const slab = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.25, 21.5), innerFloorMat);
    slab.position.set(0, floorOffsetY + 0.12, 0); slab.receiveShadow = true;
    scene.add(slab);

    if (!isSkeletonMode) {
      const roomLight = new THREE.PointLight(0xffedd5, 0.9, 18);
      roomLight.position.set(0, floorOffsetY + 2.8, 0);
      scene.add(roomLight);

      const fabricTex = createPBRTexture('fabric');
      const sofaMat = new THREE.MeshStandardMaterial({ map: fabricTex, roughness: 0.85 });
      const cushionMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.7 });
      const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.35 });
      const goldMat = new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.8, roughness: 0.2 });
      const glassTopMat = new THREE.MeshPhysicalMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.6, roughness: 0.05 });

      const rug = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.03, 3.6), new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.95 }));
      rug.position.set(bCX - bW * 0.18, floorOffsetY + 0.26, -6);

      const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.42, 0.95), sofaMat); sofaBase.position.set(bCX - bW * 0.18, floorOffsetY + 0.48, -8.5);
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.62, 0.22), sofaMat); sofaBack.position.set(bCX - bW * 0.18, floorOffsetY + 0.9, -8.88);
      const sideSofa = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.42, 2.8), sofaMat); sideSofa.position.set(bCX - bW * 0.35, floorOffsetY + 0.48, -6);
      const sideBack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 2.8), sofaMat); sideBack.position.set(bCX - bW * 0.37, floorOffsetY + 0.9, -6);
      scene.add(rug, sofaBase, sofaBack, sideSofa, sideBack);

      [-4.2, -3, -1.8].forEach((cx) => {
        const cush = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.18), cushionMat);
        cush.position.set(cx, floorOffsetY + 0.85, -8.65); cush.rotation.x = -0.2;
        scene.add(cush);
      });

      const cTableTop = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.06, 0.95), glassTopMat); cTableTop.position.set(bCX - bW * 0.18, floorOffsetY + 0.55, -6);
      const cTableLeg = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.28, 0.7), goldMat); cTableLeg.position.set(bCX - bW * 0.18, floorOffsetY + 0.38, -6);
      const tvStand = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.52, 0.45), woodMat); tvStand.position.set(bCX - bW * 0.18, floorOffsetY + 0.5, -3.2);
      const tvPanel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.15, 0.06), new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.1 }));
      tvPanel.position.set(bCX - bW * 0.18, floorOffsetY + 1.4, -3.2);
      scene.add(cTableTop, cTableLeg, tvStand, tvPanel);

      const dTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.25), woodMat); dTop.position.set(bCX - bW * 0.2, floorOffsetY + 0.98, 7);
      const dPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.72, 0.5), goldMat); dPedestal.position.set(bCX - bW * 0.2, floorOffsetY + 0.6, 7);
      scene.add(dTop, dPedestal);
      [[-4.8, 6.1], [-4, 6.1], [-3.2, 6.1], [-4.8, 7.9], [-4, 7.9], [-3.2, 7.9]].forEach(([kx, kz]) => {
        const chair = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45), sofaMat); chair.position.set(kx, floorOffsetY + 0.48, kz);
        const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.48, 0.08), woodMat); cBack.position.set(kx, floorOffsetY + 0.85, kz + (kz < 7 ? -0.18 : 0.18));
        scene.add(chair, cBack);
      });

      const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.38, 2.5), woodMat); bedFrame.position.set(bCX + bW * 0.28, floorOffsetY + 0.42, 6);
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 2.3), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.8 }));
      mattress.position.set(bCX + bW * 0.28, floorOffsetY + 0.72, 6);
      const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 0.18), sofaMat); headboard.position.set(bCX + bW * 0.28, floorOffsetY + 0.9, 4.8);
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.3, 1.35), cushionMat); blanket.position.set(bCX + bW * 0.28, floorOffsetY + 0.73, 6.45);
      const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.3, 2.4), woodMat); wardrobe.position.set(bCX + bW * 0.38, floorOffsetY + 1.4, 6);
      scene.add(bedFrame, mattress, headboard, blanket, wardrobe);
    }

    const wallMat = new THREE.MeshStandardMaterial({
      color: isSkeletonMode ? '#64748b' : wallColor,
      roughness: isSkeletonMode ? 0.95 : 0.45,
      transparent: !isSkeletonMode && !walkMode,
      opacity: (!isSkeletonMode && !walkMode) ? 0.78 : 1.0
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
  }, [wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, walkMode]);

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

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-xl bg-slate-900">
      <div ref={mountRef} className={`w-full h-full ${measureMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`} />
      <div className="absolute top-4 right-4 left-4 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
        <div className="flex flex-wrap gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={resetOrbit} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!walkMode ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>منظور جوي 3D</button>
          <button onClick={() => jumpToRoom(-3, -4.2, -3, -8.8)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700">دخول المجلس</button>
          <button onClick={() => jumpToRoom(-1.5, 4.5, -4, 7)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-800 text-white hover:bg-blue-900">صالة الطعام</button>
          <button onClick={() => jumpToRoom(3.2, 4.5, 5.5, 6)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-600 text-white hover:bg-amber-700">غرفة النوم</button>
          <button onClick={() => { setMeasureMode(!measureMode); setMeasuredDist(null); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${measureMode ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'}`}>📏 {measureMode ? 'إيقاف القياس' : 'القياس بالليزر'}</button>
        </div>
        <div className="flex gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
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
