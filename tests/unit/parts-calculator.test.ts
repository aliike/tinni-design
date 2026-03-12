import { describe, it, expect } from 'vitest';
import { calculateModuleParts, PartItem } from '@/lib/bom/parts-calculator';
import { ModuleInstance } from '@/types/module';

function createModule(overrides: Partial<ModuleInstance>): ModuleInstance {
  return {
    id: 1,
    key: 'test',
    visibleLabel: 'M1',
    type: 'base',
    w: 45,
    h: 72,
    d: 56,
    th: 1.8,
    shelves: 0,
    drawers: 0,
    drawerBoxDepth: 51,
    hanger: 0,
    hasBack: true,
    hasDoor: true,
    hasLed: false,
    x: 0,
    y: 0,
    z: 0,
    legH: 10,
    rotation: 0,
    doorAngle: 0,
    doorColor: '#333333',
    hingeSide: 'left',
    doorGap: 0.2,
    drawerH: 16,
    fridgeDoorH: 45,
    drawerOpen: 0,
    railGap: 1.3,
    ...overrides,
  };
}

function findPart(parts: PartItem[], nameIncludes: string): PartItem | undefined {
  return parts.find((p) => p.name.includes(nameIncludes));
}

describe('calculateModuleParts', () => {
  describe('alt_tek — base single door', () => {
    const mod = createModule({
      key: 'alt_tek',
      type: 'base',
      w: 45,
      h: 72,
      d: 56,
      shelves: 1,
      hasBack: true,
      hasDoor: true,
      legH: 10,
      drawers: 0,
    });
    const parts = calculateModuleParts(mod);

    it('YAN count=2', () => {
      expect(findPart(parts, 'YAN')?.count).toBe(2);
    });

    it('ALT TABLA count=1', () => {
      expect(findPart(parts, 'ALT TABLA')?.count).toBe(1);
    });

    it('UST KAYIT count=2', () => {
      expect(findPart(parts, 'UST KAYIT')?.count).toBe(2);
    });

    it('ARKALIK count=1, th=0.8', () => {
      const back = findPart(parts, 'ARKALIK');
      expect(back?.count).toBe(1);
      expect(back?.th).toBe(0.8);
    });

    it('KAPAK count=1', () => {
      expect(findPart(parts, 'KAPAK')?.count).toBe(1);
    });

    it('RAF count=1', () => {
      expect(findPart(parts, 'RAF')?.count).toBe(1);
    });
  });

  describe('ust_std — wall cabinet', () => {
    const mod = createModule({
      key: 'ust_std',
      type: 'wall',
      w: 60,
      h: 72,
      d: 35,
      shelves: 2,
      hasBack: true,
      hasDoor: true,
      legH: 0,
      drawers: 0,
    });
    const parts = calculateModuleParts(mod);

    it('YAN count=2', () => {
      expect(findPart(parts, 'YAN')?.count).toBe(2);
    });

    it('ALT/UST count=2', () => {
      expect(findPart(parts, 'ALT/UST')?.count).toBe(2);
    });

    it('ARKALIK count=1', () => {
      expect(findPart(parts, 'ARKALIK')?.count).toBe(1);
    });

    it('KAPAK count=1', () => {
      expect(findPart(parts, 'KAPAK')?.count).toBe(1);
    });

    it('RAF count=2', () => {
      expect(findPart(parts, 'RAF')?.count).toBe(2);
    });
  });

  describe('alt_cek — drawer unit', () => {
    const mod = createModule({
      key: 'alt_cek',
      type: 'drawer',
      w: 60,
      h: 72,
      d: 56,
      shelves: 0,
      drawers: 3,
      hasBack: true,
      hasDoor: false,
      legH: 10,
    });
    const parts = calculateModuleParts(mod);

    it('YAN count=2', () => {
      expect(findPart(parts, 'YAN')?.count).toBe(2);
    });

    it('toplam parça sayısı > 5 (çekmece kutu parçaları dahil)', () => {
      expect(parts.length).toBeGreaterThan(5);
    });
  });
});
