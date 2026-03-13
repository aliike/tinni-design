'use client';

/**
 * Banyo dolabı bileşeni.
 * Tipler: bath_base_sink, bath_base_double, bath_wall_1, bath_wall_2,
 *         bath_mirror_single, bath_mirror_double, bath_open_shelf, bath_laundry
 *
 * Banyo tipleri orijinalde generic else dalına (satır 2237) düşer.
 * Farklılıklar:
 *   - bath_wall/bath_mirror/bath_open_shelf → hasFullTopBottom gövde
 *   - bath_base → alt dolap gövdesi (kayıtlar)
 *   - bath_mirror → Door variant='mirror' (ayna paneli)
 *   - isBanyoWall (bath_wall + banyo_kapak key) → kulp yok
 *   - isSelfHandle (banyo_kapak key) → extendedH + kulp yok
 *   - bath_open_shelf → hasDoor=false, sadece raflar
 */
import { useMemo } from 'react';
import type { ModuleInstance } from '@/types/module';
import type { MaterialSet, ShadingMode } from '@/types/three';
import {
  CabinetBody,
  Door,
  Shelf,
  Handle,
  Leg,
} from './parts';
import { getDoorVariant, isSelfHandle, isDoubleType, calcBodyDepth } from './utils';

interface BathroomCabinetProps {
  module: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
}

/** bath_wall veya banyo_kapak key — kulp bastırılır */
function isBanyoWall(mod: ModuleInstance): boolean {
  return mod.type.includes('bath_wall') || mod.key.includes('banyo_kapak');
}

/** Üst dolap stilinde mi (tam alt+üst tabla) */
function isWallStyle(type: string): boolean {
  return (
    type.includes('bath_wall') ||
    type.includes('bath_mirror') ||
    type.includes('bath_open_shelf')
  );
}

export function BathroomCabinet({
  module: mod,
  materialSet,
  shadingMode,
}: BathroomCabinetProps) {
  const TH = mod.th;
  const Y = mod.legH;
  const bodyH = mod.h - mod.legH;
  const GAP = mod.doorGap || 0.2;
  const bodyDepth = calcBodyDepth(mod);
  const doorZ = bodyDepth;
  const variant = getDoorVariant(mod.key, mod.type);
  const selfHandle = isSelfHandle(mod.key);
  const banyoWall = isBanyoWall(mod);
  const wallStyle = isWallStyle(mod.type);
  const isMirror = mod.type.includes('mirror');
  const needsLegs = !wallStyle && mod.legH > 0;

  // Kapak boyutları
  const doorCalc = useMemo(() => {
    if (!mod.hasDoor) return null;
    let doorH: number;
    let doorY: number;

    if (selfHandle) {
      const extendedH = bodyH + 2.0;
      doorH = extendedH - GAP;
      doorY = Y + bodyH - GAP - doorH / 2;
    } else {
      doorH = bodyH - 2 * GAP;
      doorY = Y + bodyH / 2;
    }
    return { doorH, doorY };
  }, [mod.hasDoor, selfHandle, bodyH, GAP, Y]);

  // Kulp Y: wall stilinde alttan, base stilinde üstten
  const handleY = (doorH: number) =>
    wallStyle ? -doorH / 2 + 10 : doorH / 2 - 10;

  // Kulp gösterilmeli mi?
  const showHandle = !selfHandle && !banyoWall && !isMirror;

  return (
    <group
      position={[mod.x, mod.y, mod.z]}
      rotation={[0, mod.rotation || 0, 0]}
    >
      {needsLegs && (
        <Leg
          moduleWidth={mod.w}
          legHeight={mod.legH}
          bodyDepth={bodyDepth}
          shadingMode={shadingMode}
        />
      )}

      <CabinetBody
        module={mod}
        materialSet={materialSet}
        shadingMode={shadingMode}
        bodyDepth={bodyDepth}
        bodyH={bodyH}
        baseY={Y}
      />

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

      {mod.hasDoor && doorCalc && (
        isDoubleType(mod) ? (
          <BathDoubleDoor
            mod={mod}
            materialSet={materialSet}
            shadingMode={shadingMode}
            doorH={doorCalc.doorH}
            doorY={doorCalc.doorY}
            doorZ={doorZ}
            gap={GAP}
            variant={variant}
            showHandle={showHandle}
            handleY={handleY(doorCalc.doorH)}
          />
        ) : (
          <BathSingleDoor
            mod={mod}
            materialSet={materialSet}
            shadingMode={shadingMode}
            doorH={doorCalc.doorH}
            doorY={doorCalc.doorY}
            doorZ={doorZ}
            gap={GAP}
            variant={variant}
            showHandle={showHandle}
            handleY={handleY(doorCalc.doorH)}
          />
        )
      )}
    </group>
  );
}

// ── Tek kapak ──
interface BathDoorProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  doorH: number;
  doorY: number;
  doorZ: number;
  gap: number;
  variant: ReturnType<typeof getDoorVariant>;
  showHandle: boolean;
  handleY: number;
}

function BathSingleDoor({
  mod,
  materialSet,
  shadingMode,
  doorH,
  doorY,
  doorZ,
  gap,
  variant,
  showHandle,
  handleY,
}: BathDoorProps) {
  const TH = mod.th;
  const doorW = mod.w - 2 * gap;
  const isRight = mod.hingeSide === 'right';
  const localX = isRight ? -doorW / 2 : doorW / 2;
  const hndX = isRight ? -doorW + 5 : doorW - 5;

  const angle = useMemo(() => {
    if (!mod.doorAngle) return 0;
    return (isRight ? 1 : -1) * mod.doorAngle;
  }, [mod.doorAngle, isRight]);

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
      {showHandle && (
        <Handle
          position={[hndX, handleY, TH]}
          rotationZ={0}
          materialSet={materialSet}
        />
      )}
    </group>
  );
}

// ── Çift kapak ──
function BathDoubleDoor({
  mod,
  materialSet,
  shadingMode,
  doorH,
  doorY,
  doorZ,
  gap,
  variant,
  showHandle,
  handleY,
}: BathDoorProps) {
  const TH = mod.th;
  const dW = (mod.w - 4 * gap) / 2;

  return (
    <group>
      {/* Sol */}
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
        {showHandle && (
          <Handle
            position={[dW - 5, handleY, TH]}
            rotationZ={0}
            materialSet={materialSet}
          />
        )}
      </group>
      {/* Sağ */}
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
        {showHandle && (
          <Handle
            position={[-dW + 5, handleY, TH]}
            rotationZ={0}
            materialSet={materialSet}
          />
        )}
      </group>
    </group>
  );
}
