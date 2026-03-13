'use client';

/**
 * Alt dolap bileşeni (base, base_double, base_profile, base_profile_double).
 * Orijinal buildMesh() → else dalı (satır 2237-2552) içinden
 * sadece base tiplerine ait kısımların R3F karşılığı.
 *
 * Yapı: Leg → CabinetBody → Shelf → GolaProfil(profile) → Door(tek/çift) → Handle
 * Kapak açma: doorAngle → group rotation-y (single: hingeSide, double: ±angle)
 */
import { useMemo } from 'react';
import type { ModuleInstance } from '@/types/module';
import type { MaterialSet, ShadingMode } from '@/types/three';
import { PROFILE_VISIBLE, PROFILE_H } from '@/constants/defaults';
import {
  CabinetBody,
  Door,
  Shelf,
  Handle,
  Leg,
  GolaProfil,
} from './parts';
import type { DoorVariant } from './parts';
import {
  getDoorVariant,
  isSelfHandle,
  isDoubleType,
  calcBodyDepth,
} from './utils';

interface BaseCabinetProps {
  module: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
}

export function BaseCabinet({
  module: mod,
  materialSet,
  shadingMode,
}: BaseCabinetProps) {
  const TH = mod.th;
  const Y = mod.legH; // BAZA
  const bodyH = mod.h - mod.legH;
  const GAP = mod.doorGap || 0.2;
  const isProfile = mod.type.includes('profile');

  const bodyDepth = calcBodyDepth(mod);
  const golaProfileZ = bodyDepth - 2.0;
  const doorZ = bodyDepth; // kapak gövdenin ön yüzünde
  const variant = getDoorVariant(mod.key, mod.type);
  const selfHandle = isSelfHandle(mod.key);

  // ─── Kapak boyut hesaplamaları ──────────────────────────────────
  const doorCalc = useMemo(() => {
    if (!mod.hasDoor) return null;

    let doorH: number;
    let doorY: number;

    if (isProfile) {
      doorH = bodyH - PROFILE_VISIBLE - 2 * mod.doorGap;
      doorY = Y + GAP + doorH / 2;
    } else if (selfHandle) {
      const extendedH = bodyH + 2.0;
      doorH = extendedH - GAP;
      doorY = Y + bodyH - GAP - doorH / 2;
    } else {
      doorH = bodyH - 2 * GAP;
      doorY = Y + bodyH / 2;
    }

    return { doorH, doorY };
  }, [mod.hasDoor, isProfile, selfHandle, bodyH, mod.doorGap, Y, GAP]);

  // ─── Kapak açılma açısı (single) ───────────────────────────────
  const singleDoorAngle = useMemo(() => {
    if (!mod.doorAngle) return 0;
    const dir = mod.hingeSide === 'right' ? 1 : -1;
    return dir * mod.doorAngle;
  }, [mod.doorAngle, mod.hingeSide]);

  return (
    <group
      position={[mod.x, mod.y, mod.z]}
      rotation={[0, mod.rotation || 0, 0]}
    >
      {/* Ayaklar */}
      <Leg
        moduleWidth={mod.w}
        legHeight={mod.legH}
        bodyDepth={bodyDepth}
        shadingMode={shadingMode}
      />

      {/* Gövde: yan, alt, kayıtlar, arkalık */}
      <CabinetBody
        module={mod}
        materialSet={materialSet}
        shadingMode={shadingMode}
        bodyDepth={bodyDepth}
        bodyH={bodyH}
        baseY={Y}
      />

      {/* Raflar */}
      {mod.shelves > 0 && (
        <Shelf
          moduleWidth={mod.w}
          bodyH={bodyH}
          bodyDepth={bodyDepth}
          thickness={TH}
          count={mod.shelves}
          baseY={Y}
          materialSet={materialSet}
          shadingMode={shadingMode}
        />
      )}

      {/* Gola L-Profil (profile tipler) */}
      {isProfile && (
        <GolaProfil
          width={mod.w - 2 * TH}
          position={[mod.w / 2, Y + bodyH - PROFILE_H / 2, golaProfileZ]}
          materialSet={materialSet}
          shadingMode={shadingMode}
        />
      )}

      {/* Kapaklar */}
      {mod.hasDoor && doorCalc && (
        isDoubleType(mod) ? (
          <DoubleDoor
            mod={mod}
            materialSet={materialSet}
            shadingMode={shadingMode}
            doorH={doorCalc.doorH}
            doorY={doorCalc.doorY}
            doorZ={doorZ}
            gap={GAP}
            variant={variant}
            isProfile={isProfile}
            selfHandle={selfHandle}
          />
        ) : (
          <SingleDoor
            mod={mod}
            materialSet={materialSet}
            shadingMode={shadingMode}
            doorH={doorCalc.doorH}
            doorY={doorCalc.doorY}
            doorZ={doorZ}
            gap={GAP}
            variant={variant}
            isProfile={isProfile}
            selfHandle={selfHandle}
            angle={singleDoorAngle}
          />
        )
      )}
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════
// Tek Kapak — orijinal satır 2522-2548
// ═══════════════════════════════════════════════════════════════════
interface SingleDoorProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  doorH: number;
  doorY: number;
  doorZ: number;
  gap: number;
  variant: DoorVariant;
  isProfile: boolean;
  selfHandle: boolean;
  angle: number;
}

function SingleDoor({
  mod,
  materialSet,
  shadingMode,
  doorH,
  doorY,
  doorZ,
  gap,
  variant,
  isProfile,
  selfHandle,
  angle,
}: SingleDoorProps) {
  const TH = mod.th;
  const doorW = mod.w - 2 * gap;
  const isRight = mod.hingeSide === 'right';
  const localX = isRight ? -doorW / 2 : doorW / 2;

  // Kulp pozisyonu: base dolaplarda üst kısımda (doorH/2 - 10)
  const hndY = doorH / 2 - 10;
  const hndX = isRight ? -doorW + 5 : doorW - 5;

  return (
    <group
      position={[isRight ? mod.w - gap : gap, doorY, doorZ]}
      rotation={[0, angle, 0]}
    >
      <Door
        width={doorW}
        height={doorH}
        thickness={TH}
        position={[localX, 0, TH / 2]}
        variant={variant}
        materialSet={materialSet}
        shadingMode={shadingMode}
      />
      {/* Kulp — profile ve selfHandle'da kulp yok */}
      {!isProfile && !selfHandle && (
        <Handle
          position={[hndX, hndY, TH]}
          rotationZ={0}
          materialSet={materialSet}
        />
      )}
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════
// Çift Kapak — orijinal satır 2484-2520
// ═══════════════════════════════════════════════════════════════════
interface DoubleDoorProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  doorH: number;
  doorY: number;
  doorZ: number;
  gap: number;
  variant: DoorVariant;
  isProfile: boolean;
  selfHandle: boolean;
}

function DoubleDoor({
  mod,
  materialSet,
  shadingMode,
  doorH,
  doorY,
  doorZ,
  gap,
  variant,
  isProfile,
  selfHandle,
}: DoubleDoorProps) {
  const TH = mod.th;
  const dW = (mod.w - 4 * gap) / 2;

  // Kulp pozisyonu: base dolaplarda üst kısımda (doorH/2 - 10)
  const hndY = doorH / 2 - 10;

  return (
    <group>
      {/* Sol kapak */}
      <group
        position={[gap, doorY, doorZ]}
        rotation={[0, mod.doorAngle ? -mod.doorAngle : 0, 0]}
      >
        <Door
          width={dW}
          height={doorH}
          thickness={TH}
          position={[dW / 2, 0, TH / 2]}
          variant={variant}
          materialSet={materialSet}
          shadingMode={shadingMode}
        />
        {!isProfile && !selfHandle && (
          <Handle
            position={[dW - 5, hndY, TH]}
            rotationZ={0}
            materialSet={materialSet}
          />
        )}
      </group>

      {/* Sağ kapak */}
      <group
        position={[mod.w - gap, doorY, doorZ]}
        rotation={[0, mod.doorAngle ?? 0, 0]}
      >
        <Door
          width={dW}
          height={doorH}
          thickness={TH}
          position={[-dW / 2, 0, TH / 2]}
          variant={variant}
          materialSet={materialSet}
          shadingMode={shadingMode}
        />
        {!isProfile && !selfHandle && (
          <Handle
            position={[-dW + 5, hndY, TH]}
            rotationZ={0}
            materialSet={materialSet}
          />
        )}
      </group>
    </group>
  );
}
