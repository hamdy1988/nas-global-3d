import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export default function Viewer3D({ wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, onToggleMode }) {
  const mountRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const [walkMode, setWalkMode] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isSkeletonMode ? '#e2e8f0' : '#eff6ff');
    scene.fog = new THREE.FogExp2(isSkeletonMode ? '#e2e8f0' : '#eff6ff', 0.008);

    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(18, 22, 24);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(25, 40, 20);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    scene.add(new THREE.GridHelper(80, 40, 0x94a3b8, 0xe2e8f0));

    const floorColors = { marble: '#f8fafc', porcelain: '#94a3b8', parquet: '#b45309' };
    const innerFloorMat = new THREE.MeshStandardMaterial({
      color: isSkeletonMode ? '#94a3b8' : (floorColors[floorType] || '#f8fafc'),
      roughness: floorType === 'marble' ? 0.15 : 0.6,
      metalness: floorType === 'marble' ? 0.1 : 0.0
    });

    const wallMat = new THREE.MeshStandardMaterial({
      color: isSkeletonMode ? '#64748b' : wallColor,
      roughness: isSkeletonMode ? 0.95 : 0.4
    });

    const floorOffsetY = activeFloor * 3.4;

    const slab = new THREE.Mesh(new THREE.BoxGeometry(18, 0.25, 22), innerFloorMat);
    slab.position.set(0, floorOffsetY + 0.12, 0);
    slab.receiveShadow = true;
    scene.add(slab);

    wallSegments.forEach(([x1, z1, x2, z2]) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const length = Math.sqrt(dx * dx + dz * dz);
      if (length < 0.1) return;

      const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 3.2, 0.22), wallMat);
      wall.position.set((x1 + x2) / 2, floorOffsetY + 1.6, (z1 + z2) / 2);
      wall.rotation.y = -Math.atan2(dz, dx);
      wall.castShadow = true;
      wall.receiveShadow = true;
      scene.add(wall);
    });

    const keys = {};
    const onKeyDown = (e) => { keys[e.code] = true; };
    const onKeyUp = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let animId;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const speed = 0.22;
      const forward = new THREE.Vector3();
      camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();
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
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor]);

  const enterWalkthrough = () => {
    setWalkMode(true);
    if (cameraRef.current && controlsRef.current) {
      const y = activeFloor * 3.4 + 1.7;
      cameraRef.current.position.set(0, y, 6);
      controlsRef.current.target.set(0, y, -2);
    }
  };

  const resetOrbit = () => {
    setWalkMode(false);
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(18, 22 + activeFloor * 3.4, 24);
      controlsRef.current.target.set(0, activeFloor * 3.4, 0);
    }
  };

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-xl bg-slate-900">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="absolute top-4 right-4 left-4 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
        <div className="flex gap-2 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={resetOrbit} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!walkMode ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>
            منظور جوي 3D
          </button>
          <button onClick={enterWalkthrough} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${walkMode ? 'bg-emerald-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>
            تجول داخل الغرف (Walkthrough)
          </button>
        </div>
        <div className="flex gap-2 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={() => onToggleMode(true)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${isSkeletonMode ? 'bg-slate-800 text-white' : 'text-slate-600'}`}>
            مرحلة العظم (بلك)
          </button>
          <button onClick={() => onToggleMode(false)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!isSkeletonMode ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}>
            التشطيب النهائي
          </button>
        </div>
      </div>
      <div className="absolute bottom-3 right-4 bg-blue-950/85 text-white text-xs px-3 py-1.5 rounded-lg backdrop-blur">
        استخدم الماوس للتدوير 360° • وأسهم لوحة المفاتيح (WASD) للمشي داخل الغرف
      </div>
    </div>
  );
}
    const floorColors = { marble: '#f8fafc', porcelain: '#94a3b8', parquet: '#b45309' };
    const innerFloorMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#94a3b8' : (floorColors[floorType] || '#f8fafc'), roughness: floorType === 'marble' ? 0.15 : 0.6 });
    const wallMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : wallColor, roughness: isSkeletonMode ? 0.95 : 0.4 });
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
      const sofa1 = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.85, 0.95), sofaMat); sofa1.position.set(-3, floorOffsetY + 0.65, -8.5);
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

  const enterWalkthrough = () => { setWalkMode(true); if (cameraRef.current && controlsRef.current) { const y = activeFloor * 3.4 + 1.7; cameraRef.current.position.set(0, y, 7); controlsRef.current.target.set(0, y, -3); } };
  const resetOrbit = () => { setWalkMode(false); if (cameraRef.current && controlsRef.current) { cameraRef.current.position.set(16, 18 + activeFloor * 3.4, 22); controlsRef.current.target.set(0, activeFloor * 3.4, 0); } };

  return (
    <div className="relative w-full h-[520px] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-xl bg-slate-900">
      <div ref={mountRef} className={`w-full h-full ${measureMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`} />
      <div className="absolute top-4 right-4 left-4 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
        <div className="flex gap-2 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={resetOrbit} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!walkMode ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>منظور جوي 3D</button>
          <button onClick={enterWalkthrough} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${walkMode ? 'bg-emerald-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>تجول داخل الغرف</button>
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
