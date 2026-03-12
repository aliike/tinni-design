import { ModuleInstance } from '@/types/module';
import { DEFAULT_BACK_THICKNESS } from '@/constants/defaults';

export interface PartItem {
  name: string;
  count: number;
  w: number;
  h: number;
  th: number;
}

export function calculateModuleParts(mod: ModuleInstance): PartItem[] {
  const parts: PartItem[] = [];
  const bodyTH = mod.th;
  const backTH = DEFAULT_BACK_THICKNESS;
  const bodyH = mod.h - mod.legH;
  const isProfile = mod.type.includes('profile');

  const PROFILE_VISIBLE = 3.0;
  const GAP = mod.doorGap || 0.2;

  const isSelfHandle = mod.key.includes('kulplu') || mod.key.includes('banyo_kapak');
  const isBanyoWall = mod.type.includes('bath_wall') || mod.key.includes('banyo_kapak');

  let bodyDepth = mod.d;
  if (mod.hasDoor && !mod.type.includes('sliding') && !mod.type.includes('drawer') && mod.type !== 'base_bottle') {
    bodyDepth = mod.d - bodyTH;
  }
  if (mod.type.includes('drawer') || mod.type === 'base_bottle') {
    bodyDepth = mod.d - bodyTH;
  }

  const add = (rawName: string, count: number, w: number, h: number, specificTH?: number): void => {
    const th = specificTH || bodyTH;
    const finalName = mod.visibleLabel ? `${mod.visibleLabel}-${rawName}` : rawName;
    parts.push({ name: finalName, count, w, h, th });
  };

  if (mod.type === 'sliding_wardrobe') {
    const PlinthH = 8;
    const TopBeamH = 8;
    const RailH = 4;
    const doorCount = mod.w > 240 ? 3 : 2;
    const doorH = mod.h - PlinthH - TopBeamH - RailH + 4;
    const doorW = (mod.w - 2 * bodyTH + 5) / doorCount;
    const internalH = mod.h - PlinthH - TopBeamH - 2 * bodyTH;
    add('YAN', 2, mod.d, mod.h - PlinthH);
    add('ALT/UST', 2, mod.w - 2 * bodyTH, mod.d);
    if (mod.hasBack) add('ARKALIK', 1, mod.w - 2 * bodyTH, internalH, backTH);
    add('DIKME', doorCount - 1, mod.d - 10, internalH);
    add('KAPAK', doorCount, doorW, doorH);
    add('RAF', mod.shelves + 1, mod.w / doorCount, mod.d - 10);
  } else if (mod.type === 'tall_fridge_lift') {
    const sideH = mod.h;
    const topH = mod.fridgeDoorH || 45;
    add('YAN (Tam Boy)', 2, bodyDepth, sideH);
    add('UST TABLA', 1, mod.w - 2 * bodyTH, bodyDepth);
    add('ARA RAF (Buzdolabı Üstü)', 1, mod.w - 2 * bodyTH, bodyDepth);
    if (mod.hasBack) {
      const backH = topH - bodyTH;
      add('ARKALIK (Üst)', 1, mod.w - 2 * bodyTH + 1.6, backH + 1.6, backTH);
    }
    const doorH = topH - GAP;
    add('KAPAK (Kalkar)', 1, mod.w - 2 * GAP, doorH);
  } else {
    // Genel modüller
    add('YAN', 2, bodyDepth, bodyH);

    if (isBanyoWall || mod.type.includes('bath_mirror') || mod.type.includes('bath_open_shelf')) {
      add('ALT TABLA', 1, mod.w - 2 * bodyTH, bodyDepth);
      add('UST TABLA', 1, mod.w - 2 * bodyTH, bodyDepth);
    } else if (isProfile) {
      add('ALT TABLA', 1, mod.w - 2 * bodyTH, bodyDepth);
      add('UST KAYIT (Arka)', 1, mod.w - 2 * bodyTH, 10);
      add('UST KAYIT (On)', 1, mod.w - 2 * bodyTH, 10);
    } else if (mod.type.includes('wall') || mod.type.includes('tall')) {
      add('ALT/UST', 2, mod.w - 2 * bodyTH, bodyDepth);
    } else {
      add('ALT TABLA', 1, mod.w - 2 * bodyTH, bodyDepth);
      add('UST KAYIT', 2, mod.w - 2 * bodyTH, 10);
    }

    if (mod.hasBack) {
      const backW = (mod.w - 2 * bodyTH) + 1.6;
      const backH = (bodyH - 2 * bodyTH) + 1.6;
      add('ARKALIK', 1, backW, backH, backTH);
    }

    const addDrawerParts = (faceH: number, count: number, _isBaseDrawerDoor: boolean = false): void => {
      const klapaW = mod.w - (2 * GAP);
      const boxDepth = Math.min(mod.drawerBoxDepth, bodyDepth - (mod.hasBack ? 0.8 : 0) - 1.0);

      let nominalBoxH: number;
      const legH = mod.legH;
      const startY = legH;

      const modLimitBot = startY + bodyTH + 1.5;

      if (isProfile) {
        const targetH = faceH - 6.5;
        const bottomCenterY = startY + GAP + (faceH / 2);
        const maxPossibleH = 2 * (bottomCenterY - modLimitBot);
        nominalBoxH = Math.min(targetH, maxPossibleH);
      } else {
        const bottomCenterY = startY + GAP + (faceH / 2);
        const maxPossibleH = 2 * (bottomCenterY - modLimitBot);
        nominalBoxH = Math.min(faceH - 2.8, maxPossibleH);
      }

      if (nominalBoxH < 5) nominalBoxH = 5;

      const RAIL_GAP = mod.railGap || 1.3;
      const innerWidthBetweenSides = mod.w - 2 * bodyTH - 2 * RAIL_GAP - 2 * bodyTH;
      const constructionBottomOffset = 1.5;
      const constructionBottomTh = 0.8;
      const internalFrontH = nominalBoxH - constructionBottomOffset - constructionBottomTh;

      add('CEKMECE KAPAK', count, klapaW, faceH);
      add('CEKMECE YANI', count * 2, boxDepth, nominalBoxH);
      add('CEKMECE ARKASI', count, innerWidthBetweenSides, internalFrontH, bodyTH);
      add('KOR KLAPA', count, innerWidthBetweenSides, internalFrontH);

      const bottomWidth = innerWidthBetweenSides + 1.6;
      const bottomDepth = boxDepth;
      add('CEKMECE TABANI', count, bottomWidth, bottomDepth, 0.8);
    };

    if (mod.type.includes('base_drawer_door') || mod.type.includes('base_profile_drawer_door')) {
      const faceH = mod.drawerH || 16;
      addDrawerParts(faceH, 1, true);

      let doorH: number;
      if (isProfile) {
        doorH = bodyH - GAP - faceH - (2 * PROFILE_VISIBLE) - GAP;
      } else {
        doorH = bodyH - (3 * GAP) - faceH;
      }
      const doorW = mod.w - (2 * GAP);
      add('KAPAK', 1, doorW, doorH);
      if (mod.shelves > 0) add('RAF', mod.shelves, mod.w - 2 * bodyTH - 0.2, bodyDepth - 5);
    } else if (mod.type.includes('drawer') || mod.type === 'drawer_profile' || mod.type === 'base_bottle') {
      const isBottle = mod.type === 'base_bottle';
      const dCount = isBottle ? 1 : Math.max(1, mod.drawers);
      let klapaH: number;

      if (isProfile) {
        const totalGap = dCount * PROFILE_VISIBLE;
        klapaH = (bodyH - totalGap - GAP) / dCount;
      } else {
        klapaH = (bodyH - (dCount + 1) * GAP) / dCount;
      }
      addDrawerParts(klapaH, dCount, false);
    } else if (mod.hasDoor && !mod.type.includes('open')) {
      if (mod.type.includes('lift')) {
        const liftCount = 2;
        const doorH = (bodyH / liftCount) - GAP;
        add('KAPAK (Kalkar)', liftCount, mod.w - 2 * GAP, doorH);
      } else {
        let doorH: number;
        const isBanyo = mod.key.includes('banyo') || mod.type.includes('bath');
        if (isProfile) {
          doorH = bodyH - PROFILE_VISIBLE - (2 * GAP);
        } else {
          doorH = bodyH - (2 * GAP);
          if (isBanyo) doorH += 2;
        }
        if (
          mod.type.includes('double') ||
          mod.type.includes('base_profile_double') ||
          mod.type.includes('bath_wall_2') ||
          mod.type.includes('bath_base_double') ||
          mod.type === 'base_double' ||
          mod.key.includes('cift') ||
          mod.type === 'bath_mirror_double'
        ) {
          const dW = (mod.w / 2) - GAP;
          add('KAPAK', 2, dW, doorH);
        } else {
          add('KAPAK', 1, mod.w - 2 * GAP, doorH);
        }
      }
      if (mod.shelves > 0) add('RAF', mod.shelves, mod.w - 2 * bodyTH - 0.2, bodyDepth - 5);
    }
  }

  return parts;
}
