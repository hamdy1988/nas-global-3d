import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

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
    scene.background = new THREE.Color(isSkeletonMode ? '#e2e8f0' : '#dbeafe');
    scene.fog = new THREE.FogExp2(isSkeletonMode ? '#e2e8f0' : '#dbeafe', 0.006);

    const camera = new THREE.PerspectiveCamera(58, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(16, 18, 22);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(25, 45, 25);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.9 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const fenceMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : '#f8fafc', roughness: 0.6 });
    const gateMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.6, roughness: 0.3 });
    [[0, -14.5, 26, 2.6, 0.3], [0, 14.5, 26, 2.6, 0.3], [-13, 0, 0.3, 29, 2.6], [13, 0, 0.3, 29, 2.6]].forEach(([x, z, w, d, h]) => {
      const fMesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat);
      fMesh.position.set(x, h / 2, z); fMesh.castShadow = true; fMesh.receiveShadow = true;
      scene.add(fMesh);
    });
    const mainGate = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.5, 0.4), gateMat);
    mainGate.position.set(5, 1.25, 14.55);
    scene.add(mainGate);

    const trunkMat = new THREE.MeshStandardMaterial({ color: '#78350f' });
    const leavesMat = new THREE.MeshStandardMaterial({ color: '#15803d' });
    [[-10.5, 12], [10.5, 12], [-10.5, -12], [10.5, -12]].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.6), trunkMat); trunk.position.set(tx, 0.8, tz);
      const crown = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 12), leavesMat); crown.position.set(tx, 2.2, tz);
      scene.add(trunk, crown);
    });
    const floorColors = { marble: '#f8fafc', porcelain: '#94a3b8', parquet: '#b45309' };
    const innerFloorMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#94a3b8' : (floorColors[floorType] || '#f8fafc'), roughness: floorType === 'marble' ? 0.15 : 0.6 });
    const wallMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : wallColor, roughness: isSkeletonMode ? 0.95 : 0.4, transparent: !isSkeletonMode && !walkMode, opacity: (!isSkeletonMode && !walkMode) ? 0.75 : 1.0 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#38bdf8', transparent: true, opacity: 0.45, roughness: 0.1 });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 });
    const doorMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.5 });

    const floorOffsetY = activeFloor * 3.4;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.25, 21.5), innerFloorMat);
    slab.position.set(0, floorOffsetY + 0.12, 0); slab.receiveShadow = true;
    scene.add(slab);

    if (!isSkeletonMode) {
      const sofaMat = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.8 });
      const tableMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.4 });
      const bedMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.7 });
      const rugMat = new THREE.MeshStandardMaterial({ color: '#d97706', roughness: 0.9 });

      const rug = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.04, 3.2), rugMat); rug.position.set(-3, floorOffsetY + 0.26, -6);
      const sofa1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.55, 0.95), sofaMat); sofa1.position.set(-3, floorOffsetY + 0.5, -8.5);
      const sofa1Back = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.65, 0.25), sofaMat); sofa1Back.position.set(-3, floorOffsetY + 0.95, -8.85);
      const tvUnit = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.6, 0.45), frameMat); tvUnit.position.set(-3, floorOffsetY + 0.5, -3.2);
      const tvScreen = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.1, 0.08), gateMat); tvScreen.position.set(-3, floorOffsetY + 1.4, -3.2);
      const pillow1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.45), sofaMat); pillow1.position.set(5.0, floorOffsetY + 0.95, 5.1);
      const pillow2 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.45), sofaMat); pillow2.position.set(6.0, floorOffsetY + 0.95, 5.1);
      const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.2, 0.6), tableMat); wardrobe.position.set(7.2, floorOffsetY + 1.3, 6);
      scene.add(sofa1Back, tvUnit, tvScreen, pillow1, pillow2, wardrobe);
      const sofa2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 2.8), sofaMat); sofa2.position.set(-6.5, floorOffsetY + 0.65, -6);
      const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 0.9), tableMat); coffeeTable.position.set(-3, floorOffsetY + 0.45, -6);
      const diningTable = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.78, 1.2), tableMat); diningTable.position.set(-4, floorOffsetY + 0.6, 7);
      const bed = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.65, 2.4), bedMat); bed.position.set(5.5, floorOffsetY + 0.55, 6);
      const kitchenCounter = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.9, 0.75), frameMat); kitchenCounter.position.set(5, floorOffsetY + 0.68, -6);
      scene.add(rug, sofa1, sofa2, coffeeTable, diningTable, bed, kitchenCounter);
    }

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
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.18), new THREE.MeshBasicMaterial({ color: '#ef4444' }));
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
  }, [wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor]);

  const jumpToRoom = (rx, rz, tx, tz) => {
    setWalkMode(true);
    if (cameraRef.current && controlsRef.current) {
      const y = activeFloor * 3.4 + 1.65;
      cameraRef.current.position.set(rx, y, rz);
      controlsRef.current.target.set(tx, y, tz);
    }
  };
  const enterWalkthrough = () => { setWalkMode(true); if (cameraRef.current && controlsRef.current) { const y = activeFloor * 3.4 + 1.7; cameraRef.current.position.set(0, y, 7); controlsRef.current.target.set(0, y, -3); } };
  const resetOrbit = () => { setWalkMode(false); if (cameraRef.current && controlsRef.current) { cameraRef.current.position.set(16, 18 + activeFloor * 3.4, 22); controlsRef.current.target.set(0, activeFloor * 3.4, 0); } };

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-xl bg-slate-900">
      <div ref={mountRef} className={`w-full h-full ${measureMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`} />
      <div className="absolute top-4 right-4 left-4 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
        <div className="flex gap-2 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={resetOrbit} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!walkMode ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>منظور جوي 3D</button>
          <button onClick={() => jumpToRoom(-3, -4, -3, -8.5)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700">دخول المجلس</button><button onClick={() => jumpToRoom(-2, 4, -4, 7)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-800 text-white hover:bg-blue-900">الصالة</button><button onClick={() => jumpToRoom(3, 4, 5.5, 6)} className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-amber-600 text-white hover:bg-amber-700">غرفة النوم</button>
          <button onClick={() => { setMeasureMode(!measureMode); setMeasuredDist(null); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${measureMode ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'}`}>📏 {measureMode ? 'إيقاف القياس' : 'أداة القياس بالليزر'}</button>
        </div>
        <div className="flex gap-2 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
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
