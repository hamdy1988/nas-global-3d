import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function createPBRTexture(type) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  if (type === 'marble') {
    ctx.fillStyle = '#fafaf9'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(148,163,184,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 25; i++) {
      ctx.beginPath(); ctx.moveTo(Math.random()*512, 0);
      ctx.bezierCurveTo(Math.random()*512, 170, Math.random()*512, 340, Math.random()*512, 512);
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
      ctx.fillRect(Math.random()*512, Math.random()*512, 2, 4);
    }
  } else if (type === 'asphalt') {
    ctx.fillStyle = '#1e293b'; ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4000; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#0f172a' : '#334155';
      ctx.fillRect(Math.random()*512, Math.random()*512, 3, 3);
    }
  } else if (type === 'rug') {
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#1e3a8a'; ctx.lineWidth = 24; ctx.strokeRect(24, 24, 464, 464);
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 8; ctx.strokeRect(52, 52, 408, 408);
  }
  const tex = new THREE.CanvasTexture(c);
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
  const [loading3D, setLoading3D] = useState(false);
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
    sun.position.set(28, 48, 28);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    scene.add(sun);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ map: createPBRTexture('asphalt'), roughness: 0.85 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    scene.add(ground);

    if (!isSkeletonMode) {
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(27, 0.05, 30), new THREE.MeshStandardMaterial({ map: createPBRTexture('grass'), roughness: 0.92 }));
      lawn.position.set(0, 0.025, 0); lawn.receiveShadow = true;
      const driveway = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.08, 8.8), new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.55 }));
      driveway.position.set(-7.6, 0.04, 10.2); driveway.receiveShadow = true;
      const poolBorder = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.16, 4.0), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.25 }));
      poolBorder.position.set(8.6, 0.08, 12.2);
      const poolWater = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.19, 3.3), new THREE.MeshPhysicalMaterial({ color: '#0284c7', roughness: 0.05 }));
      poolWater.position.set(8.6, 0.095, 12.2);
      scene.add(lawn, driveway, poolBorder, poolWater);

      [[-11.5, 13], [-11.5, -13], [11.5, -13], [11.5, 5]].forEach(([tx, tz]) => {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 2.4), new THREE.MeshStandardMaterial({ color: '#78350f' })); trunk.position.set(tx, 1.2, tz);
        const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 16, 16), new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.8 })); c1.position.set(tx, 2.7, tz);
        scene.add(trunk, c1);
      });
    }

    const fenceMat = new THREE.MeshStandardMaterial({ color: isSkeletonMode ? '#64748b' : '#f8fafc', roughness: 0.5 });
    const gateMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.75, roughness: 0.25 });
    [[0, -15, 27, 2.8, 0.3], [0, 15, 27, 2.8, 0.3], [-13.5, 0, 0.3, 30, 2.8], [13.5, 0, 0.3, 30, 2.8]].forEach(([x, z, w, d, h]) => {
      const fm = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fenceMat); fm.position.set(x, h / 2, z); fm.castShadow = true; fm.receiveShadow = true; scene.add(fm);
    });
    const gate = new THREE.Mesh(new THREE.BoxGeometry(6.0, 2.7, 0.35), gateMat); gate.position.set(-7.6, 1.35, 15.05); scene.add(gate);