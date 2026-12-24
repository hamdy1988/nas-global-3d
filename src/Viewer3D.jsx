import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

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
  } else if (type === 'mashrabiya') {
    ctx.fillStyle = '#c8b9a6'; ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#1e293b';
    for (let y = 12; y < 512; y += 24) {
      for (let x = 12; x < 512; x += 24) {
        ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (type === 'wood' || type === 'parquet') {
    ctx.fillStyle = '#854d27'; ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#783f1d' : '#965a32';
      ctx.fillRect(0, y, 512, 29);
      ctx.strokeStyle = 'rgba(40,20,10,0.25)';
      ctx.strokeRect(0, y, 512, 32);
    }
  } else if (type === 'walnut') {
    ctx.fillStyle = '#451a03'; ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 32) {
      ctx.fillStyle = y % 64 === 0 ? '#3b1502' : '#572306';
      ctx.fillRect(0, y, 512, 29);
    }
  } else if (type === 'marble') {
    ctx.fillStyle = '#fafaf9'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148,163,184,0.38)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 28; i++) {
      ctx.beginPath(); ctx.moveTo(Math.random() * 512, 0);
      ctx.bezierCurveTo(Math.random() * 512, 170, Math.random() * 512, 340, Math.random() * 512, 512);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(203,213,225,0.45)'; ctx.lineWidth = 1.5;
    for (let g = 0; g <= 512; g += 128) {
      ctx.beginPath(); ctx.moveTo(g, 0); ctx.lineTo(g, 512); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, g); ctx.lineTo(512, g); ctx.stroke();
    }
  } else if (type === 'porcelain') {
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
    for (let y = 0; y < 512; y += 128) {
      for (let x = 0; x < 512; x += 128) {
        ctx.fillStyle = (x + y) % 256 === 0 ? '#cbd5e1' : '#d5dee8';
        ctx.fillRect(x, y, 128, 128);
        ctx.strokeRect(x, y, 128, 128);
      }
    }
  } else if (type === 'ceramic') {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) {
      for (let x = 0; x < 512; x += 64) {
        ctx.strokeStyle = '#0369a1'; ctx.lineWidth = 2.5;
        ctx.strokeRect(x + 3, y + 3, 58, 58);
        ctx.fillStyle = 'rgba(2, 132, 199, 0.15)';
        ctx.beginPath(); ctx.arc(x + 32, y + 32, 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 18, y + 18, 28, 28);
      }
    }
  } else if (type === 'terrazzo') {
    ctx.fillStyle = '#f5f5f4'; ctx.fillRect(0, 0, 512, 512);
    const chips = ['#0f172a', '#d97706', '#0284c7', '#64748b', '#9a3412'];
    for (let i = 0; i < 450; i++) {
      ctx.fillStyle = chips[i % chips.length];
      ctx.beginPath();
      ctx.arc(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 5, 0, Math.PI * 2);
      ctx.fill();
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
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#1e293b' : '#475569';
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
  } else if (type === 'rug') {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 24; ctx.strokeRect(24, 24, 464, 464);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 8; ctx.strokeRect(52, 52, 408, 408);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.repeat.set(type === 'rug' ? 1 : (type === 'mashrabiya' ? 3 : 5), type === 'rug' ? 1 : (type === 'mashrabiya' ? 3 : 5));
  return tex;
}
function buildLushTree(scale = 1) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12 * scale, 0.2 * scale, 1.8 * scale, 8),
    new THREE.MeshStandardMaterial({ color: '#5c4033', roughness: 0.9 })
  );
  trunk.position.y = 0.9 * scale;
  trunk.castShadow = true;
  tree.add(trunk);

  const leafColors = ['#2d4c2b', '#3a5f37', '#233d21'];
  [[0, 2.3, 0, 1.15], [-0.55, 1.9, 0.4, 0.85], [0.55, 2.0, -0.35, 0.9], [0, 2.8, 0.2, 0.8]].forEach(([x, y, z, r], i) => {
    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(r * scale, 1),
      new THREE.MeshStandardMaterial({ color: leafColors[i % 3], roughness: 0.85 })
    );
    crown.position.set(x * scale, y * scale, z * scale);
    crown.castShadow = true;
    crown.receiveShadow = true;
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
  const [facadeView, setFacadeView] = useState(false);
  const [localFloor, setLocalFloor] = useState(floorType || 'marble');
  const [localPaint, setLocalPaint] = useState(wallColor || '#f8fafc');
  const [doorStyle, setDoorStyle] = useState('wood');
  const measureModeRef = useRef(false);
  measureModeRef.current = measureMode;

  useEffect(() => { setLocalFloor(floorType); }, [floorType]);
  useEffect(() => { setLocalPaint(wallColor); }, [wallColor]);
  useEffect(() => { setFacadeView(false); }, [wallSegments]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const bgCol = isSkeletonMode ? '#e2e8f0' : (nightMode ? '#090d16' : '#dbeafe');
    scene.background = new THREE.Color(bgCol);
    scene.fog = new THREE.FogExp2(bgCol, 0.0025);

    const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.1, 1000);
    if (facadeView) {
      camera.position.set(14, 7.5, 25);
    } else {
      camera.position.set(17, 19 + activeFloor * 3.4, 24);
    }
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

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = nightMode ? 0.2 : 0.35;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, facadeView ? 4.2 : activeFloor * 3.4, 0);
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
    const street = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 140),
      new THREE.MeshStandardMaterial({ map: createArchTexture('asphalt'), roughness: 0.85 })
    );
    street.rotation.x = -Math.PI / 2;
    street.receiveShadow = true;
    scene.add(street);

    const sidewalk = new THREE.Mesh(
      new THREE.BoxGeometry(36, 0.16, 36),
      new THREE.MeshStandardMaterial({ map: createArchTexture('paver'), roughness: 0.7 })
    );
    sidewalk.position.set(0, 0.08, -2);
    sidewalk.receiveShadow = true;
    scene.add(sidewalk);

    const plasterMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#94a3b8' : '#e5ded5', roughness: 0.65 });
    const stoneMat = new THREE.MeshStandardMaterial({ map: isSkeletonMode ? null : createArchTexture('stone'), color: isSkeletonMode ? '#64748b' : '#ffffff', roughness: 0.75 });
    const mashMat = new THREE.MeshStandardMaterial({ map: isSkeletonMode ? null : createArchTexture('mashrabiya'), color: isSkeletonMode ? '#475569' : '#ffffff', roughness: 0.6 });
    const woodMat = new THREE.MeshStandardMaterial({ map: isSkeletonMode ? null : createArchTexture('wood'), color: isSkeletonMode ? '#475569' : '#ffffff', roughness: 0.45 });
    const darkFrame = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.3 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#0f172a', metalness: 0.3, roughness: 0.05, transparent: true, opacity: 0.75 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.85, roughness: 0.2 });

    const doorMaterials = {
      wood: woodMat,
      white: new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 }),
      black: new THREE.MeshStandardMaterial({ color: '#18181b', metalness: 0.4, roughness: 0.3 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#38bdf8', transparent: true, opacity: 0.55, roughness: 0.05 })
    };
    const activeDoorMat = doorMaterials[doorStyle] || woodMat;

    let isDisposed = false;
    const draco = new DRACOLoader();
    draco.setDecoderPath('/draco/');
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);

    if (!isSkeletonMode) {
      [[-11.8, 9.6], [-10.0, 9.6], [-8.2, 9.6], [-6.4, 9.6]].forEach(([sx, sz]) => {
        const shrub = buildLushTree(0.55);
        shrub.position.set(sx, 0.16, sz);
        scene.add(shrub);
      });
      const tLeft = buildLushTree(1.8); tLeft.position.set(-13.5, 0.16, 4.5);
      const tRight = buildLushTree(1.6); tRight.position.set(13.8, 0.16, 3.0);
      scene.add(tLeft, tRight);
    }

    if (facadeView) {
      const garageBox = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.4, 6.5), plasterMat);
      garageBox.position.set(-1.5, 1.85, 6.5); garageBox.castShadow = true; garageBox.receiveShadow = true;
      const garageVoid = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.7, 6.2), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.9 }));
      garageVoid.position.set(-1.5, 1.5, 6.7);
      const garageWoodHeader = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.75, 0.35), woodMat);
      garageWoodHeader.position.set(-1.5, 2.95, 9.76);
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(7.5, 3.1, 0.45), plasterMat); leftWall.position.set(-9.2, 1.7, 8.8);
      const rightStoneWall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 0.55), stoneMat); rightStoneWall.position.set(6.2, 1.75, 8.8);
      const rightEntry = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.1, 0.45), plasterMat); rightEntry.position.set(11.2, 1.7, 8.4);
      const mainDoor = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.6, 0.32), activeDoorMat); mainDoor.position.set(11.2, 1.45, 8.65);
      scene.add(garageBox, garageVoid, garageWoodHeader, leftWall, rightStoneWall, rightEntry, mainDoor);

      if (!isSkeletonMode) {
        loader.load('/models/car.glb', (gltf) => {
          if (isDisposed) return;
          const car1 = gltf.scene;
          car1.scale.set(1.15, 1.15, 1.15);
          car1.position.set(-3.0, 0.16, 7.6);
          car1.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
          const car2 = car1.clone(); car2.position.set(0.0, 0.16, 7.6);
          const carStreet = car1.clone(); carStreet.position.set(7.2, 0.02, 13.5); carStreet.rotation.y = Math.PI / 2;
          scene.add(car1, car2, carStreet);
        });
      }

      const groundBody = new THREE.Mesh(new THREE.BoxGeometry(19, 3.8, 13), plasterMat);
      groundBody.position.set(0, 2.0, -1.5); groundBody.castShadow = true;
      const firstBody = new THREE.Mesh(new THREE.BoxGeometry(19.6, 4.1, 14.2), plasterMat);
      firstBody.position.set(0.2, 5.9, -0.6); firstBody.castShadow = true;
      const rightMash = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.2, 0.35), mashMat);
      rightMash.position.set(5.6, 5.9, 6.55);
      const leftStoneCantilever = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.2, 3.4), stoneMat);
      leftStoneCantilever.position.set(-7.4, 4.8, 5.4);
      const leftMash = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.35), mashMat);
      leftMash.position.set(-7.6, 7.6, 4.6);
      const leftWinFrame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.3), darkFrame);
      leftWinFrame.position.set(-5.3, 7.6, 4.65);
      const leftWinGlass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.2, 0.32), glassMat);
      leftWinGlass.position.set(-5.3, 7.6, 4.65);
      const roofSuite = new THREE.Mesh(new THREE.BoxGeometry(13.5, 3.2, 10.5), plasterMat);
      roofSuite.position.set(1.8, 9.5, -1.8);
      scene.add(groundBody, firstBody, rightMash, leftStoneCantilever, leftMash, leftWinFrame, leftWinGlass, roofSuite);
    } else {
      const fenceMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : '#f8fafc', roughness: 0.5 });
      [[0, -16, 32, 2.6, 0.3], [0, 16, 32, 2.6, 0.3], [-16, 0, 0.3, 32, 2.6], [16, 0, 0.3, 32, 2.6]].forEach(([x, z, w, d, h]) => {
        const fm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat);
        fm.position.set(x, h / 2 + 0.16, z);
        fm.castShadow = true;
        scene.add(fm);
      });
      const gateFrame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.65, 0.34), darkFrame);
      gateFrame.position.set(-7.5, 1.48, 16.02);
      const gateDoor = new THREE.Mesh(new THREE.BoxGeometry(5.3, 2.5, 0.36), activeDoorMat);
      gateDoor.position.set(-7.5, 1.41, 16.02);
      scene.add(gateFrame, gateDoor);

          if (!isSkeletonMode) {
        const poolB = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.24, 3.6), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.2 }));
        poolB.position.set(8.8, 0.28, 11.8);
        const poolW = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.26, 2.9), new THREE.MeshPhysicalMaterial({ color: '#0284c7', roughness: 0.05, metalness: 0.1 }));
        poolW.position.set(8.8, 0.31, 11.8);
        const lounger1 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.28, 1.75), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 }));
        lounger1.position.set(12.8, 0.3, 11.0);
        const lounger2 = lounger1.clone();
        lounger2.position.set(12.8, 0.3, 12.6);
        scene.add(poolB, poolW, lounger1, lounger2);
      }


      let minX = -8, maxX = 8, minZ = -10, maxZ = 10;
      if (wallSegments.length > 0) {
        minX = Infinity; maxX = -Infinity; minZ = Infinity; maxZ = -Infinity;
        wallSegments.forEach(([x1, z1, x2, z2]) => {
          minX = Math.min(minX, x1, x2); maxX = Math.max(maxX, x1, x2);
          minZ = Math.min(minZ, z1, z2); maxZ = Math.max(maxZ, z1, z2);
        });
      }
      const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
      const slabW = Math.max(8, (maxX - minX)), slabD = Math.max(8, (maxZ - minZ));

      const validTex = ['marble', 'porcelain', 'ceramic', 'terrazzo', 'parquet', 'walnut'].includes(localFloor) ? localFloor : 'marble';
      const floorTex = createArchTexture(validTex);
      const innerFloorMat = new THREE.MeshStandardMaterial({
        map: isSkeletonMode ? null : floorTex,
        color: isSkeletonMode ? '#94a3b8' : '#ffffff',
        roughness: validTex === 'marble' || validTex === 'porcelain' ? 0.14 : 0.45
      });
      const wallMat = new THREE.MeshStandardMaterial({
        color: isSkeletonMode ? '#64748b' : localPaint,
        roughness: 0.42,
        transparent: !isSkeletonMode && !walkMode,
        opacity: (!isSkeletonMode && !walkMode) ? 0.88 : 1.0
      });

      for (let fl = 0; fl <= activeFloor; fl++) {
        const yBase = fl * 3.4 + 0.16, scaleFloor = fl === 2 ? 0.65 : 1.0;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(slabW * scaleFloor, 0.25, slabD * scaleFloor), innerFloorMat);
        slab.position.set(cx, yBase + 0.12, cz);
        slab.receiveShadow = true;
        scene.add(slab);

        wallSegments.forEach(([x1, z1, x2, z2], idx) => {
          const sx1 = cx + (x1 - cx) * scaleFloor, sz1 = cz + (z1 - cz) * scaleFloor;
          const sx2 = cx + (x2 - cx) * scaleFloor, sz2 = cz + (z2 - cz) * scaleFloor;
          const dx = sx2 - sx1, dz = sz2 - sz1, length = Math.sqrt(dx * dx + dz * dz);
          if (length < 0.15) return;
          const midX = (sx1 + sx2) / 2, midZ = (sz1 + sz2) / 2, angle = -Math.atan2(dz, dx);
          const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 3.2, 0.22), wallMat);
          wall.position.set(midX, yBase + 1.6, midZ);
          wall.rotation.y = angle;
          wall.castShadow = true;
          scene.add(wall);

          if (!isSkeletonMode && length >= 3.0) {
            if (idx % 2 === 0) {
              const wf = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.35, 0.27), darkFrame);
              wf.position.set(midX, yBase + 1.75, midZ); wf.rotation.y = angle;
              const wg = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.15, 0.29), glassMat);
              wg.position.set(midX, yBase + 1.75, midZ); wg.rotation.y = angle;
              scene.add(wf, wg);
            } else {
              const dFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.26, 0.26), darkFrame);
              dFrame.position.set(midX, yBase + 1.13, midZ); dFrame.rotation.y = angle;
              const dLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.04, 2.18, 0.28), activeDoorMat);
              dLeaf.position.set(midX, yBase + 1.09, midZ); dLeaf.rotation.y = angle;
              const handle = new THREE.Mesh(new THREE.SphereGeometry(0.05), goldMat);
              handle.position.set(midX + Math.cos(angle) * 0.38, yBase + 1.05, midZ - Math.sin(angle) * 0.38 + 0.15);
              scene.add(dFrame, dLeaf, handle);
            }
          }
        });
      }

      if (!isSkeletonMode) {
        const sc = activeFloor === 2 ? 0.65 : 1.0;
        const fy = activeFloor * 3.4 + 0.42;
        const roomX = cx + slabW * 0.22 * sc, roomZ = cz + slabD * 0.22 * sc;

        const rug = new THREE.Mesh(
          new THREE.BoxGeometry(3.4 * sc, 0.03, 2.5 * sc),
          new THREE.MeshStandardMaterial({ map: createArchTexture('rug'), roughness: 0.9 })
        );
        rug.position.set(roomX, fy + 0.02, roomZ);
        scene.add(rug);

        loader.load('/models/car.glb', (gltf) => {
          if (isDisposed) return;
          const car = gltf.scene;
          car.scale.set(1.15, 1.15, 1.15);
          car.position.set(-7.5, 0.16, 13.5);
          car.rotation.y = Math.PI / 2;
          car.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
          scene.add(car);
        });

        loader.load('/models/sofa.glb', (gltf) => {
          if (isDisposed) return;
          const sofa = gltf.scene;
          sofa.scale.set(1.3 * sc, 1.3 * sc, 1.3 * sc);
          sofa.position.set(roomX, fy, roomZ - 0.85 * sc);
          sofa.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
          scene.add(sofa);
        });

        loader.load('/models/chair.glb', (gltf) => {
          if (isDisposed) return;
          const ch1 = gltf.scene;
          ch1.scale.set(1.2 * sc, 1.2 * sc, 1.2 * sc);
          ch1.position.set(roomX - 1.35 * sc, fy, roomZ + 0.3 * sc);
          ch1.rotation.y = Math.PI / 2;
          ch1.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
          const ch2 = ch1.clone();
          ch2.position.set(roomX + 1.35 * sc, fy, roomZ + 0.3 * sc);
          ch2.rotation.y = -Math.PI / 2;
          scene.add(ch1, ch2);
        });

        const woodM = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.35 });
        const beigeM = new THREE.MeshStandardMaterial({ color: '#f5f5f4', roughness: 0.6 });
        const navyM = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.7 });

        const dx = cx - slabW * 0.22 * sc, dz = cz + slabD * 0.22 * sc;
        const dTop = new THREE.Mesh(new THREE.BoxGeometry(2.0 * sc, 0.08, 1.0 * sc), woodM); dTop.position.set(dx, fy + 0.75, dz);
        const dBase = new THREE.Mesh(new THREE.BoxGeometry(0.9 * sc, 0.72, 0.4 * sc), goldMat); dBase.position.set(dx, fy + 0.36, dz);
        scene.add(dTop, dBase);
        [[-0.65, -0.68], [0, -0.68], [0.65, -0.68], [-0.65, 0.68], [0, 0.68], [0.65, 0.68]].forEach(([ox, oz]) => {
          const ch = new THREE.Mesh(new THREE.BoxGeometry(0.38 * sc, 0.45, 0.38 * sc), navyM);
          ch.position.set(dx + ox * sc, fy + 0.22, dz + oz * sc);
          scene.add(ch);
        });

        const kx = cx + slabW * 0.22 * sc, kz = cz - slabD * 0.25 * sc;
        const kCounter = new THREE.Mesh(new THREE.BoxGeometry(2.4 * sc, 0.88, 0.65 * sc), beigeM);
        kCounter.position.set(kx, fy + 0.44, kz);
        scene.add(kCounter);

        const bx = cx - slabW * 0.22 * sc, bz = cz - slabD * 0.24 * sc;
        const bed = new THREE.Mesh(new THREE.BoxGeometry(1.9 * sc, 0.42, 2.1 * sc), woodM); bed.position.set(bx, fy + 0.21, bz);
        const matt = new THREE.Mesh(new THREE.BoxGeometry(1.75 * sc, 0.22, 1.95 * sc), beigeM); matt.position.set(bx, fy + 0.52, bz);
        const head = new THREE.Mesh(new THREE.BoxGeometry(2.0 * sc, 1.15, 0.14), navyM); head.position.set(bx, fy + 0.65, bz - 0.98 * sc);
        scene.add(bed, matt, head);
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
      const hits = raycaster.intersectObjects(scene.children, true);
      if (hits.length > 0) {
        const pt = hits[0].point;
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
      isDisposed = true;
      cancelAnimationFrame(animId); renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', handleResize); pmrem.dispose(); renderer.dispose();
    };
  }, [wallSegments, finishLevel, localFloor, localPaint, doorStyle, isSkeletonMode, activeFloor, walkMode, nightMode, facadeView]);

  const setView = (isFacade) => {
    setFacadeView(isFacade);
    setWalkMode(false);
    if (cameraRef.current && controlsRef.current) {
      if (isFacade) {
        cameraRef.current.position.set(14, 7.5, 25);
        controlsRef.current.target.set(0, 4.2, 0);
      } else {
        cameraRef.current.position.set(17, 19 + activeFloor * 3.4, 24);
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
    <div className={isFull ? "fixed inset-0 z-[100] w-screen h-screen bg-slate-900" : "relative w-full h-[680px] rounded-2xl overflow-hidden border-2 border-slate-200 shadow-xl bg-slate-900"}>
      <div ref={mountRef} className={`w-full h-full ${measureMode ? 'cursor-crosshair' : 'cursor-grab active:cursor-grabbing'}`} />
      <div className="absolute top-3 right-3 left-3 flex flex-wrap justify-between items-center gap-2 pointer-events-none">
        <div className="flex flex-wrap gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={() => setView(true)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${facadeView ? 'bg-blue-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>🏛️ الواجهة الخارجية</button>
          <button onClick={() => setView(false)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!facadeView ? 'bg-emerald-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`}>📐 المسقط الداخلي</button>
          <button onClick={() => { setMeasureMode(!measureMode); setMeasuredDist(null); }} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${measureMode ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'}`}>📏 {measureMode ? 'إيقاف القياس' : 'القياس بالليزر'}</button>
        </div>
        <div className="flex gap-1.5 pointer-events-auto bg-white/95 backdrop-blur p-1.5 rounded-xl shadow-md">
          <button onClick={() => { setIsFull(!isFull); setTimeout(() => window.dispatchEvent(new Event("resize")), 80); }} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-900 text-white hover:bg-blue-800 transition">{isFull ? "✕ تصغير" : "⛶ ملء الشاشة"}</button>
          <button onClick={takeSnapshot} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-sky-100 text-sky-900 hover:bg-sky-200 transition">📸 لقطة HD</button>
          <button onClick={() => setNightMode(!nightMode)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${nightMode ? 'bg-indigo-900 text-amber-300' : 'bg-amber-100 text-amber-900'}`}>
            {nightMode ? '☀️ نهار' : '🌙 ليل'}
          </button>
          <button onClick={() => onToggleMode(true)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${isSkeletonMode ? 'bg-slate-800 text-white' : 'text-slate-600'}`}>عظم</button>
          <button onClick={() => onToggleMode(false)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${!isSkeletonMode ? 'bg-emerald-600 text-white' : 'text-slate-600'}`}>تشطيب</button>
        </div>
      </div>

      {!facadeView && !isSkeletonMode && (
        <div className="absolute bottom-12 right-3 left-3 flex flex-wrap gap-2 justify-between items-center bg-white/95 backdrop-blur p-2 rounded-xl shadow-lg text-[11px]">
          <div className="flex flex-wrap items-center gap-1">
            <span className="font-extrabold text-blue-950 ml-1">الأرضيات:</span>
            {[
              { id: 'marble', label: 'رخام كلكتا' },
              { id: 'porcelain', label: 'بورسلان رمادي' },
              { id: 'ceramic', label: 'سيراميك أندلسي' },
              { id: 'terrazzo', label: 'تيرازو إيطالي' },
              { id: 'parquet', label: 'باركيه بلوط' },
              { id: 'walnut', label: 'باركيه جوز' }
            ].map((f) => (
              <button key={f.id} onClick={() => setLocalFloor(f.id)} className={`px-2 py-1 rounded-lg font-bold transition ${localFloor === f.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                {f.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1">
            <span className="font-extrabold text-blue-950 ml-1">الأبواب:</span>
            {[
              { id: 'wood', label: 'خشب سنديان' },
              { id: 'white', label: 'أبيض مودرن' },
              { id: 'black', label: 'حديد أسود' },
              { id: 'glass', label: 'زجاج سيكوريت' }
            ].map((d) => (
              <button key={d.id} onClick={() => setDoorStyle(d.id)} className={`px-2 py-1 rounded-lg font-bold transition ${doorStyle === d.id ? 'bg-blue-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                {d.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            <span className="font-extrabold text-blue-950 ml-1">الدهانات:</span>
            {['#f8fafc', '#f5f5dc', '#e2e8f0', '#fef3c7', '#dbeafe', '#fce7f3'].map((hex) => (
              <button key={hex} onClick={() => setLocalPaint(hex)} className={`w-5 h-5 rounded-full border ${localPaint === hex ? 'ring-2 ring-blue-900 scale-110' : 'border-slate-300'}`} style={{ backgroundColor: hex }} />
            ))}
          </div>
        </div>
      )}

      {measureMode && (
        <div className="absolute top-16 right-4 bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg">
          {measuredDist ? `المسافة المقاسة: ${measuredDist} متر` : 'انقر بالماوس على نقطتين داخل المجسم لقياس المسافة'}
        </div>
      )}
      <div className="absolute bottom-2.5 right-3 bg-blue-950/85 text-white text-[11px] px-3 py-1 rounded-lg backdrop-blur">
        استخدم الماوس للتدوير 360° • وأسهم لوحة المفاتيح (WASD) للتجول
      </div>
    </div>
  );
}
