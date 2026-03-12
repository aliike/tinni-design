import { describe, it, expect } from 'vitest';
import { runNesting } from '@/lib/nesting/nesting-engine';
import { NestingConfig, NestingPart } from '@/types/nesting';

function createConfig(overrides: Partial<NestingConfig> = {}): NestingConfig {
  return {
    sheetW: 210,
    sheetH: 280,
    kerf: 3,
    trim: 0.5,
    grainMode: false,
    edgeBandMode: false,
    edgeBandThickness: 0,
    separateDoorsMode: false,
    ...overrides,
  };
}

function createPart(overrides: Partial<NestingPart> = {}): NestingPart {
  return {
    name: 'P1',
    w: 40,
    h: 60,
    cutW: 40,
    cutH: 60,
    th: 1.8,
    moduleId: 1,
    matType: 'BODY',
    ...overrides,
  };
}

describe('runNesting', () => {
  describe('basit yerleştirme — 3 parça, 1 plaka', () => {
    const parts: NestingPart[] = [
      createPart({ name: 'P1', w: 40, h: 60, cutW: 40, cutH: 60 }),
      createPart({ name: 'P2', w: 30, h: 50, cutW: 30, cutH: 50 }),
      createPart({ name: 'P3', w: 45, h: 70, cutW: 45, cutH: 70 }),
    ];
    const result = runNesting(parts, createConfig());

    it('hasError: false', () => {
      expect(result.hasError).toBe(false);
    });

    it('totalSheets: 1', () => {
      expect(result.totalSheets).toBe(1);
    });

    it('tüm parçalar yerleştirilmiş', () => {
      expect(result.placedParts.length).toBe(3);
    });
  });

  describe('plaka taşması — 10 büyük parça', () => {
    const parts: NestingPart[] = Array.from({ length: 10 }, (_, i) =>
      createPart({ name: `BIG-${i}`, w: 100, h: 130, cutW: 100, cutH: 130 }),
    );
    const result = runNesting(parts, createConfig());

    it('totalSheets > 1', () => {
      expect(result.totalSheets).toBeGreaterThan(1);
    });

    it('tüm parçalar yerleştirilmiş', () => {
      expect(result.placedParts.length).toBe(10);
    });
  });

  describe('sığmayan parça', () => {
    const parts: NestingPart[] = [
      createPart({ name: 'HUGE', w: 220, h: 300, cutW: 220, cutH: 300 }),
    ];
    const result = runNesting(parts, createConfig());

    it('hasError: true', () => {
      expect(result.hasError).toBe(true);
    });

    it('errorParts listesinde en az 1 parça', () => {
      expect(result.errorParts.length).toBeGreaterThan(0);
    });

    it('yerleştirilen parça yok', () => {
      expect(result.placedParts.length).toBe(0);
    });
  });

  describe('grain mode — rotasyon kısıtlaması', () => {
    // Dikey plaka (280 > 210), cutW > cutH → rotated olmalı
    const parts: NestingPart[] = [
      createPart({ name: 'WIDE', w: 80, h: 40, cutW: 80, cutH: 40 }),
    ];
    const config = createConfig({ grainMode: true });
    const result = runNesting(parts, config);

    it('parça yerleştirilmiş', () => {
      expect(result.placedParts.length).toBe(1);
    });

    it('dikey plakada geniş parça döndürülmüş (cutW > cutH)', () => {
      expect(result.placedParts[0].rotated).toBe(true);
    });
  });

  describe('grain mode — rotasyon gerekmez', () => {
    // Dikey plaka (280 > 210), cutW <= cutH → rotated olmamalı
    const parts: NestingPart[] = [
      createPart({ name: 'TALL', w: 40, h: 80, cutW: 40, cutH: 80 }),
    ];
    const config = createConfig({ grainMode: true });
    const result = runNesting(parts, config);

    it('parça döndürülmemiş (cutW <= cutH)', () => {
      expect(result.placedParts[0].rotated).toBe(false);
    });
  });

  describe('separate doors mode — farklı matType farklı plakada', () => {
    const parts: NestingPart[] = [
      createPart({ name: 'BODY-1', cutW: 40, cutH: 60, matType: 'BODY' }),
      createPart({ name: 'BODY-2', cutW: 35, cutH: 50, matType: 'BODY' }),
      createPart({ name: 'DOOR-1', cutW: 40, cutH: 60, matType: 'DOOR' }),
      createPart({ name: 'DOOR-2', cutW: 35, cutH: 50, matType: 'DOOR' }),
    ];
    const config = createConfig({ separateDoorsMode: true });
    const result = runNesting(parts, config);

    it('en az 2 plaka (BODY ve DOOR ayrı)', () => {
      expect(result.totalSheets).toBeGreaterThanOrEqual(2);
    });

    it('BODY parçaları aynı plakada', () => {
      const bodyParts = result.placedParts.filter((p) => p.matType === 'BODY');
      const bodySheets = new Set(bodyParts.map((p) => p.sheetIndex));
      expect(bodySheets.size).toBe(1);
    });

    it('DOOR parçaları aynı plakada', () => {
      const doorParts = result.placedParts.filter((p) => p.matType === 'DOOR');
      const doorSheets = new Set(doorParts.map((p) => p.sheetIndex));
      expect(doorSheets.size).toBe(1);
    });

    it('BODY ve DOOR farklı plakalarda', () => {
      const bodySheet = result.placedParts.find((p) => p.matType === 'BODY')!.sheetIndex;
      const doorSheet = result.placedParts.find((p) => p.matType === 'DOOR')!.sheetIndex;
      expect(bodySheet).not.toBe(doorSheet);
    });
  });
});
