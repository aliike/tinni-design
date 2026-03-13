/**
 * U-kulp bileşeni — createUHandle() R3F karşılığı (satır 2113-2125).
 * İki bacak (CylinderGeometry r=0.4) + bir yatay bar, H=12, D=2.5.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import type { MaterialSet } from '@/types/three';
import {
  HANDLE_HEIGHT,
  HANDLE_DEPTH,
  HANDLE_RADIUS,
} from '@/constants/defaults';

interface HandleProps {
  position: [number, number, number];
  /** Z ekseni etrafında dönüş (0 = dikey, PI/2 = yatay) */
  rotationZ: number;
  materialSet: MaterialSet;
}

const CYLINDER_SEGMENTS = 8;

export function Handle({ position, rotationZ, materialSet }: HandleProps) {
  const { metal: matMetal } = materialSet;

  const legGeometry = useMemo(
    () => new THREE.CylinderGeometry(HANDLE_RADIUS, HANDLE_RADIUS, HANDLE_DEPTH, CYLINDER_SEGMENTS),
    [],
  );

  const barGeometry = useMemo(
    () => new THREE.CylinderGeometry(HANDLE_RADIUS, HANDLE_RADIUS, HANDLE_HEIGHT, CYLINDER_SEGMENTS),
    [],
  );

  return (
    <group position={position} rotation={[0, 0, rotationZ]}>
      {/* Üst bacak */}
      <mesh
        geometry={legGeometry}
        material={matMetal}
        position={[0, HANDLE_HEIGHT / 2 - 1, HANDLE_DEPTH / 2]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      {/* Alt bacak */}
      <mesh
        geometry={legGeometry}
        material={matMetal}
        position={[0, -HANDLE_HEIGHT / 2 + 1, HANDLE_DEPTH / 2]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      {/* Yatay bar */}
      <mesh
        geometry={barGeometry}
        material={matMetal}
        position={[0, 0, HANDLE_DEPTH]}
      />
    </group>
  );
}
