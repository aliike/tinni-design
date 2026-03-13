'use client';

/**
 * Çekmece modülü bileşeni.
 * Tipler: drawer, drawer_profile, base_drawer_door, base_profile_drawer_door, base_bottle
 *
 * Orijinal buildMesh():
 * - createDrawerUnit() satır 2274-2340
 * - base_drawer_door dalı satır 2342-2395
 * - drawer/bottle dalı satır 2396-2439
 *
 * Yapı:
 * - drawer/drawer_profile/base_bottle: N adet çekmece + gola profil(profile)
 * - base_drawer_door: üstte çekmece + altta kapak + gola profil(profile)
 */
import { useMemo } from 'react';
import type { ModuleInstance } from '@/types/module';
import type { MaterialSet, ShadingMode } from '@/types/three';
import type { DoorVariant } from './parts';
import {
  CabinetBody,
  Box,
  Door,
  Shelf,
  Handle,
  Leg,
  GolaProfil,
} from './parts';
import { getDoorVariant, calcBodyDepth } from './utils';
import {
  PROFILE_VISIBLE,
  PROFILE_H,
  DEFAULT_BACK_THICKNESS,
  BACK_PANEL_OFFSET,
} from '@/constants/defaults';

interface DrawerUnitProps {
  module: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
}

export function DrawerUnit({
  module: mod,
  materialSet,
  shadingMode,
}: DrawerUnitProps) {
  const TH = mod.th;
  const Y = mod.legH;
  const bodyH = mod.h - mod.legH;
  const GAP = mod.doorGap || 0.2;
  const isProfile = mod.type.includes('profile');
  const bodyDepth = calcBodyDepth(mod);
  const golaProfileZ = bodyDepth - 2.0;
  const variant = getDoorVariant(mod.key, mod.type);

  const isDrawerDoor =
    mod.type.includes('base_drawer_door') ||
    mod.type.includes('base_profile_drawer_door');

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

      {/* Gövde */}
      <CabinetBody
        module={mod}
        materialSet={materialSet}
        shadingMode={shadingMode}
        bodyDepth={bodyDepth}
        bodyH={bodyH}
        baseY={Y}
      />

      {isDrawerDoor ? (
        <DrawerDoorCombo
          mod={mod}
          materialSet={materialSet}
          shadingMode={shadingMode}
          bodyH={bodyH}
          bodyDepth={bodyDepth}
          baseY={Y}
          gap={GAP}
          isProfile={isProfile}
          golaProfileZ={golaProfileZ}
          variant={variant}
        />
      ) : (
        <PureDrawers
          mod={mod}
          materialSet={materialSet}
          shadingMode={shadingMode}
          bodyH={bodyH}
          bodyDepth={bodyDepth}
          baseY={Y}
          gap={GAP}
          isProfile={isProfile}
          golaProfileZ={golaProfileZ}
          variant={variant}
        />
      )}
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════
// Tek çekmece kutusu — createDrawerUnit() R3F karşılığı (satır 2274-2340)
// ═══════════════════════════════════════════════════════════════════
interface DrawerBoxProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  bodyDepth: number;
  bodyH: number;
  baseY: number;
  yPos: number;
  faceH: number;
  boxHOverride: number | null;
  isProfile: boolean;
  variant: DoorVariant;
  /** true ise drawerOpen alanını kullan (base_drawer_door üst çekmece) */
  separateOpen?: boolean;
}

function DrawerBox({
  mod,
  materialSet,
  shadingMode,
  bodyDepth,
  bodyH,
  baseY,
  yPos,
  faceH,
  boxHOverride,
  isProfile,
  variant,
  separateOpen = false,
}: DrawerBoxProps) {
  const TH = mod.th;
  const Y = baseY;
  const GAP = mod.doorGap || 0.2;
  const { body: matBody, rail: matRail, edge } = materialSet;

  const safeDepth = Math.min(
    mod.drawerBoxDepth,
    bodyDepth - (mod.hasBack ? 0.8 : 0) - 1.0,
  );
  const drawerFaceW = mod.w - 2 * GAP;

  // Açılma hesabı
  const openVal = useMemo(() => {
    if (separateOpen && mod.drawerOpen !== undefined) {
      return mod.drawerOpen / 100;
    }
    return Math.abs(mod.doorAngle) / (Math.PI / 2);
  }, [separateOpen, mod.drawerOpen, mod.doorAngle]);

  const slideZ = openVal * safeDepth;

  // Kutu yüksekliği hesabı
  const boxH = useMemo(() => {
    let h = boxHOverride ?? (isProfile ? faceH - 6.5 : faceH - 5);

    const modLimitTop = Y + bodyH - TH - 1.0;
    const modLimitBot = Y + TH + 1.5;
    const intendedTop = yPos + h / 2;
    const intendedBot = yPos - h / 2;

    if (intendedTop > modLimitTop) h -= intendedTop - modLimitTop;
    if (intendedBot < modLimitBot) h -= modLimitBot - intendedBot;
    if (h < 5) h = 5;
    return h;
  }, [boxHOverride, isProfile, faceH, yPos, Y, bodyH, TH]);

  const boxCenterZ = bodyDepth - safeDepth / 2;
  const RAIL_GAP = mod.railGap || 1.3;

  const constructionBottomOffset = 1.5;
  const constructionBottomTh = 0.8;
  const internalH = boxH - constructionBottomOffset - constructionBottomTh;

  const drawerSideXLeft = TH + RAIL_GAP + TH / 2;
  const drawerSideXRight = mod.w - (TH + RAIL_GAP + TH / 2);
  const innerWidth = mod.w - 2 * (TH + RAIL_GAP + TH);
  const bottomY =
    yPos - boxH / 2 + constructionBottomOffset + constructionBottomTh / 2;
  const internalCenterY = bottomY + constructionBottomTh / 2 + internalH / 2;
  const sideFrontFaceZ = boxCenterZ + safeDepth / 2;
  const blindFrontZ = sideFrontFaceZ - TH / 2;
  const sideRearFaceZ = boxCenterZ - safeDepth / 2;
  const backPanelZ = sideRearFaceZ + TH / 2;

  return (
    <group position={[0, 0, slideZ]}>
      {/* Çekmece cephesi */}
      <Door
        width={drawerFaceW}
        height={faceH}
        thickness={TH}
        position={[mod.w / 2, yPos, bodyDepth + TH / 2]}
        variant={variant}
        materialSet={materialSet}
        shadingMode={shadingMode}
      />

      {/* Kulp — profile'da yok */}
      {!isProfile && (
        <Handle
          position={[mod.w / 2, yPos, bodyDepth + TH]}
          rotationZ={Math.PI / 2}
          materialSet={materialSet}
        />
      )}

      {/* Sol yan */}
      <Box width={TH} height={boxH} depth={safeDepth} position={[drawerSideXLeft, yPos, boxCenterZ]} material={matBody} edge={edge} shadingMode={shadingMode} />
      {/* Sağ yan */}
      <Box width={TH} height={boxH} depth={safeDepth} position={[drawerSideXRight, yPos, boxCenterZ]} material={matBody} edge={edge} shadingMode={shadingMode} />
      {/* Taban */}
      <Box width={innerWidth + 1.6} height={constructionBottomTh} depth={safeDepth} position={[mod.w / 2, bottomY, boxCenterZ]} material={matBody} edge={edge} shadingMode={shadingMode} />
      {/* Ön iç panel */}
      <Box width={innerWidth} height={internalH} depth={TH} position={[mod.w / 2, internalCenterY, blindFrontZ]} material={matBody} edge={edge} shadingMode={shadingMode} />
      {/* Arka iç panel */}
      <Box width={innerWidth} height={internalH} depth={TH} position={[mod.w / 2, internalCenterY, backPanelZ]} material={matBody} edge={edge} shadingMode={shadingMode} />
      {/* Sol ray */}
      <Box width={1.0} height={4} depth={safeDepth} position={[TH + RAIL_GAP / 2, yPos, boxCenterZ]} material={matRail} edge={edge} shadingMode={shadingMode} />
      {/* Sağ ray */}
      <Box width={1.0} height={4} depth={safeDepth} position={[mod.w - TH - RAIL_GAP / 2, yPos, boxCenterZ]} material={matRail} edge={edge} shadingMode={shadingMode} />
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════
// Saf çekmece modülleri: drawer, drawer_profile, base_bottle
// Orijinal satır 2396-2439
// ═══════════════════════════════════════════════════════════════════
interface PureDrawersProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  bodyH: number;
  bodyDepth: number;
  baseY: number;
  gap: number;
  isProfile: boolean;
  golaProfileZ: number;
  variant: DoorVariant;
}

function PureDrawers({
  mod,
  materialSet,
  shadingMode,
  bodyH,
  bodyDepth,
  baseY,
  gap,
  isProfile,
  golaProfileZ,
  variant,
}: PureDrawersProps) {
  const TH = mod.th;
  const Y = baseY;
  const GAP = gap;

  const isBottle = mod.type === 'base_bottle';
  const dCount = isBottle ? 1 : Math.max(1, mod.drawers);

  const calc = useMemo(() => {
    let klapaH: number;
    if (isProfile) {
      const totalGap = dCount * PROFILE_VISIBLE;
      klapaH = (bodyH - totalGap - GAP) / dCount;
    } else {
      klapaH = (bodyH - (dCount + 1) * GAP) / dCount;
    }

    // Uniform box height hesabı
    const modLimitBot = Y + TH + 1.5;
    let uniformBoxH: number;

    if (isProfile) {
      const bottomDrawerTopY =
        Y + bodyH - (dCount - 1) * (klapaH + PROFILE_VISIBLE);
      const bottomCenterY =
        bottomDrawerTopY - PROFILE_VISIBLE - klapaH / 2;
      const maxH = 2 * (bottomCenterY - modLimitBot);
      uniformBoxH = Math.min(klapaH - 6.5, maxH);
    } else {
      const bottomCenterY = Y + GAP + klapaH / 2;
      const maxH = 2 * (bottomCenterY - modLimitBot);
      uniformBoxH = Math.min(klapaH - 3, maxH);
    }
    if (uniformBoxH < 5) uniformBoxH = 5;

    // Her çekmeceyi hesapla
    const drawers: { faceY: number; profilY?: number }[] = [];
    for (let i = 0; i < dCount; i++) {
      if (isProfile) {
        const topY = Y + bodyH - i * (klapaH + PROFILE_VISIBLE);
        drawers.push({
          faceY: topY - PROFILE_VISIBLE - klapaH / 2,
          profilY: topY - PROFILE_H / 2,
        });
      } else {
        drawers.push({
          faceY: Y + GAP + i * (klapaH + GAP) + klapaH / 2,
        });
      }
    }

    return { klapaH, uniformBoxH, drawers };
  }, [isProfile, dCount, bodyH, GAP, Y, TH]);

  return (
    <group>
      {calc.drawers.map((drawer, idx) => (
        <group key={idx}>
          {/* Gola L Profil */}
          {isProfile && drawer.profilY !== undefined && (
            <GolaProfil
              width={mod.w - 2 * TH}
              position={[mod.w / 2, drawer.profilY, golaProfileZ]}
              materialSet={materialSet}
              shadingMode={shadingMode}
            />
          )}
          {/* Çekmece */}
          <DrawerBox
            mod={mod}
            materialSet={materialSet}
            shadingMode={shadingMode}
            bodyDepth={bodyDepth}
            bodyH={bodyH}
            baseY={Y}
            yPos={drawer.faceY}
            faceH={calc.klapaH}
            boxHOverride={calc.uniformBoxH}
            isProfile={isProfile}
            variant={variant}
          />
        </group>
      ))}
    </group>
  );
}

// ═══════════════════════════════════════════════════════════════════
// Çekmece + Kapak Kombo: base_drawer_door, base_profile_drawer_door
// Orijinal satır 2342-2395
// Üstte bir çekmece, altta tek kapak (hingeSide ile açılır).
// ═══════════════════════════════════════════════════════════════════
interface DrawerDoorComboProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  bodyH: number;
  bodyDepth: number;
  baseY: number;
  gap: number;
  isProfile: boolean;
  golaProfileZ: number;
  variant: DoorVariant;
}

function DrawerDoorCombo({
  mod,
  materialSet,
  shadingMode,
  bodyH,
  bodyDepth,
  baseY,
  gap,
  isProfile,
  golaProfileZ,
  variant,
}: DrawerDoorComboProps) {
  const TH = mod.th;
  const Y = baseY;
  const GAP = gap;
  const drawerFaceH = mod.drawerH || 16;

  const calc = useMemo(() => {
    let drawerY: number;
    let doorH: number;
    let doorY: number;

    if (isProfile) {
      const topY = Y + bodyH - drawerFaceH / 2 - GAP;
      drawerY = topY - PROFILE_VISIBLE;
      doorH = bodyH - GAP - drawerFaceH - 2 * PROFILE_VISIBLE - GAP;
      doorY = Y + GAP + doorH / 2;
    } else {
      drawerY = Y + bodyH - GAP - drawerFaceH / 2;
      doorH = bodyH - 3 * GAP - drawerFaceH;
      doorY = Y + GAP + doorH / 2;
    }

    return { drawerY, doorH, doorY };
  }, [isProfile, Y, bodyH, drawerFaceH, GAP]);

  const doorW = mod.w - 2 * GAP;
  const isRight = mod.hingeSide === 'right';
  const localX = isRight ? -doorW / 2 : doorW / 2;

  // Kapak açma: hingeSide yönünde doorAngle
  const doorAngle = useMemo(() => {
    if (!mod.doorAngle) return 0;
    const dir = isRight ? 1 : -1;
    return dir * mod.doorAngle;
  }, [mod.doorAngle, isRight]);

  return (
    <group>
      {/* Gola profiller (profile mod) */}
      {isProfile && (
        <>
          {/* Üst profil */}
          <GolaProfil
            width={mod.w - 2 * TH}
            position={[mod.w / 2, Y + bodyH - PROFILE_H / 2, golaProfileZ]}
            materialSet={materialSet}
            shadingMode={shadingMode}
          />
          {/* Orta profil (çekmece ile kapak arası) */}
          <GolaProfil
            width={mod.w - 2 * TH}
            position={[
              mod.w / 2,
              Y + bodyH - GAP - drawerFaceH - PROFILE_VISIBLE - PROFILE_H / 2,
              golaProfileZ,
            ]}
            materialSet={materialSet}
            shadingMode={shadingMode}
          />
        </>
      )}

      {/* Üst çekmece */}
      <DrawerBox
        mod={mod}
        materialSet={materialSet}
        shadingMode={shadingMode}
        bodyDepth={bodyDepth}
        bodyH={bodyH}
        baseY={Y}
        yPos={calc.drawerY}
        faceH={drawerFaceH}
        boxHOverride={null}
        isProfile={isProfile}
        variant={variant}
        separateOpen
      />

      {/* Alt kapak (menteşeli) */}
      <group
        position={[isRight ? mod.w - GAP : GAP, calc.doorY, bodyDepth]}
        rotation={[0, doorAngle, 0]}
      >
        <Door
          width={doorW}
          height={calc.doorH}
          thickness={TH}
          position={[localX, 0, TH / 2]}
          variant={variant}
          materialSet={materialSet}
          shadingMode={shadingMode}
        />
        {/* Kulp — profile'da yok */}
        {!isProfile && (
          <Handle
            position={[
              isRight ? -doorW + 3.5 : doorW - 3.5,
              calc.doorH / 2 - 10,
              TH,
            ]}
            rotationZ={0}
            materialSet={materialSet}
          />
        )}
      </group>

      {/* Raflar (kapak bölgesinde) */}
      {mod.shelves > 0 && (
        <DrawerDoorShelves
          mod={mod}
          materialSet={materialSet}
          shadingMode={shadingMode}
          bodyDepth={bodyDepth}
          doorH={calc.doorH}
          baseY={Y}
          gap={GAP}
        />
      )}
    </group>
  );
}

// ── Çekmece+Kapak kombo modülünde alt bölge rafları ──
interface DrawerDoorShelvesProps {
  mod: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  bodyDepth: number;
  doorH: number;
  baseY: number;
  gap: number;
}

function DrawerDoorShelves({
  mod,
  materialSet,
  shadingMode,
  bodyDepth,
  doorH,
  baseY,
  gap,
}: DrawerDoorShelvesProps) {
  const TH = mod.th;
  const { body: matBody, edge } = materialSet;
  const shelfDepth = bodyDepth - BACK_PANEL_OFFSET - DEFAULT_BACK_THICKNESS - 2;
  const shelfZ = BACK_PANEL_OFFSET + DEFAULT_BACK_THICKNESS + shelfDepth / 2;

  const shelves = useMemo(() => {
    const result: number[] = [];
    for (let i = 1; i <= mod.shelves; i++) {
      result.push(baseY + gap + (doorH / (mod.shelves + 1)) * i);
    }
    return result;
  }, [mod.shelves, baseY, gap, doorH]);

  return (
    <group>
      {shelves.map((sy, idx) => (
        <Box
          key={idx}
          width={mod.w - 2 * TH - 0.2}
          height={TH}
          depth={shelfDepth}
          position={[mod.w / 2, sy, shelfZ]}
          material={matBody}
          edge={edge}
          shadingMode={shadingMode}
        />
      ))}
    </group>
  );
}
