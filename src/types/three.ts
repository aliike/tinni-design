/**
 * Three.js ile ilgili tip tanımları.
 */
import type * as THREE from 'three';

export type ShadingMode = 'wire' | 'solid' | 'render';

export interface MaterialSet {
  body: THREE.Material;
  door: THREE.Material;
  metal: THREE.Material;
  glass: THREE.Material;
  mirror: THREE.Material;
  rail: THREE.Material;
  led: THREE.Material;
  edge: THREE.LineBasicMaterial | null;
}
