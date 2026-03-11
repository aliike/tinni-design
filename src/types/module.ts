/**
 * Tüm modül tip tanımları.
 * Kaynak: docs/original/tinni_studio_master_L_kitchen.html
 */

// LIBRARY + addModule içinde referans verilen tüm type değerleri
export type ModuleType =
  // Alt Dolaplar
  | 'base'
  | 'base_double'
  | 'drawer'
  | 'base_drawer_door'
  | 'base_bottle'
  | 'base_profile'
  | 'base_profile_double'
  | 'drawer_profile'
  | 'base_profile_drawer_door'
  | 'base_sink'
  // Üst Dolaplar
  | 'wall'
  | 'wall_double'
  | 'wall_glass'
  | 'wall_double_glass'
  | 'wall_lift'
  | 'wall_double_lift'
  | 'wall_double_lift_glass'
  // Boy Dolaplar
  | 'tall'
  | 'tall_fridge_lift'
  // Banyo
  | 'bath_base_sink'
  | 'bath_base_double'
  | 'bath_wall_1'
  | 'bath_wall_2'
  | 'bath_mirror_single'
  | 'bath_mirror_double'
  | 'bath_open_shelf'
  | 'bath_laundry'
  // TV
  | 'tv_base'
  // Özel
  | 'sliding_wardrobe'
  | 'vestiyer'
  | 'tower_machine'
  | 'shoe_rack';

export interface ModuleDefinition {
  name: string;
  name_en: string;
  code: string;
  type: ModuleType;
  w: number;
  h: number;
  d: number;
  shelves: number;
  drawers: number;
  img: string;
}

export interface ModuleInstance {
  id: number;
  key: string;
  visibleLabel: string;
  type: ModuleType;
  w: number;
  h: number;
  d: number;
  th: number;
  shelves: number;
  drawers: number;
  drawerBoxDepth: number;
  hanger: number;
  hasBack: boolean;
  hasDoor: boolean;
  hasLed: boolean;
  x: number;
  y: number;
  z: number;
  legH: number;
  rotation: number;
  doorAngle: number;
  doorColor: string;
  hingeSide: string;
  doorGap: number;
  drawerH: number;
  fridgeDoorH: number;
  drawerOpen: number;
  railGap: number;
}
