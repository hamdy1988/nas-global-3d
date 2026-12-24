import DxfParser from 'dxf-parser';

import React, { useEffect, useRef, useState } from 'react';  
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function createArchTexture(type) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');

  if (type === 'stone') {
    ctx.fillStyle = '#d6c7b2'; ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      ctx.fillStyle = y % 128 === 0 ? '#cbb9a1' : '#dfd2c0';
      ctx.fillRect(0, y + 2, 512, 60);
      ctx.strokeStyle = 'rgba(120, 100, 80, 0.25)';
      ctx.strokeRect(0, y, 512, 64);
    }
    for (let i = 0; i < 3000; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(90,75,60,0.12)' : 'rgba(255,255,255,0.15)';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 6, 2);
    }
  } else if (type === 'mashrabiya') {
    ctx.fillStyle = '#c8b9a6'; ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#1e293b';
    for (let y = 12; y < 512; y += 24) {
      for (let x = 12; x < 512; x += 24) {
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (type === 'wood') {
    ctx.fillStyle = '#854d27'; ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 28) {
      ctx.fillStyle = y % 56 === 0 ? '#783f1d' : '#965a32';
      ctx.fillRect(0, y, 512, 25);
    }
  } else if (type === 'marble') {
    ctx.fillStyle = '#fafaf9'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 25; i++) {
      ctx.beginPath(); ctx.moveTo(Math.random() * 512, 0);
      ctx.bezierCurveTo(Math.random() * 512, 170, Math.random() * 512, 340, Math.random() * 512, 512);
      ctx.stroke();
    }
  } else if (type === 'paver') {
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
    for (let y = 0; y < 512; y += 32) {
      for (let x = 0; x < 512; x += 64) {
        ctx.strokeRect(x + (y % 64 === 0 ? 0 : 32), y, 64, 32);
      }
    }
  } else if (type === 'asphalt') {
    ctx.fillStyle = '#334155'; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 6000; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#1e293b' : '#475569';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(type === 'mashrabiya' ? 3 : 4, type === 'mashrabiya' ? 3 : 4);
  return tex;
}

function buildLuxuryCar(color = '#111827', isCoupe = true) {
  const car = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color, metalness: 0.85, roughness: 0.14, clearcoat: 1.0, clearcoatRoughness: 0.06 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#090d16', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.88 });
  const tireM = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85 });
  const rimM = new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.95, roughness: 0.15 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.2 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.52, 4.45), paint);
  body.position.y = 0.54; body.castShadow = true;
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.14, 1.35), paint);
  hood.position.set(0, 0.8, 1.35); hood.rotation.x = 0.06;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.46, isCoupe ? 2.1 : 2.5), paint);
  cabin.position.set(0, 0.98, -0.2); cabin.castShadow = true;
  const win = new THREE.Mesh(new THREE.BoxGeometry(1.61, 0.38, isCoupe ? 2.16 : 2.56), glass);
  win.position.copy(cabin.position);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.22, 0.06), chrome);
  grille.position.set(0, 0.48, 2.23);
  car.add(body, hood, cabin, win, grille);

  [[-0.88, 0.35, 1.38], [0.88, 0.35, 1.38], [-0.88, 0.35, -1.38], [0.88, 0.35, -1.38]].forEach(([x, y, z]) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.24, 24), tireM);
    t.rotation.z = Math.PI / 2; t.position.set(x, y, z); t.castShadow = true;
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.25, 16), rimM);
    r.rotation.z = Math.PI / 2; r.position.set(x, y, z);
    car.add(t, r);
  });

  [-0.64, 0.64].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.06), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 2.0 }));
    hl.position.set(lx, 0.6, 2.24);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.1, 0.06), new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#ef4444', emissiveIntensity: 1.6 }));
    tl.position.set(lx, 0.64, -2.24);
    car.add(hl, tl);
  });
  return car;
}

function buildLushTree(scale = 1) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * scale, 0.2 * scale, 1.8 * scale, 8), new THREE.MeshStandardMaterial({ color: '#5c4033', roughness: 0.9 }));
  trunk.position.y = 0.9 * scale; trunk.castShadow = true;
  tree.add(trunk);
  const leafColors = ['#2d4c2b', '#3a5f37', '#233d21'];
  [[0, 2.3, 0, 1.15], [-0.55, 1.9, 0.4, 0.85], [0.55, 2.0, -0.35, 0.9], [0, 2.8, 0.2, 0.8]].forEach(([x, y, z, r], i) => {
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(r * scale, 1), new THREE.MeshStandardMaterial({ color: leafColors[i % 3], roughness: 0.85 }));
    crown.position.set(x * scale, y * scale, z * scale);
    crown.castShadow = true; crown.receiveShadow = true;
    tree.add(crown);
  });
  return tree;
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
  const [facadeView, setFacadeView] = useState(true);

  const measureModeRef = useRef(false);
  measureModeRef.current = measureMode;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const bgCol = isSkeletonMode ? '#e2e8f0' : (nightMode ? '#090d16' : '#dbeafe');
    scene.background = new THREE.Color(bgCol);
    scene.fog = new THREE.FogExp2(bgCol, 0.0025);

    const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(14, 7.5, 25);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = nightMode ? 1.25 : 1.08;
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = nightMode ? 0.2 : 0.35;
    

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 4.2, 0);
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controlsRef.current = controls;

       scene.add(new THREE.HemisphereLight(nightMode ? 0x38bdf8 : 0xfffbeb, 0x44403c, nightMode ? 0.3 : 0.45));
    const sun = new THREE.DirectionalLight(nightMode ? 0x93c5fd : 0xffedd5, nightMode ? 0.3 : 1.15);
    sun.position.set(22, 36, 28);


    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -35; sun.shadow.camera.right = 35;
    sun.shadow.camera.top = 35; sun.shadow.camera.bottom = -35;
    scene.add(sun);

    const street = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), new THREE.MeshStandardMaterial({ map: createArchTexture('asphalt'), roughness: 0.85 }));
    street.rotation.x = -Math.PI / 2; street.receiveShadow = true;
    scene.add(street);

    const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(36, 0.16, 36), new THREE.MeshStandardMaterial({ map: createArchTexture('paver'), roughness: 0.7 }));
    sidewalk.position.set(0, 0.08, -2); sidewalk.receiveShadow = true;
    scene.add(sidewalk);

    const plasterMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#94a3b8' : '#e5ded5', roughness: 0.65 });
    const stoneMat = new THREE.MeshStandardMaterial({ map: isSkeletonMode ? null : createArchTexture('stone'), color: isSkeletonMode ? '#64748b' : '#ffffff', roughness: 0.75 });
    const mashMat = new THREE.MeshStandardMaterial({ map: isSkeletonMode ? null : createArchTexture('mashrabiya'), color: isSkeletonMode ? '#475569' : '#ffffff', roughness: 0.6 });
    const woodMat = new THREE.MeshStandardMaterial({ map: isSkeletonMode ? null : createArchTexture('wood'), color: isSkeletonMode ? '#475569' : '#ffffff', roughness: 0.45 });
    const darkFrame = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.3 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#0f172a', metalness: 0.3, roughness: 0.05, transparent: true, opacity: 0.75 });

    // الكراج المفتوح بسيارتين بالداخل وسيارة بالخارج
    const garageBox = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.4, 6.5), plasterMat);
    garageBox.position.set(-1.5, 1.85, 6.5); garageBox.castShadow = true; garageBox.receiveShadow = true;
    const garageVoid = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.7, 6.2), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.9 }));
    garageVoid.position.set(-1.5, 1.5, 6.7);
    const garageWoodHeader = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.75, 0.35), woodMat);
    garageWoodHeader.position.set(-1.5, 2.95, 9.76);
    scene.add(garageBox, garageVoid, garageWoodHeader);

    if (!isSkeletonMode) {
      const carIn1 = buildLuxuryCar('#111827', true); carIn1.position.set(-3.0, 0.16, 7.6);
      const carIn2 = buildLuxuryCar('#e2e8f0', false); carIn2.position.set(0.0, 0.16, 7.6);
      const carStreet = buildLuxuryCar('#1e293b', true); carStreet.position.set(7.2, 0.02, 13.5); carStreet.rotation.y = Math.PI / 2;
      scene.add(carIn1, carIn2, carStreet);

      const garageLight = new THREE.PointLight(0xffedd5, 1.8, 12);
      garageLight.position.set(-1.5, 2.7, 7.8);
      scene.add(garageLight);
    }

    // السور الأمامي المودرن بالكتل الحجرية والأشجار
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(7.5, 3.1, 0.45), plasterMat); leftWall.position.set(-9.2, 1.7, 8.8); leftWall.castShadow = true;
    const rightStoneWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 0.55), stoneMat); rightStoneWall.position.set(6.2, 1.75, 8.8); rightStoneWall.castShadow = true;
    const rightEntry = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.1, 0.45), plasterMat); rightEntry.position.set(11.2, 1.7, 8.4);
    scene.add(leftWall, rightStoneWall, rightEntry);

    if (!isSkeletonMode) {
      [[-11.8, 9.6], [-10.0, 9.6], [-8.2, 9.6], [-6.4, 9.6]].forEach(([sx, sz]) => {
        const shrub = buildLushTree(0.55); shrub.position.set(sx, 0.16, sz); scene.add(shrub);
      });
      const tLeft = buildLushTree(1.8); tLeft.position.set(-13.5, 0.16, 4.5);
      const tRight = buildLushTree(1.6); tRight.position.set(13.8, 0.16, 3.0);
      scene.add(tLeft, tRight);
    }
    if (facadeView) {
      // الدور الأرضي خلف الكراج
      const groundBody = new THREE.Mesh(new THREE.BoxGeometry(19, 3.8, 13), plasterMat);
      groundBody.position.set(0, 2.0, -1.5); groundBody.castShadow = true; groundBody.receiveShadow = true;
      scene.add(groundBody);

      // كتلة الدور الأول البارزة (لياسة بيج + مشربية يمين + حجر ترافرتين يسار)
      const firstBody = new THREE.Mesh(new THREE.BoxGeometry(19.6, 4.1, 14.2), plasterMat);
      firstBody.position.set(0.2, 5.9, -0.6); firstBody.castShadow = true; firstBody.receiveShadow = true;
      const rightMash = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.2, 0.35), mashMat);
      rightMash.position.set(5.6, 5.9, 6.55); rightMash.castShadow = true;
      const rightStoneSide = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.3, 2.2), stoneMat);
      rightStoneSide.position.set(8.0, 5.9, 5.7);
      const leftStoneCantilever = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.2, 3.4), stoneMat);
      leftStoneCantilever.position.set(-7.4, 4.8, 5.4); leftStoneCantilever.castShadow = true;
      const leftMash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.35), mashMat);
      leftMash.position.set(-7.6, 7.6, 4.6);
      const leftWinFrame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.3), darkFrame);
      leftWinFrame.position.set(-5.3, 7.6, 4.65);
      const leftWinGlass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.32), glassMat);
      leftWinGlass.position.set(-5.3, 7.6, 4.65);
      scene.add(firstBody, rightMash, rightStoneSide, leftStoneCantilever, leftMash, leftWinFrame, leftWinGlass);

      // كتلة الملحق العلوي (السطح)
      const roofSuite = new THREE.Mesh(new THREE.BoxGeometry(13.5, 3.2, 10.5), plasterMat);
      roofSuite.position.set(1.8, 9.5, -1.8); roofSuite.castShadow = true; roofSuite.receiveShadow = true;
      scene.add(roofSuite);
    } else {
      // وضع المسقط الداخلي 3D لعرض الغرف والأثاث والمخطط المرفوع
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
      const floorTex = floorType === 'parquet' ? createArchTexture('wood') : createArchTexture('marble');
      const innerFloorMat = new THREE.MeshStandardMaterial({ map: isSkeletonMode ? null : floorTex, color: isSkeletonMode ? '#94a3b8' : '#ffffff', roughness: 0.16 });
      const wallMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : wallColor, roughness: 0.42, transparent: !isSkeletonMode && !walkMode, opacity: (!isSkeletonMode && !walkMode) ? 0.85 : 1.0 });

      for (let fl = 0; fl <= activeFloor; fl++) {
        const yBase = fl * 3.4 + 0.16, scaleFloor = fl === 2 ? 0.65 : 1.0;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(slabW * scaleFloor, 0.25, slabD * scaleFloor), innerFloorMat);
        slab.position.set(cx, yBase + 0.12, cz); slab.receiveShadow = true; scene.add(slab);
        wallSegments.forEach(([x1, z1, x2, z2]) => {
          const sx1 = cx + (x1 - cx) * scaleFloor, sz1 = cz + (z1 - cz) * scaleFloor;
          const sx2 = cx + (x2 - cx) * scaleFloor, sz2 = cz + (z2 - cz) * scaleFloor;
          const dx = sx2 - sx1, dz = sz2 - sz1, length = Math.sqrt(dx * dx + dz * dz);
          if (length < 0.15) return;
          const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 3.2, 0.22), wallMat);
          wall.position.set((sx1 + sx2) / 2, yBase + 1.6, (sz1 + sz2) / 2);
          wall.rotation.y = -Math.atan2(dz, dx); wall.castShadow = true; scene.add(wall);
        });
      }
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
  }, [wallSegments, finishLevel, floorType, wallColor, isSkeletonMode, activeFloor, walkMode, nightMode, facadeView]);

  const setView = (isFacade) => {
    setFacadeView(isFacade);
    setWalkMode(false);
    if (cameraRef.current && controlsRef.current) {
      if (isFacade) {
        cameraRef.current.position.set(14, 7.5, 25);
        controlsRef.current.target.set(0, 4.2, 0);
      } else {
        cameraRef.current.position.set(16, 18 + activeFloor * 3.4, 22);
        controlsRef.current.target.set(0, activeFloor * 3.4, 0);
      }
    }
  };

  const takeSnapshot = () => {
    if (!rendererRef.current) return;
    const link = document.createElement('a'); link.download = 'NAS_GLOBAL_Villa_Render.png';
    link.href = rendererRef.current.domElement.toDataURL('image/png'); link.click();
  };

  return (
    <div className={isFull ? "fixed inset-0 z-[100] w-screen h-screen bg-slate-900" : "relative w-full h-[640px] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-xl bg-slate-900"}>
      <div ref={mountRef} className={`w-full h-full ${measureMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`} />
      <div className="absolute top-4 right-4 left-4 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
        <div className="flex flex-wrap gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={() => setView(true)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${facadeView ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>🏛️ الواجهة الخارجية Render</button>
          <button onClick={() => setView(false)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!facadeView ? 'bg-emerald-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>📐 المسقط الداخلي 3D</button>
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
        استخدم الماوس للتدوير 360° • وأسهم لوحة المفاتيح (WASD) للتجول
      </div>
    </div>
  );
}
