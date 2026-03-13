'use client';

/**
 * Modül tipi dispatcher — module.type'a göre doğru R3F bileşenini render eder.
 * Her modül için materialSet'i useMemo ile oluşturur.
 */
import { useMemo, useEffect } from 'react';
import type { ModuleInstance } from '@/types/module';
import type { ShadingMode } from '@/types/three';
import { createMaterialSet, disposeMaterialSet } from '@/lib/three/materials';
import { BaseCabinet } from './BaseCabinet';
import { WallCabinet } from './WallCabinet';
import { DrawerUnit } from './DrawerUnit';
import { TallCabinet } from './TallCabinet';
import { BathroomCabinet } from './BathroomCabinet';
import { SlidingWardrobe, TvBase, GenericCabinet } from './SpecialModules';

interface ModuleRendererProps {
  module: ModuleInstance;
  shadingMode: ShadingMode;
}

export function ModuleRenderer({ module: mod, shadingMode }: ModuleRendererProps) {
  const materialSet = useMemo(
    () => createMaterialSet(shadingMode, mod.doorColor),
    [shadingMode, mod.doorColor],
  );

  // Materyal dispose — unmount veya deps değiştiğinde
  useEffect(() => {
    return () => {
      disposeMaterialSet(materialSet);
    };
  }, [materialSet]);

  return <ModuleSwitch module={mod} materialSet={materialSet} shadingMode={shadingMode} />;
}

// ─── Tip bazlı component router ──────────────────────────────────
interface ModuleSwitchProps {
  module: ModuleInstance;
  materialSet: ReturnType<typeof createMaterialSet>;
  shadingMode: ShadingMode;
}

function ModuleSwitch({ module: mod, materialSet, shadingMode }: ModuleSwitchProps) {
  const type = mod.type;

  // Sürgülü dolap — tamamen farklı yapı
  if (type === 'sliding_wardrobe') {
    return <SlidingWardrobe module={mod} materialSet={materialSet} shadingMode={shadingMode} />;
  }

  // Boy dolaplar
  if (type === 'tall' || type === 'tall_fridge_lift') {
    return <TallCabinet module={mod} materialSet={materialSet} shadingMode={shadingMode} />;
  }

  // Üst dolaplar
  if (
    type === 'wall' ||
    type === 'wall_double' ||
    type === 'wall_glass' ||
    type === 'wall_double_glass' ||
    type === 'wall_lift' ||
    type === 'wall_double_lift' ||
    type === 'wall_double_lift_glass'
  ) {
    return <WallCabinet module={mod} materialSet={materialSet} shadingMode={shadingMode} />;
  }

  // Çekmece tipleri (drawer, drawer_profile, base_drawer_door, base_profile_drawer_door, base_bottle)
  if (
    type === 'drawer' ||
    type === 'drawer_profile' ||
    type === 'base_drawer_door' ||
    type === 'base_profile_drawer_door' ||
    type === 'base_bottle'
  ) {
    return <DrawerUnit module={mod} materialSet={materialSet} shadingMode={shadingMode} />;
  }

  // Banyo tipleri
  if (
    type === 'bath_base_sink' ||
    type === 'bath_base_double' ||
    type === 'bath_wall_1' ||
    type === 'bath_wall_2' ||
    type === 'bath_mirror_single' ||
    type === 'bath_mirror_double' ||
    type === 'bath_open_shelf' ||
    type === 'bath_laundry'
  ) {
    return <BathroomCabinet module={mod} materialSet={materialSet} shadingMode={shadingMode} />;
  }

  // TV ünitesi
  if (type === 'tv_base') {
    return <TvBase module={mod} materialSet={materialSet} shadingMode={shadingMode} />;
  }

  // Alt dolaplar (base, base_double, base_profile, base_profile_double, base_sink)
  if (
    type === 'base' ||
    type === 'base_double' ||
    type === 'base_profile' ||
    type === 'base_profile_double' ||
    type === 'base_sink'
  ) {
    return <BaseCabinet module={mod} materialSet={materialSet} shadingMode={shadingMode} />;
  }

  // Genel/özel (vestiyer, shoe_rack, tower_machine)
  return <GenericCabinet module={mod} materialSet={materialSet} shadingMode={shadingMode} />;
}
