'use client';

/**
 * Boy dolap bileşeni.
 * Tipler: tall, tall_fridge_lift
 *
 * tall: Standart gövde (tam alt+üst tabla), raflar, tek/çift kapak.
 *   Kulp ortada (hndY = 0). Orijinal satır 2237-2551 else dalı.
 *
 * tall_fridge_lift: Özel gövde — ayaksız, tam boy yan, üstte kapak bölmesi,
 *   altta buzdolabı boşluğu. Kapak üstten açılır (rotation-x).
 *   Orijinal satır 2205-2236.
 */
import { useMemo } from 'react';
import type { ModuleInstance } from '@/types/module';
import type { MaterialSet, ShadingMode } from '@/types/three';
import {
  DEFAULT_BACK_THICKNESS,
  BACK_PANEL_OFFSET,
} from '@/constants/defaults';
import {
  CabinetBody,
  Box,
  Door,
  Shelf,
  Handle,
  Leg,
} from './parts';
import { getDoorVariant, isSelfHandle, isDoubleType, calcBodyDepth } from './utils';

interface TallCabinetProps {
  module: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
}

export function TallCabinet({
  module: mod,
  materialSet,
  shadingMode,
}: TallCabinetProps) {
  if (mod.type === 'tall_fridge_lift') {
    return (
      <TallFridgeLift
        module={mod}
        materialSet={materialSet}
        shadingMode={shadingMode}
      />
    );
  }

  return (
    <TallStandard
      module={mod}
      materialSet={materialSet}
      shadingMode={shadingMode}
    />
  );
}

// ═══════════════════════════════════════════════════════════════════
// Standart boy dolap (tall) — else dalı, satır 2237-2551
// Gövde: hasFullTopBottom → alt+üst tabla tam derinlik
// Kulp: hndY = 0 (ortada)
// ═══════════════════════════════════════════════════════════════════
function TallStandard({
  module: mod,
  materialSet,
  shadingMode,
}: TallCabinetProps) {
  const TH = mod.th;
  const Y = mod.legH;
  const bodyH = mod.h - mod.legH;
  const GAP = mod.doorGap || 0.2;
  const bodyDepth = calcBodyDepth(mod);
  const doorZ = bodyDepth;
  const variant = getDoorVariant(mod.key, mod.type);
  const selfHandle = isSelfHandle(mod.key);

  // Kapak boyut hesabı — tall'da profile yok, selfHandle olabilir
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

  return (
    <group
      position={[mod.x, mod.y, mod.z]}
      rotation={[0, mod.rotation || 0, 0]}
    >
      <Leg
        moduleWidth={mod.w}
        legHeight={mod.legH}
        bodyDepth={bodyDepth}
        shadingMode={shadingMode}
      />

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
          <TallDoubleDoor
            mod={mod}
            materialSet={materialSet}
            shadingMode={shadingMode}
            doorH={doorCalc.doorH}
            doorY={doorCalc.doorY}
            doorZ={doorZ}
            gap={GAP}
            variant={variant}
            selfHandle={selfHandle}
          />
        ) : (
          <TallSingleDoor
            mod={mod}
            materialSet={materialSet}
            shadingMode={shadingMode}
            doorH={doorCalc.doorH}
            doorY={doorCalc.doorY}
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

// ── Tall tek kapak — kulp ortada (hndY = 0) ──
interface TallDoorProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  doorH: number;
  doorY: number;
  doorZ: number;
  gap: number;
  variant: ReturnType<typeof getDoorVariant>;
  selfHandle: boolean;
}

function TallSingleDoor({
  mod,
  materialSet,
  shadingMode,
  doorH,
  doorY,
  doorZ,
  gap,
  variant,
  selfHandle,
}: TallDoorProps) {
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
      {!selfHandle && (
        <Handle
          position={[hndX, 0, TH]}
          rotationZ={0}
          materialSet={materialSet}
        />
      )}
    </group>
  );
}

function TallDoubleDoor({
  mod,
  materialSet,
  shadingMode,
  doorH,
  doorY,
  doorZ,
  gap,
  variant,
  selfHandle,
}: TallDoorProps) {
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
        {!selfHandle && (
          <Handle
            position={[dW - 5, 0, TH]}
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
        {!selfHandle && (
          <Handle
            position={[-dW + 5, 0, TH]}
            rotationZ={0}
            materialSet={materialSet}
          />
        )}
      </group>
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════
// Buzdolabı üstü boy dolap (tall_fridge_lift) — satır 2205-2236
// Ayaksız. Tam boy yan paneller, üst bölme + arkalık, alt boşluk.
// Kapak üstten açılır (rotation-x = -doorAngle).
// ═══════════════════════════════════════════════════════════════════
function TallFridgeLift({
  module: mod,
  materialSet,
  shadingMode,
}: TallCabinetProps) {
  const TH = mod.th;
  const GAP = mod.doorGap || 0.2;
  const bodyDepth = calcBodyDepth(mod);
  const { body: matBody, edge } = materialSet;

  const sideH = mod.h;
  const topH = mod.fridgeDoorH || 45;

  // Kapak boyutları
  const doorH = topH - GAP;
  const dW = mod.w - 2 * GAP;
  const pivotY = sideH - GAP;

  // Lift açılma
  const liftAngle = mod.doorAngle ? -mod.doorAngle : 0;

  const variant = getDoorVariant(mod.key, mod.type);

  return (
    <group
      position={[mod.x, mod.y, mod.z]}
      rotation={[0, mod.rotation || 0, 0]}
    >
      {/* Sol yan (tam boy) */}
      <Box
        width={TH}
        height={sideH}
        depth={bodyDepth}
        position={[TH / 2, sideH / 2, bodyDepth / 2]}
        material={matBody}
        edge={edge}
        shadingMode={shadingMode}
      />
      {/* Sağ yan (tam boy) */}
      <Box
        width={TH}
        height={sideH}
        depth={bodyDepth}
        position={[mod.w - TH / 2, sideH / 2, bodyDepth / 2]}
        material={matBody}
        edge={edge}
        shadingMode={shadingMode}
      />
      {/* Üst tabla */}
      <Box
        width={mod.w - 2 * TH}
        height={TH}
        depth={bodyDepth}
        position={[mod.w / 2, sideH - TH / 2, bodyDepth / 2]}
        material={matBody}
        edge={edge}
        shadingMode={shadingMode}
      />
      {/* Bölücü raf (buzdolabı üstü) */}
      <Box
        width={mod.w - 2 * TH}
        height={TH}
        depth={bodyDepth}
        position={[mod.w / 2, sideH - topH + TH / 2, bodyDepth / 2]}
        material={matBody}
        edge={edge}
        shadingMode={shadingMode}
      />
      {/* Arkalık (sadece üst bölme) */}
      {mod.hasBack && (
        <Box
          width={mod.w - 2 * TH}
          height={topH - TH}
          depth={DEFAULT_BACK_THICKNESS}
          position={[
            mod.w / 2,
            sideH - TH - (topH - TH) / 2,
            BACK_PANEL_OFFSET + DEFAULT_BACK_THICKNESS / 2,
          ]}
          material={matBody}
          edge={edge}
          shadingMode={shadingMode}
        />
      )}

      {/* Üst kapak — lift (rotation-x) */}
      <group
        position={[mod.w / 2, pivotY, bodyDepth]}
        rotation={[liftAngle, 0, 0]}
      >
        <Door
          width={dW}
          height={doorH}
          thickness={TH}
          position={[0, -doorH / 2, TH / 2]}
          variant={variant}
          materialSet={materialSet}
          shadingMode={shadingMode}
        />
        <Handle
          position={[0, -doorH + 5, TH]}
          rotationZ={Math.PI / 2}
          materialSet={materialSet}
        />
      </group>
    </group>
  );
}
