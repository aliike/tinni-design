export const DEFAULT_SHEET_W = 210;
export const DEFAULT_SHEET_H = 280;
export const DEFAULT_KERF = 3;
export const NESTING_TRIM = 0.5;
export const MAX_HISTORY = 20;
export const DEFAULT_THICKNESS = 1.8;
export const DEFAULT_BACK_THICKNESS = 0.8;
export const DEFAULT_DOOR_GAP = 0.2;
export const DEFAULT_DOOR_COLOR = '#333333';
export const DEFAULT_LEG_HEIGHT = 10;
export const LEG_INSET = 7;
export const DEFAULT_EDGE_BAND_THICKNESS = 0.4;

/** 3D geometri sabitleri — orijinal kaynak satır 2058-2070 */
export const BACK_PANEL_OFFSET = 1;
export const PROFILE_VISIBLE = 3.0;
export const PROFILE_H = 5;
export const HANDLE_HEIGHT = 12;
export const HANDLE_DEPTH = 2.5;
export const HANDLE_RADIUS = 0.4;
export const LEG_RADIUS = 2;
export const LEG_SEGMENTS = 12;
export const SHELF_PIN_RADIUS = 0.25;
export const SHELF_PIN_SEGMENTS = 6;
export const L_PROFILE_VERTICAL_H = 4;
export const L_PROFILE_HORIZONTAL_D = 2;
export const L_PROFILE_THICKNESS = 0.2;
export const LEG_COLOR = 0x212529;

/** Materyal renk sabitleri — orijinal kaynak satır 2033-2056 */
export const MATERIAL_COLORS = {
  DOOR_DEFAULT: '#333333',
  // Wire mode
  WIRE_BODY: 0x000000,
  WIRE_METAL: 0x666666,
  // Solid mode
  SOLID_BODY: 0xeeeeee,
  SOLID_DOOR: 0xcccccc,
  SOLID_METAL: 0x999999,
  SOLID_GLASS: 0x222222,
  SOLID_MIRROR: 0xdddddd,
  // Render mode
  RENDER_BODY: 0xf5f5f5,
  RENDER_METAL: 0x455a64,
  RENDER_GLASS: 0x88ccff,
  RENDER_RAIL: 0x6c757d,
  RENDER_MIRROR: 0xffffff,
  RENDER_LED: 0xffffee,
  RENDER_LED_EMISSIVE: 0xffaa00,
  // Edge
  EDGE: 0x495057,
} as const;
