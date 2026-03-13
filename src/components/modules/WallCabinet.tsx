'use client';

/**
 * Üst dolap bileşeni.
 * Tipler: wall, wall_double, wall_glass, wall_double_glass,
 *         wall_double_lift, wall_double_lift_glass
 *
 * Orijinal buildMesh() satır 2241-2248 (gövde) + 2457-2551 (kapak).
 * Gövde: tam alt+üst tabla, arkalık, LED şerit (hasLed).
 * Kapak: tek/çift menteşe, kalkar kapak (lift → rotation-x), cam çerçeve.
 * Kulp: wall'da alttan (doorH/2 + 10 negatif yönde), kendinden kulplu'da yok.
 */
import { useMemo } from 'react';
import type { ModuleInstance } from '@/types/module';
import type { MaterialSet, ShadingMode } from '@/types/three';
import type { DoorVariant } from './parts';
import {
  CabinetBody,
  Door,
  Shelf,
  Handle,
} from './parts';
import { getDoorVariant, isSelfHandle, isDoubleType } from './utils';

interface WallCabinetProps {
  module: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
}

export function WallCabinet({
  module: mod,
  materialSet,
  shadingMode,
}: WallCabinetProps) {
  const TH = mod.th;
  const Y = mod.legH; // wall dolaplarda genelde 0
  const bodyH = mod.h - mod.legH;
  const GAP = mod.doorGap || 0.2;

  // Wall dolaplarda gövde derinliği: kapak varsa d - TH, yoksa d
  const bodyDepth = mod.hasDoor ? mod.d - TH : mod.d;
  const doorZ = bodyDepth;
  const variant = getDoorVariant(mod.key, mod.type);
  const selfHandle = isSelfHandle(mod.key);
  const isLift = mod.type.includes('lift');

  return (
    <group
      position={[mod.x, mod.y, mod.z]}
      rotation={[0, mod.rotation || 0, 0]}
    >
      {/* Gövde — wall tipi: tam alt+üst tabla, askı, LED */}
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

      {/* Kapaklar */}
      {mod.hasDoor && (
        isLift ? (
          <LiftDoors
            mod={mod}
            materialSet={materialSet}
            shadingMode={shadingMode}
            bodyH={bodyH}
            baseY={Y}
            doorZ={doorZ}
            gap={GAP}
            variant={variant}
          />
        ) : isDoubleType(mod) ? (
          <WallDoubleDoor
            mod={mod}
            materialSet={materialSet}
            shadingMode={shadingMode}
            bodyH={bodyH}
            baseY={Y}
            doorZ={doorZ}
            gap={GAP}
            variant={variant}
            selfHandle={selfHandle}
          />
        ) : (
          <WallSingleDoor
            mod={mod}
            materialSet={materialSet}
            shadingMode={shadingMode}
            bodyH={bodyH}
            baseY={Y}
            doorZ={doorZ}
            gap={GAP}
            variant={variant}
            selfHandle={selfHandle}
          />
        )
      )}
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════
// Kalkar Kapak (lift) — orijinal satır 2461-2482
// İki adet tam genişlik kapak, üstten açılır (rotation-x).
// ═══════════════════════════════════════════════════════════════════
interface LiftDoorsProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  bodyH: number;
  baseY: number;
  doorZ: number;
  gap: number;
  variant: DoorVariant;
}

function LiftDoors({
  mod,
  materialSet,
  shadingMode,
  bodyH,
  baseY,
  doorZ,
  gap,
  variant,
}: LiftDoorsProps) {
  const TH = mod.th;
  const Y = baseY;
  const GAP = gap;

  const liftCount = 2;
  const totalGapSpace = liftCount * 2 * GAP;
  const dH = (bodyH - totalGapSpace) / liftCount;
  const dW = mod.w - 2 * GAP;

  const topPivotY = Y + bodyH - GAP - dH / 2;
  const botPivotY = topPivotY - dH / 2 - 2 * GAP - dH / 2;

  // Lift açılma: rotation-x (negatif doorAngle)
  const liftAngle = mod.doorAngle ? -mod.doorAngle : 0;

  return (
    <group>
      {/* Üst kapak */}
      <group
        position={[mod.w / 2, topPivotY, doorZ]}
        rotation={[liftAngle, 0, 0]}
      >
        <Door
          width={dW}
          height={dH}
          thickness={TH}
          position={[0, 0, TH / 2]}
          variant={variant}
          materialSet={materialSet}
          shadingMode={shadingMode}
        />
        <Handle
          position={[0, -dH / 2 + 1.5, TH]}
          rotationZ={Math.PI / 2}
          materialSet={materialSet}
        />
      </group>

      {/* Alt kapak */}
      <group
        position={[mod.w / 2, botPivotY, doorZ]}
        rotation={[liftAngle, 0, 0]}
      >
        <Door
          width={dW}
          height={dH}
          thickness={TH}
          position={[0, 0, TH / 2]}
          variant={variant}
          materialSet={materialSet}
          shadingMode={shadingMode}
        />
        <Handle
          position={[0, -dH / 2 + 1.5, TH]}
          rotationZ={Math.PI / 2}
          materialSet={materialSet}
        />
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════
// Çift Kapak (wall_double, wall_double_glass) — orijinal satır 2484-2520
// Kulp: wall'da alt kısımda (-doorH/2 + 10)
// ═══════════════════════════════════════════════════════════════════
interface WallDoubleDoorProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  bodyH: number;
  baseY: number;
  doorZ: number;
  gap: number;
  variant: DoorVariant;
  selfHandle: boolean;
}

function WallDoubleDoor({
  mod,
  materialSet,
  shadingMode,
  bodyH,
  baseY,
  doorZ,
  gap,
  variant,
  selfHandle,
}: WallDoubleDoorProps) {
  const TH = mod.th;
  const Y = baseY;
  const GAP = gap;

  const { doorH, doorY } = useMemo(() => {
    if (selfHandle) {
      const extendedH = bodyH + 2.0;
      const dH = extendedH - GAP;
      return { doorH: dH, doorY: Y + bodyH - GAP - dH / 2 };
    }
    const dH = bodyH - 2 * GAP;
    return { doorH: dH, doorY: Y + bodyH / 2 };
  }, [selfHandle, bodyH, GAP, Y]);

  const dW = (mod.w - 4 * GAP) / 2;

  // Wall dolaplarda kulp alt kısımda
  const hndY = -doorH / 2 + 10;

  return (
    <group>
      {/* Sol kapak */}
      <group
        position={[GAP, doorY, doorZ]}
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
        {!selfHandle && !mod.type.includes('mirror') && (
          <Handle
            position={[dW - 5, hndY, TH]}
            rotationZ={0}
            materialSet={materialSet}
          />
        )}
      </group>

      {/* Sağ kapak */}
      <group
        position={[mod.w - GAP, doorY, doorZ]}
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
        {!selfHandle && !mod.type.includes('mirror') && (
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

// ═══════════════════════════════════════════════════════════════════
// Tek Kapak (wall, wall_glass) — orijinal satır 2522-2548
// ═══════════════════════════════════════════════════════════════════
interface WallSingleDoorProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  bodyH: number;
  baseY: number;
  doorZ: number;
  gap: number;
  variant: DoorVariant;
  selfHandle: boolean;
}

function WallSingleDoor({
  mod,
  materialSet,
  shadingMode,
  bodyH,
  baseY,
  doorZ,
  gap,
  variant,
  selfHandle,
}: WallSingleDoorProps) {
  const TH = mod.th;
  const Y = baseY;
  const GAP = gap;

  const { doorH, doorY } = useMemo(() => {
    if (selfHandle) {
      const extendedH = bodyH + 2.0;
      const dH = extendedH - GAP;
      return { doorH: dH, doorY: Y + bodyH - GAP - dH / 2 };
    }
    const dH = bodyH - 2 * GAP;
    return { doorH: dH, doorY: Y + bodyH / 2 };
  }, [selfHandle, bodyH, GAP, Y]);

  const doorW = mod.w - 2 * GAP;
  const isRight = mod.hingeSide === 'right';
  const localX = isRight ? -doorW / 2 : doorW / 2;

  // Kapak açılma
  const angle = useMemo(() => {
    if (!mod.doorAngle) return 0;
    const dir = isRight ? 1 : -1;
    return dir * mod.doorAngle;
  }, [mod.doorAngle, isRight]);

  // Wall dolaplarda kulp alt kısımda
  const hndY = -doorH / 2 + 10;
  const hndX = isRight ? -doorW + 5 : doorW - 5;

  return (
    <group
      position={[isRight ? mod.w - GAP : GAP, doorY, doorZ]}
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
      {!selfHandle && !mod.type.includes('mirror') && (
        <Handle
          position={[hndX, hndY, TH]}
          rotationZ={0}
          materialSet={materialSet}
        />
      )}
    </group>
  );
}
