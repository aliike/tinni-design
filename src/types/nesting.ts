/**
 * Nesting (MDF kesim optimizasyonu) tip tanımları.
 * Kaynak: docs/original/tinni_studio_master_L_kitchen.html satır 3583-3800
 */

export interface NestingPart {
  name: string;
  w: number;
  h: number;
  cutW: number;
  cutH: number;
  th: number;
  moduleId: number;
  matType: string;
}

export interface FreeRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlacedPart extends NestingPart {
  x: number;
  y: number;
  sheetIndex: number;
  rotated: boolean;
}

export interface Sheet {
  freeRects: FreeRect[];
  used: PlacedPart[];
  thickness: number;
  matType: string;
}

export interface NestingConfig {
  sheetW: number;
  sheetH: number;
  kerf: number;
  trim: number;
  grainMode: boolean;
  edgeBandMode: boolean;
  edgeBandThickness: number;
  separateDoorsMode: boolean;
}

export interface NestingResult {
  sheets: Sheet[];
  placedParts: PlacedPart[];
  totalSheets: number;
  hasError: boolean;
  errorParts: string[];
}
