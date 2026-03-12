import { describe, it, expect } from 'vitest';
import { getSingleModuleHardware, getHardwareSummary } from '@/lib/cost/hardware-calculator';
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

describe('getSingleModuleHardware', () => {
  describe('alt_tek — base single door', () => {
    const hw = getSingleModuleHardware(createModule({
      key: 'alt_tek',
      type: 'base',
      w: 45,
      h: 72,
      shelves: 1,
      legH: 10,
      drawers: 0,
      hasDoor: true,
    }));

    it('hinge: 2', () => expect(hw.hinge).toBe(2));
    it('handle: 1', () => expect(hw.handle).toBe(1));
    it('leg: 4', () => expect(hw.leg).toBe(4));
    it('mini: 8', () => expect(hw.mini).toBe(8));
    it('pin: 4', () => expect(hw.pin).toBe(4));
  });

  describe('ust_std — wall cabinet', () => {
    const hw = getSingleModuleHardware(createModule({
      key: 'ust_std',
      type: 'wall',
      w: 60,
      h: 72,
      d: 35,
      shelves: 2,
      legH: 0,
      drawers: 0,
      hasDoor: true,
    }));

    it('hinge: 2', () => expect(hw.hinge).toBe(2));
    it('handle: 1', () => expect(hw.handle).toBe(1));
    it('leg: 0', () => expect(hw.leg).toBe(0));
    it('hangerSet: 2', () => expect(hw.hangerSet).toBe(2));
    it('pin: 8', () => expect(hw.pin).toBe(8));
  });

  describe('alt_kulpsuz_cek — drawer_profile', () => {
    const hw = getSingleModuleHardware(createModule({
      key: 'alt_kulpsuz_cek',
      type: 'drawer_profile',
      w: 60,
      h: 72,
      drawers: 3,
      hasDoor: false,
      legH: 10,
    }));

    it('rail: 3', () => expect(hw.rail).toBe(3));
    it('handle: 0 (profile type)', () => expect(hw.handle).toBe(0));
    it('profile > 0', () => expect(hw.profile).toBeGreaterThan(0));
    it('leg: 4', () => expect(hw.leg).toBe(4));
  });
});

describe('getHardwareSummary', () => {
  it('sums hardware of alt_tek + ust_std correctly', () => {
    const altTek = createModule({
      key: 'alt_tek',
      type: 'base',
      w: 45,
      h: 72,
      shelves: 1,
      legH: 10,
      drawers: 0,
      hasDoor: true,
    });
    const ustStd = createModule({
      key: 'ust_std',
      type: 'wall',
      w: 60,
      h: 72,
      d: 35,
      shelves: 2,
      legH: 0,
      drawers: 0,
      hasDoor: true,
    });

    const hwAlt = getSingleModuleHardware(altTek);
    const hwUst = getSingleModuleHardware(ustStd);
    const total = getHardwareSummary([altTek, ustStd]);

    expect(total.hinge).toBe(hwAlt.hinge + hwUst.hinge);
    expect(total.handle).toBe(hwAlt.handle + hwUst.handle);
    expect(total.leg).toBe(hwAlt.leg + hwUst.leg);
    expect(total.mini).toBe(hwAlt.mini + hwUst.mini);
    expect(total.pin).toBe(hwAlt.pin + hwUst.pin);
    expect(total.screw).toBe(hwAlt.screw + hwUst.screw);
    expect(total.hangerSet).toBe(hwAlt.hangerSet + hwUst.hangerSet);
  });
});
