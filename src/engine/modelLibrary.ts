// Model 3D (GLB) buatan tim untuk beberapa musuh dan menara.
// Dimuat sekali saat game dibuka; selama belum siap (atau gagal dimuat),
// game tetap memakai model prosedural sebagai cadangan.

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import bitCrawlerUrl from '../models/bit_crawler.glb?url';
import zeroDayWormUrl from '../models/zero_day_worm.glb?url';
import packetPhantomUrl from '../models/packet_phantom.glb?url';
import firewallBreakerUrl from '../models/firewall_breaker.glb?url';
import quantumFarmUrl from '../models/quantum_farm.glb?url';

export type ModelKey = 'bit_crawler' | 'worm_swarm' | 'packet_wisp' | 'aegis_dreadnought' | 'farm';

// yaw memutar model supaya bagian depannya menghadap +Z, arah hadap semua rig di game
const SOURCES: Record<ModelKey, { url: string; yaw: number }> = {
  bit_crawler: { url: bitCrawlerUrl, yaw: 0 },
  worm_swarm: { url: zeroDayWormUrl, yaw: 0 },
  packet_wisp: { url: packetPhantomUrl, yaw: -Math.PI / 2 },
  aegis_dreadnought: { url: firewallBreakerUrl, yaw: 0 },
  farm: { url: quantumFarmUrl, yaw: 0 },
};

const templates = new Map<ModelKey, THREE.Object3D>();
let loading: Promise<void> | null = null;

export function preloadModels(): Promise<void> {
  if (loading) return loading;
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  loading = Promise.all(
    (Object.keys(SOURCES) as ModelKey[]).map((key) =>
      loader
        .loadAsync(SOURCES[key].url)
        .then((gltf) => {
          const pivot = new THREE.Group();
          gltf.scene.rotation.y = SOURCES[key].yaw;
          gltf.scene.traverse((o) => {
            if ((o as THREE.Mesh).isMesh) o.castShadow = true;
          });
          pivot.add(gltf.scene);
          templates.set(key, pivot);
        })
        .catch((err) => {
          console.warn(`Model ${key} gagal dimuat, memakai model prosedural.`, err);
        })
    )
  ).then(() => undefined);
  return loading;
}

export function hasModel(key: string): key is ModelKey {
  return templates.has(key as ModelKey);
}

const _size = new THREE.Vector3();
const _fitSize = new THREE.Vector3();
const _center = new THREE.Vector3();
const _fitCenter = new THREE.Vector3();

/**
 * Salinan model yang ukurannya disesuaikan dengan kotak `fit`:
 * dasar model sejajar dasar kotak, titik tengahnya sama.
 * 'maxDim' menyamakan sisi terpanjang, 'width' menyamakan lebar (x/z).
 * Material di-clone per salinan supaya efek kena tembak dan beku tidak menular ke musuh lain.
 */
export function instantiateModel(
  key: ModelKey,
  fit: THREE.Box3,
  mode: 'maxDim' | 'width',
  sizeMul: number,
  materialsOut?: THREE.MeshStandardMaterial[]
): THREE.Object3D {
  const inst = templates.get(key)!.clone(true);
  inst.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) {
      const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
      mesh.material = mat;
      materialsOut?.push(mat);
    }
  });
  inst.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(inst);
  box.getSize(_size);
  fit.getSize(_fitSize);
  const s =
    (mode === 'width'
      ? Math.max(_fitSize.x, _fitSize.z) / Math.max(_size.x, _size.z)
      : Math.max(_fitSize.x, _fitSize.y, _fitSize.z) / Math.max(_size.x, _size.y, _size.z)) * sizeMul;

  box.getCenter(_center);
  inst.scale.setScalar(s);
  inst.position.set(-_center.x * s, -box.min.y * s, -_center.z * s);

  const wrapper = new THREE.Group();
  wrapper.add(inst);
  fit.getCenter(_fitCenter);
  wrapper.position.set(_fitCenter.x, fit.min.y, _fitCenter.z);
  return wrapper;
}
