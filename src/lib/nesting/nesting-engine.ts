import { NestingConfig, NestingPart, NestingResult, Sheet, PlacedPart, FreeRect } from '@/types/nesting';
import { splitFreeRects, rectFits } from './free-rect-split';

interface PlacementCandidate {
  x: number;
  y: number;
  w: number;
  h: number;
  rotated: boolean;
}

function createSheet(netW: number, netH: number, thickness: number, matType: string): Sheet {
  return {
    freeRects: [{ x: 0, y: 0, w: netW, h: netH }],
    used: [],
    thickness,
    matType,
  };
}

/**
 * Bir parçayı bir plakaya yerleştirmeyi dene.
 * Best-fit: en küçük min(fr.w - pw, fr.h - ph) skoru.
 * Kaynak: satır 3681-3728
 */
function tryPlaceOnSheet(
  sheet: Sheet,
  part: NestingPart,
  config: NestingConfig,
): PlacementCandidate | null {
  const kerfCM = config.kerf / 10;
  const wK = part.cutW + kerfCM;
  const hK = part.cutH + kerfCM;

  // separateDoorsMode matType kontrolü
  if (config.separateDoorsMode) {
    if (sheet.matType !== part.matType) return null;
  }

  // Rotasyon seçenekleri
  const allowedRotations: { w: number; h: number; rot: boolean }[] = [];
  const isSheetHorizontal = config.sheetW > config.sheetH;

  if (config.grainMode) {
    if (isSheetHorizontal) {
      if (part.cutH > part.cutW) {
        allowedRotations.push({ w: hK, h: wK, rot: true });
      } else {
        allowedRotations.push({ w: wK, h: hK, rot: false });
      }
    } else {
      if (part.cutW > part.cutH) {
        allowedRotations.push({ w: hK, h: wK, rot: true });
      } else {
        allowedRotations.push({ w: wK, h: hK, rot: false });
      }
    }
  } else {
    allowedRotations.push({ w: wK, h: hK, rot: false });
    allowedRotations.push({ w: hK, h: wK, rot: true });
  }

  // Best-fit seçimi
  let bestScore = Infinity;
  let best: PlacementCandidate | null = null;

  for (const rc of allowedRotations) {
    for (const fr of sheet.freeRects) {
      if (rectFits(fr, rc.w, rc.h)) {
        const score = Math.min(fr.w - rc.w, fr.h - rc.h);
        if (score < bestScore) {
          bestScore = score;
          best = { x: fr.x, y: fr.y, w: rc.w, h: rc.h, rotated: rc.rot };
        }
      }
    }
  }

  if (!best) return null;

  // Yerleştir ve serbest alanları güncelle
  sheet.used.push(best as PlacedPart);
  sheet.freeRects = splitFreeRects(sheet.freeRects, best);

  return best;
}

/**
 * Nesting algoritması — free rectangle split yöntemi.
 * Kaynak: satır 3583-3800 (calcNestingTargets)
 *
 * 1. Net plaka boyutlarını hesapla (trim çıkar)
 * 2. Sığmayan parçaları tespit et
 * 3. Parçaları büyükten küçüğe sırala
 * 4. Her parçayı mevcut plakaya yerleştir, sığmazsa yeni plaka aç
 * 5. separateDoorsMode aktifse matType eşleşmesi kontrol et
 */
export function runNesting(parts: NestingPart[], config: NestingConfig): NestingResult {
  const netSheetW = config.sheetW - (config.trim * 2);
  const netSheetH = config.sheetH - (config.trim * 2);

  // Sığmayan parçaları tespit et
  const errorParts: string[] = [];
  const fittingParts: NestingPart[] = [];

  for (const p of parts) {
    const fits =
      (p.cutW <= netSheetW && p.cutH <= netSheetH) ||
      (p.cutH <= netSheetW && p.cutW <= netSheetH);
    if (!fits) {
      errorParts.push(`${p.name} ${(p.h * 10).toFixed(0)}x${(p.w * 10).toFixed(0)}mm`);
    } else {
      fittingParts.push(p);
    }
  }

  // Büyükten küçüğe sırala (alan bazlı)
  fittingParts.sort((a, b) => (b.cutW * b.cutH) - (a.cutW * a.cutH));

  const sheets: Sheet[] = [];
  const placedParts: PlacedPart[] = [];

  for (const p of fittingParts) {
    let placed: PlacementCandidate | null = null;
    let placedSheetIndex = -1;

    // Mevcut plakalarda yer ara
    for (let si = 0; si < sheets.length && !placed; si++) {
      let typeMatch = true;
      if (config.separateDoorsMode) {
        typeMatch = sheets[si].matType === p.matType;
      }

      if (sheets[si].thickness === p.th && typeMatch) {
        placed = tryPlaceOnSheet(sheets[si], p, config);
        if (placed) {
          placedSheetIndex = si;
        }
      }
    }

    // Mevcut plakaya sığmadı — yeni plaka aç
    if (!placed) {
      const sheetTypeToCreate = config.separateDoorsMode ? p.matType : 'BODY';
      const sh = createSheet(netSheetW, netSheetH, p.th, sheetTypeToCreate);
      placed = tryPlaceOnSheet(sh, p, config);
      if (placed) {
        placedSheetIndex = sheets.length;
        sheets.push(sh);
      }
    }

    if (placed) {
      placedParts.push({
        ...p,
        x: placed.x,
        y: placed.y,
        sheetIndex: placedSheetIndex,
        rotated: placed.rotated,
      });
    }
  }

  return {
    sheets,
    placedParts,
    totalSheets: Math.max(1, sheets.length),
    hasError: errorParts.length > 0,
    errorParts,
  };
}
