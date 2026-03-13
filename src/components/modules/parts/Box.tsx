/**
 * Temel kutu mesh primitive.
 * Orijinal createBox() fonksiyonunun R3F karşılığı (satır 2090-2097).
 * Gövde, kapak, raf vb. tüm dikdörtgen parçaların temel yapı taşı.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import type { ShadingMode } from '@/types/three';

interface BoxProps {
  width: number;
  height: number;
  depth: number;
  position: [number, number, number];
  material: THREE.Material;
  edge: THREE.LineBasicMaterial | null;
  shadingMode: ShadingMode;
}

export function Box({
  width,
  height,
  depth,
  position,
  material,
  edge,
  shadingMode,
}: BoxProps) {
  const geometry = useMemo(
    () => new THREE.BoxGeometry(width, height, depth),
    [width, height, depth],
  );

  const edgesGeometry = useMemo(
    () => (edge ? new THREE.EdgesGeometry(geometry) : null),
    [edge, geometry],
  );

  return (
    <mesh
      position={position}
      material={material}
      geometry={geometry}
      castShadow={shadingMode === 'render'}
      receiveShadow={shadingMode === 'render'}
    >
      {edge && edgesGeometry && (
        <lineSegments geometry={edgesGeometry} material={edge} />
      )}
    </mesh>
  );
}
