/**
 * Gola L-profil bileşeni — createLProfile() R3F karşılığı (satır 2099-2111).
 * Dikey parça (4cm) + yatay parça (2cm), kalınlık 0.2cm.
 * Mutfak alt dolaplarında kapak yerine kulpsuz (touch-open) profil kullanılır.
 */
import type { MaterialSet, ShadingMode } from '@/types/three';
import {
  L_PROFILE_VERTICAL_H,
  L_PROFILE_HORIZONTAL_D,
  L_PROFILE_THICKNESS,
} from '@/constants/defaults';
import { Box } from './Box';

interface GolaProfilProps {
  /** Profil genişliği (genelde mod.w - 2*TH) */
  width: number;
  position: [number, number, number];
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
}

export function GolaProfil({
  width,
  position,
  materialSet,
  shadingMode,
}: GolaProfilProps) {
  const { metal: matMetal, edge } = materialSet;
  const [x, y, z] = position;

  const horizontalZ = z + L_PROFILE_HORIZONTAL_D / 2 - L_PROFILE_THICKNESS / 2;
  const horizontalY = y - L_PROFILE_VERTICAL_H / 2 + L_PROFILE_THICKNESS / 2;

  return (
    <group>
      {/* Dikey parça */}
      <Box
        width={width}
        height={L_PROFILE_VERTICAL_H}
        depth={L_PROFILE_THICKNESS}
        position={[x, y, z]}
        material={matMetal}
        edge={edge}
        shadingMode={shadingMode}
      />
      {/* Yatay parça (L'nin alt kısmı) */}
      <Box
        width={width}
        height={L_PROFILE_THICKNESS}
        depth={L_PROFILE_HORIZONTAL_D}
        position={[x, horizontalY, horizontalZ]}
        material={matMetal}
        edge={edge}
        shadingMode={shadingMode}
      />
    </group>
  );
}
