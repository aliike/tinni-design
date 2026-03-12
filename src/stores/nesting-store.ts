import { create } from 'zustand';
import {
  DEFAULT_SHEET_W,
  DEFAULT_SHEET_H,
  DEFAULT_KERF,
  DEFAULT_EDGE_BAND_THICKNESS,
  NESTING_TRIM,
} from '@/constants/defaults';

interface NestingState {
  sheetW: number;
  sheetH: number;
  kerf: number;
  trim: number;
  grainMode: boolean;
  edgeBandMode: boolean;
  edgeBandThickness: number;
  separateDoorsMode: boolean;

  setSheetSize: (w: number, h: number) => void;
  setKerf: (kerf: number) => void;
  toggleGrainMode: () => void;
  toggleEdgeBandMode: () => void;
  setEdgeBandThickness: (thickness: number) => void;
  toggleSeparateDoorsMode: () => void;
}

export const useNestingStore = create<NestingState>((set) => ({
  sheetW: DEFAULT_SHEET_W,
  sheetH: DEFAULT_SHEET_H,
  kerf: DEFAULT_KERF,
  trim: NESTING_TRIM,
  grainMode: false,
  edgeBandMode: false,
  edgeBandThickness: DEFAULT_EDGE_BAND_THICKNESS,
  separateDoorsMode: false,

  setSheetSize: (w: number, h: number) => set({ sheetW: w, sheetH: h }),
  setKerf: (kerf: number) => set({ kerf }),
  toggleGrainMode: () => set((s) => ({ grainMode: !s.grainMode })),
  toggleEdgeBandMode: () => set((s) => ({ edgeBandMode: !s.edgeBandMode })),
  setEdgeBandThickness: (thickness: number) => set({ edgeBandThickness: thickness }),
  toggleSeparateDoorsMode: () => set((s) => ({ separateDoorsMode: !s.separateDoorsMode })),
}));
