import { FreeRect } from '@/types/nesting';

/**
 * Dikdörtgenin serbest alana sığıp sığmadığını kontrol et.
 * Kaynak: satır 3668
 */
export function rectFits(free: FreeRect, w: number, h: number): boolean {
  return w <= free.w && h <= free.h;
}

/**
 * Yerleştirilen parçaya göre serbest dikdörtgenleri böl.
 * Maximal rectangles yöntemi — yatay ve dikey bölme.
 * Kaynak: satır 3669-3679
 */
export function splitFreeRects(
  freeRects: FreeRect[],
  placed: { x: number; y: number; w: number; h: number },
): FreeRect[] {
  const res: FreeRect[] = [];

  for (const fr of freeRects) {
    // Çakışma yok — olduğu gibi tut
    if (
      placed.x >= fr.x + fr.w ||
      placed.x + placed.w <= fr.x ||
      placed.y >= fr.y + fr.h ||
      placed.y + placed.h <= fr.y
    ) {
      res.push(fr);
      continue;
    }

    // Üst parça (placed'ın üstünde kalan)
    if (placed.y > fr.y) {
      const r: FreeRect = { x: fr.x, y: fr.y, w: fr.w, h: placed.y - fr.y };
      if (r.w > 0 && r.h > 0) res.push(r);
    }

    // Alt parça (placed'ın altında kalan)
    if (placed.y + placed.h < fr.y + fr.h) {
      const r: FreeRect = {
        x: fr.x,
        y: placed.y + placed.h,
        w: fr.w,
        h: (fr.y + fr.h) - (placed.y + placed.h),
      };
      if (r.w > 0 && r.h > 0) res.push(r);
    }

    // Sol parça (çakışma bölgesinde, placed'ın solunda kalan)
    if (placed.x > fr.x) {
      const y1 = Math.max(fr.y, placed.y);
      const y2 = Math.min(fr.y + fr.h, placed.y + placed.h);
      const h = y2 - y1;
      const r: FreeRect = { x: fr.x, y: y1, w: placed.x - fr.x, h };
      if (r.w > 0 && r.h > 0) res.push(r);
    }

    // Sağ parça (çakışma bölgesinde, placed'ın sağında kalan)
    if (placed.x + placed.w < fr.x + fr.w) {
      const y1 = Math.max(fr.y, placed.y);
      const y2 = Math.min(fr.y + fr.h, placed.y + placed.h);
      const h = y2 - y1;
      const r: FreeRect = {
        x: placed.x + placed.w,
        y: y1,
        w: (fr.x + fr.w) - (placed.x + placed.w),
        h,
      };
      if (r.w > 0 && r.h > 0) res.push(r);
    }
  }

  return res;
}
