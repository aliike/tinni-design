'use client';

/**
 * Özel modüller: sliding_wardrobe, tv_base, vestiyer, shoe_rack, tower_machine.
 *
 * sliding_wardrobe: Orijinal satır 2187-2203. Tamamen farklı gövde yapısı —
 *   sürgülü kapaklar, plinth, top beam, ray sistemi.
 *
 * tv_base: Standart base dolap davranışı (hasDoor genelde false, raf olabilir).
 *
 * vestiyer/shoe_rack/tower_machine: hasFullTopBottom gövde, standart kapak.
 */
import { useMemo } from 'react';
import type { ModuleInstance } from '@/types/module';
import type { MaterialSet, ShadingMode } from '@/types/three';
import {
  CabinetBody,
  Box,
  Door,
  Shelf,
  Handle,
  Leg,
} from './parts';
import { getDoorVariant, isSelfHandle, calcBodyDepth } from './utils';

interface SpecialModuleProps {
  module: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
}

// ═══════════════════════════════════════════════════════════════════
// Sürgülü Dolap — orijinal satır 2187-2203
// Plinth (8cm) + top beam (8cm) + ray (4cm) + 2-3 sürgülü kapak
// ═══════════════════════════════════════════════════════════════════
const PLINTH_H = 8;
const TOP_BEAM_H = 8;
const RAIL_H = 4;

export function SlidingWardrobe({
  module: mod,
  materialSet,
  shadingMode,
}: SpecialModuleProps) {
  const TH = mod.th;
  const { body: matBody, door: matDoor, metal: matMetal, edge } = materialSet;

  const sideH = mod.h - PLINTH_H;
  const doorCount = mod.w > 240 ? 3 : 2;
  const doorW =
    (mod.w - 2 * TH + 5 * (doorCount - 1)) / doorCount;
  const doorH = mod.h - PLINTH_H - TOP_BEAM_H - RAIL_H + 4;

  const doors = useMemo(() => {
    const result: { x: number; z: number }[] = [];
    for (let k = 0; k < doorCount; k++) {
      let x: number;
      if (doorCount === 3 && k === 1) {
        x = mod.w / 2;
      } else if (k === 0) {
        x = TH + doorW / 2;
      } else {
        x = mod.w - TH - doorW / 2;
      }
      const z = k % 2 === 0 ? mod.d : mod.d - 3;
      result.push({ x, z });
    }
    return result;
  }, [doorCount, mod.w, mod.d, TH, doorW]);

  return (
    <group
      position={[mod.x, mod.y, mod.z]}
      rotation={[0, mod.rotation || 0, 0]}
    >
      {/* Sol yan */}
      <Box
        width={TH}
        height={sideH}
        depth={mod.d}
        position={[TH / 2, PLINTH_H + sideH / 2, mod.d / 2]}
        material={matBody}
        edge={edge}
        shadingMode={shadingMode}
      />
      {/* Sağ yan */}
      <Box
        width={TH}
        height={sideH}
        depth={mod.d}
        position={[mod.w - TH / 2, PLINTH_H + sideH / 2, mod.d / 2]}
        material={matBody}
        edge={edge}
        shadingMode={shadingMode}
      />
      {/* Alt tabla */}
      <Box
        width={mod.w - 2 * TH}
        height={TH}
        depth={mod.d}
        position={[mod.w / 2, PLINTH_H + TH / 2, mod.d / 2]}
        material={matBody}
        edge={edge}
        shadingMode={shadingMode}
      />
      {/* Üst tabla (beam altı) */}
      <Box
        width={mod.w - 2 * TH}
        height={TH}
        depth={mod.d}
        position={[mod.w / 2, mod.h - TOP_BEAM_H - TH / 2, mod.d / 2]}
        material={matBody}
        edge={edge}
        shadingMode={shadingMode}
      />
      {/* Plinth (alt süpürgelik) */}
      <Box
        width={mod.w - 2 * TH}
        height={PLINTH_H}
        depth={1.8}
        position={[mod.w / 2, PLINTH_H / 2, 2]}
        material={matBody}
        edge={edge}
        shadingMode={shadingMode}
      />
      {/* Arkalık */}
      {mod.hasBack && (
        <Box
          width={mod.w - 2 * TH}
          height={mod.h - PLINTH_H - TOP_BEAM_H}
          depth={TH / 2}
          position={[
            mod.w / 2,
            PLINTH_H + (mod.h - PLINTH_H - TOP_BEAM_H) / 2,
            TH,
          ]}
          material={matBody}
          edge={edge}
          shadingMode={shadingMode}
        />
      )}

      {/* Sürgülü kapaklar */}
      {doors.map((door, k) => (
        <group
          key={k}
          position={[door.x, PLINTH_H + 1 + doorH / 2, door.z]}
        >
          {/* Kapak paneli */}
          <Box
            width={doorW}
            height={doorH}
            depth={TH}
            position={[0, 0, -TH / 2]}
            material={matDoor}
            edge={edge}
            shadingMode={shadingMode}
          />
          {/* Sol metal çerçeve */}
          <Box
            width={2}
            height={doorH}
            depth={2}
            position={[-doorW / 2 + 1, 0, 0]}
            material={matMetal}
            edge={edge}
            shadingMode={shadingMode}
          />
          {/* Sağ metal çerçeve */}
          <Box
            width={2}
            height={doorH}
            depth={2}
            position={[doorW / 2 - 1, 0, 0]}
            material={matMetal}
            edge={edge}
            shadingMode={shadingMode}
          />
        </group>
      ))}
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════
// TV Ünitesi (tv_base) — standart base davranışı
// Genellikle hasDoor=false, açık raflı.
// ═══════════════════════════════════════════════════════════════════
export function TvBase({
  module: mod,
  materialSet,
  shadingMode,
}: SpecialModuleProps) {
  const TH = mod.th;
  const Y = mod.legH;
  const bodyH = mod.h - mod.legH;
  const GAP = mod.doorGap || 0.2;
  const bodyDepth = calcBodyDepth(mod);
  const doorZ = bodyDepth;
  const variant = getDoorVariant(mod.key, mod.type);
  const selfHandle = isSelfHandle(mod.key);

  const doorCalc = useMemo(() => {
    if (!mod.hasDoor) return null;
    const doorH = bodyH - 2 * GAP;
    const doorY = Y + bodyH / 2;
    return { doorH, doorY };
  }, [mod.hasDoor, bodyH, GAP, Y]);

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
        <TvSingleDoor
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
      )}
    </group>
  );
}

interface TvDoorProps {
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

function TvSingleDoor({
  mod,
  materialSet,
  shadingMode,
  doorH,
  doorY,
  doorZ,
  gap,
  variant,
  selfHandle,
}: TvDoorProps) {
  const TH = mod.th;
  const doorW = mod.w - 2 * gap;
  const isRight = mod.hingeSide === 'right';
  const localX = isRight ? -doorW / 2 : doorW / 2;
  const hndX = isRight ? -doorW + 5 : doorW - 5;
  const hndY = doorH / 2 - 10;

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
          position={[hndX, hndY, TH]}
          rotationZ={0}
          materialSet={materialSet}
        />
      )}
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════
// Vestiyer / Ayakkabılık / Kule Makine — hasFullTopBottom gövde
// Generic modüller, standart kapak davranışı.
// ═══════════════════════════════════════════════════════════════════
export function GenericCabinet({
  module: mod,
  materialSet,
  shadingMode,
}: SpecialModuleProps) {
  const TH = mod.th;
  const Y = mod.legH;
  const bodyH = mod.h - mod.legH;
  const GAP = mod.doorGap || 0.2;
  const bodyDepth = calcBodyDepth(mod);
  const doorZ = bodyDepth;
  const variant = getDoorVariant(mod.key, mod.type);
  const selfHandle = isSelfHandle(mod.key);
  const needsLegs = mod.legH > 0 && mod.type !== 'sliding_wardrobe';

  const doorCalc = useMemo(() => {
    if (!mod.hasDoor) return null;
    if (selfHandle) {
      const extendedH = bodyH + 2.0;
      const doorH = extendedH - GAP;
      return { doorH, doorY: Y + bodyH - GAP - doorH / 2 };
    }
    const doorH = bodyH - 2 * GAP;
    return { doorH, doorY: Y + bodyH / 2 };
  }, [mod.hasDoor, selfHandle, bodyH, GAP, Y]);

  // Kulp Y: vestiyer ve shoe_rack base stilindedir
  const hndY = doorCalc ? doorCalc.doorH / 2 - 10 : 0;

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
        <GenericSingleDoor
          mod={mod}
          materialSet={materialSet}
          shadingMode={shadingMode}
          doorH={doorCalc.doorH}
          doorY={doorCalc.doorY}
          doorZ={doorZ}
          gap={GAP}
          variant={variant}
          selfHandle={selfHandle}
          hndY={hndY}
        />
      )}
    </group>
  );
}

interface GenericDoorProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  doorH: number;
  doorY: number;
  doorZ: number;
  gap: number;
  variant: ReturnType<typeof getDoorVariant>;
  selfHandle: boolean;
  hndY: number;
}

function GenericSingleDoor({
  mod,
  materialSet,
  shadingMode,
  doorH,
  doorY,
  doorZ,
  gap,
  variant,
  selfHandle,
  hndY,
}: GenericDoorProps) {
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
          position={[hndX, hndY, TH]}
          rotationZ={0}
          materialSet={materialSet}
        />
      )}
    </group>
  );
}
