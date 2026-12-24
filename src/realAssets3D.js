import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DOACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';

export const MODELS_DB = {
  car: 'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/ferrari.glb',
  sofa: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb',
  chair: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/SheenChair/glTF-Binary/SheenChair.glb'
};

export function loadRealArchitecturalAssets(scene, cx, cz, slabW, slabD, floorY) {
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);

  loader.load(MODELS_DB.car, (gltf) => {
    const car = gltf.scene;
    car.scale.set(1.2, 1.2, 1.2);
    car.position.set(-7.6, 0.08, 10.2);
    car.rotation.y = Math.PI;
    car.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    scene.add(car);
  });

  const mx = cx - slabW * 0.18, mz = cz - slabD * 0.24;
  loader.load(MODELS_DB.sofa, (gltf) => {
    const sofa = gltf.scene;
    sofa.scale.set(1.45, 1.45, 1.45);
    sofa.position.set(mx, floorY + 0.26, mz);
    sofa.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    scene.add(sofa);
  });

  loader.load(MODELS_DB.chair, (gltf) => {
    const c1 = gltf.scene;
    c1.scale.set(1.35, 1.35, 1.35);
    c1.position.set(mx - 1.6, floorY + 0.26, mz + 1.2);
    c1.rotation.y = Math.PI / 2;
    c1.traverse((n) => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    const c2 = c1.clone();
    c2.position.set(mx + 1.6, floorY + 0.26, mz + 1.2);
    c2.rotation.y = -Math.PI / 2;
    scene.add(c1, c2);
  });
}
