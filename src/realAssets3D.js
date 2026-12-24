import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DOACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
export function loadRealAssets(scene, floorY) {
  const d = new DRACOLoader();
  d.setDecoderPath(''https://www.gstatic.com/draco/versioned/decoders/1.5.7/'');
  const l = new GLTFLoader();
  l.setDRACOLoader(d);
  l.load(''https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/models/gltf/ferrari.glb'', (g) => {
    g.scene.scale.set(1.2, 1.2, 1.2);
    g.scene.position.set(-7.6, 0.08, 10.2);
    g.scene.rotation.y = Math.PI;
    scene.add(g.scene);
  });
  l.load(''https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/GlamVelvetSofa/glTF-Binary/GlamVelvetSofa.glb'', (g) => {
    g.scene.scale.set(1.4, 1.4, 1.4);
    g.scene.position.set(-3, floorY + 0.26, -4.5);
    scene.add(g.scene);
  });
}
