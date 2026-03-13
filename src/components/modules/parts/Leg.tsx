/**
 * Ayak bileşeni — 4 köşe ayak + merkez ayak (w>100).
 * Orijinal buildMesh() satır 2084-2088.
 * Wire modda render edilmez, wall/open/sliding_wardrobe tiplerinde render edilmez.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import type { ShadingMode } from '@/types/three';
import {
  LEG_INSET,
  LEG_RADIUS,
  LEG_SEGMENTS,
  LEG_COLOR,
} from '@/constants/defaults';

interface LegProps {
  moduleWidth: number;
  legHeight: number;
  bodyDepth: number;
  shadingMode: ShadingMode;
}

export function Leg({ moduleWidth, legHeight, bodyDepth, shadingMode }: LegProps) {
  // Wire modda ayak render edilmez
  if (shadingMode === 'wire' || legHeight <= 0) {
    return null;
  }

  const geometry = useMemo(
    () => new THREE.CylinderGeometry(LEG_RADIUS, LEG_RADIUS, legHeight, LEG_SEGMENTS),
    [legHeight],
  );

  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: LEG_COLOR }),
    [],
  );

  const positions = useMemo(() => {
    const corners: [number, number, number][] = [
      [LEG_INSET, legHeight / 2, LEG_INSET],
      [moduleWidth - LEG_INSET, legHeight / 2, LEG_INSET],
      [LEG_INSET, legHeight / 2, bodyDepth - LEG_INSET],
      [moduleWidth - LEG_INSET, legHeight / 2, bodyDepth - LEG_INSET],
    ];
    // Geniş modüllerde (>100cm) merkez ayak
    if (moduleWidth > 100) {
      corners.push([moduleWidth / 2, legHeight / 2, bodyDepth / 2]);
    }
    return corners;
  }, [moduleWidth, legHeight, bodyDepth]);

  return (
    <group>
      {positions.map((pos, idx) => (
        <mesh
          key={idx}
          geometry={geometry}
          material={material}
          position={pos}
        />
      ))}
    </group>
  );
}
