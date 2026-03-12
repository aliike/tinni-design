import { ModuleInstance } from '@/types/module';
import { CostConfig, CurrencyType, CostBreakdown } from '@/types/cost';
import { calculateModuleParts } from '@/lib/bom/parts-calculator';
import { getHardwareSummary } from './hardware-calculator';

/**
 * Cam m² hesapla — cam kapak tiplerinden.
 * Kaynak: satır 3604-3616
 */
function calculateGlassM2(modules: ModuleInstance[]): number {
  let totalGlassM2 = 0;
  for (const mod of modules) {
    if (mod.type.includes('glass') || mod.key.includes('cam')) {
      const gap = mod.doorGap || 0.2;
      const frameW = 6;
      const bodyH = mod.h - mod.legH;
      const isProfile = mod.type.includes('profile');

      let doorH: number;
      if (isProfile) {
        doorH = bodyH - 3.5 - (2 * gap);
      } else {
        doorH = bodyH - (2 * gap);
      }

      let doorW: number;
      if (mod.type.includes('double') || mod.w >= 70) {
        doorW = (mod.w / 2) - 2 * gap;
      } else {
        doorW = mod.w - (2 * gap);
      }

      const glassW = doorW - (2 * frameW);
      const glassH = doorH - (2 * frameW);
      const glassArea = glassW * glassH;
      const multiplier = (mod.type.includes('double') || mod.w >= 70) ? 2 : 1;
      totalGlassM2 += (glassArea * multiplier) / 10000;
    }
  }
  return totalGlassM2;
}

/**
 * Ayna m² hesapla — ayna kapak tiplerinden.
 * Kaynak: satır 3617-3626
 */
function calculateMirrorM2(modules: ModuleInstance[]): number {
  let totalMirrorM2 = 0;
  for (const mod of modules) {
    if (mod.type.includes('mirror') || mod.key.includes('ayna')) {
      const gap = mod.doorGap || 0.2;
      const bodyH = mod.h - mod.legH;
      const doorH = bodyH - (2 * gap) + 2;

      let doorW: number;
      if (mod.type.includes('double') || mod.type.includes('bath_mirror_double')) {
        doorW = (mod.w / 2) - 2 * gap;
      } else {
        doorW = mod.w - (2 * gap);
      }

      const mirrorArea = doorW * doorH;
      const multiplier = (mod.type.includes('double') || mod.type.includes('bath_mirror_double')) ? 2 : 1;
      totalMirrorM2 += (mirrorArea * multiplier) / 10000;
    }
  }
  return totalMirrorM2;
}

/**
 * Toplam MDF m² hesapla — tüm parçaların w * h * count / 10000 toplamı.
 * Kaynak: satır 3647
 */
function calculateTotalM2(modules: ModuleInstance[]): number {
  let totalM2 = 0;
  for (const mod of modules) {
    const parts = calculateModuleParts(mod);
    for (const p of parts) {
      totalM2 += (p.w * p.h * p.count) / 10000;
    }
  }
  return totalM2;
}

/**
 * Toplam maliyet hesaplama.
 * Kaynak: satır 3786-3795
 *
 * finalCostTL = (costMat + costGlass + costMirror + costHard) * (1 + labor/100)
 * Para birimi çevirimi: TL=1, USD=/usdRate, EUR=/eurRate
 */
export function calculateTotalCost(
  modules: ModuleInstance[],
  costConfig: CostConfig,
  currency: CurrencyType,
  usdRate: number,
  eurRate: number,
): CostBreakdown {
  const totalM2 = calculateTotalM2(modules);
  const totalGlassM2 = calculateGlassM2(modules);
  const totalMirrorM2 = calculateMirrorM2(modules);
  const hw = getHardwareSummary(modules);

  const mdfCost = totalM2 * costConfig.mdf;
  const glassCost = totalGlassM2 * costConfig.glass;
  const mirrorCost = totalMirrorM2 * costConfig.mirror;

  const hardwareCost =
    hw.hinge * costConfig.hinge +
    hw.handle * costConfig.handle +
    hw.leg * costConfig.leg +
    hw.mini * costConfig.mini +
    hw.pin * costConfig.pin +
    hw.screw * costConfig.screw +
    hw.rail * costConfig.rail +
    hw.strut * costConfig.strut +
    hw.profile * costConfig.profile +
    hw.led * costConfig.led +
    hw.hangerSet * costConfig.hangerSet;

  const subtotal = mdfCost + glassCost + mirrorCost + hardwareCost;
  const laborCost = subtotal * (costConfig.labor / 100);
  const totalTL = subtotal * (1 + costConfig.labor / 100);

  let rate = 1;
  if (currency === 'USD') rate = usdRate;
  if (currency === 'EUR') rate = eurRate;

  const total = totalTL / rate;

  return {
    mdfCost: mdfCost / rate,
    hardwareCost: hardwareCost / rate,
    glassCost: glassCost / rate,
    mirrorCost: mirrorCost / rate,
    laborCost: laborCost / rate,
    subtotal: subtotal / rate,
    total,
  };
}
