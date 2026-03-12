import { ModuleInstance } from '@/types/module';
import { HardwareSummary } from '@/types/cost';

const HARDWARE_KEYS: (keyof HardwareSummary)[] = [
  'hinge', 'handle', 'leg', 'mini', 'pin', 'screw', 'rail', 'strut', 'profile', 'led', 'hangerSet',
];

function emptyHardware(): HardwareSummary {
  return { hinge: 0, handle: 0, leg: 0, mini: 0, pin: 0, screw: 0, rail: 0, strut: 0, profile: 0, led: 0, hangerSet: 0 };
}

export function getSingleModuleHardware(mod: ModuleInstance): HardwareSummary {
  const hw = emptyHardware();
  const bodyH = mod.h - mod.legH;
  const isWall = mod.type.includes('wall') || mod.type.includes('bath_wall') || mod.type.includes('bath_mirror');
  const isSelfHandle = mod.key.includes('kulplu') || mod.key.includes('banyo_kapak');

  if (isWall) hw.hangerSet += 2;

  if (mod.type.includes('drawer')) {
    hw.rail += Math.max(1, mod.drawers);
    if (!mod.type.includes('profile')) hw.handle += Math.max(1, mod.drawers);
  } else if (mod.type === 'base_bottle') {
    hw.rail += 1;
    hw.handle += 1;
  } else if (mod.type.includes('open') || mod.type.includes('shoe')) {
    if (mod.type.includes('shoe')) hw.handle += 1;
  } else if (
    mod.type.includes('double') ||
    mod.type.includes('bath_wall_2') ||
    mod.type.includes('base_double') ||
    mod.type === 'base_profile_double' ||
    mod.type === 'bath_base_double' ||
    (mod.type === 'base_sink' && mod.w >= 70) ||
    (mod.type === 'bath_base_sink' && mod.w >= 70) ||
    mod.type === 'bath_mirror_double'
  ) {
    hw.hinge += bodyH > 90 ? 6 : 4;
    if (!mod.type.includes('profile') && !isSelfHandle) hw.handle += 2;
    hw.pin += mod.shelves * 4;
  } else if (
    mod.type === 'wall_lift' ||
    mod.type === 'wall_double_lift' ||
    mod.type === 'wall_double_lift_glass' ||
    mod.type === 'tall_fridge_lift'
  ) {
    hw.hinge += 2;
    hw.handle += 1;
    hw.strut += 2;
  } else if (mod.type === 'tv_base') {
    hw.handle += 1;
    hw.hinge += 2;
  } else {
    hw.hinge += mod.h > 90 ? 3 : 2;
    if (!mod.type.includes('profile') && !isSelfHandle) hw.handle += 1;
    hw.pin += mod.shelves * 4;
  }

  // Profil hesabı
  if (mod.type.includes('profile')) {
    let profileCount = 1;
    if (mod.type.includes('drawer')) profileCount = Math.max(1, mod.drawers);
    const internalW = mod.w - (2 * mod.th);
    hw.profile += (internalW * profileCount) / 100;
  }

  // Ayak hesabı — wall, bath_open_shelf, sliding_wardrobe, tall_fridge_lift hariç
  if (
    mod.type !== 'sliding_wardrobe' &&
    !isWall &&
    !mod.type.includes('bath_open_shelf') &&
    !mod.type.includes('drawer') &&
    !mod.type.includes('shoe') &&
    mod.type !== 'tall_fridge_lift'
  ) {
    hw.leg += 4;
    if (mod.w > 100) hw.leg += 1;
  }
  if (mod.type.includes('drawer') || mod.type.includes('shoe')) {
    hw.leg += 4;
    if (mod.w > 100) hw.leg += 1;
  }

  // LED
  if (mod.hasLed) {
    hw.led += mod.w / 100;
  }

  // Minifix + vida
  hw.mini += 8;
  hw.screw += 20;

  return hw;
}

export function getHardwareSummary(modules: ModuleInstance[]): HardwareSummary {
  const totalHw = emptyHardware();
  for (const mod of modules) {
    const mHw = getSingleModuleHardware(mod);
    for (const k of HARDWARE_KEYS) {
      totalHw[k] += mHw[k];
    }
  }
  return totalHw;
}
