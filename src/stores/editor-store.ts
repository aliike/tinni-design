import { create } from 'zustand';
import { ModuleInstance, ModuleType } from '@/types/module';
import { ModuleDefinition } from '@/types/module';
import { LIBRARY } from '@/constants/library';
import type { ShadingMode } from '@/types/three';

export type { ShadingMode };

interface EditorState {
  modules: ModuleInstance[];
  selectedId: number | null;
  shadingMode: ShadingMode;
  globalModuleLabelCount: number;

  addModule: (key: string) => void;
  updateModule: (id: number, changes: Partial<ModuleInstance>) => void;
  deleteModule: (id: number) => void;
  selectModule: (id: number) => void;
  deselect: () => void;
  copyModule: (id: number) => void;
  setShadingMode: (mode: ShadingMode) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  modules: [],
  selectedId: null,
  shadingMode: 'render',
  globalModuleLabelCount: 1,

  addModule: (key: string) => {
    const data = LIBRARY[key] as ModuleDefinition | undefined;
    if (!data) return;

    const state = get();
    const id = Date.now() + Math.random();
    const labelID = state.globalModuleLabelCount;
    const labelCode = 'M' + labelID;

    let nextX = 0;
    if (state.modules.length > 0) {
      const lastMod = state.modules[state.modules.length - 1];
      nextX = lastMod.x + lastMod.w;
    }

    const isWall =
      data.type.includes('wall') ||
      data.type.includes('bath_wall') ||
      data.type.includes('bath_mirror') ||
      data.type === 'bath_open_shelf';
    const isVestiyer = data.type.includes('vestiyer') || data.type === 'sliding_wardrobe';

    const zeroLegTypes =
      isWall ||
      data.type.includes('bath_open') ||
      data.type === 'bath_laundry' ||
      data.type === 'bath_base_sink' ||
      data.type === 'bath_base_double' ||
      data.type === 'tower_machine' ||
      isVestiyer ||
      data.type.includes('shoe') ||
      data.type === 'tv_base';

    let legH = zeroLegTypes ? 0 : 10;

    // Post-creation legH overrides (satır 2009-2012)
    if (data.type === 'tower_machine') legH = 10;
    if (data.type === 'bath_base_sink' || data.type === 'bath_laundry' || data.type === 'bath_base_double') legH = 10;
    if (isVestiyer || data.type.includes('shoe')) legH = 10;
    if (data.type === 'tv_base') legH = 10;
    if (data.type === 'tall_fridge_lift') legH = 0;

    let hasDoor = true;
    if (key === 'banyo_raf_mod') hasDoor = false;
    if (
      data.type.includes('drawer') &&
      !data.type.includes('base_drawer_door') &&
      !data.type.includes('base_profile_drawer_door')
    ) {
      hasDoor = false;
    }

    const mod: ModuleInstance = {
      id,
      key,
      visibleLabel: labelCode,
      type: data.type as ModuleType,
      w: data.w,
      h: data.h,
      d: data.d,
      th: 1.8,
      shelves: data.shelves,
      drawers: data.drawers || 0,
      drawerBoxDepth: data.d - 5.0,
      hanger: isVestiyer ? 1 : 0,
      hasBack: true,
      hasDoor,
      hasLed: false,
      x: nextX,
      y: isWall ? 150 : 0,
      z: 0,
      legH,
      rotation: 0,
      doorAngle: 0,
      doorColor: '#333333',
      hingeSide: 'left',
      doorGap: 0.2,
      drawerH: 16,
      fridgeDoorH: 45,
      drawerOpen: 0,
      railGap: 1.3,
    };

    set({
      modules: [...state.modules, mod],
      selectedId: id,
      globalModuleLabelCount: labelID + 1,
    });
  },

  updateModule: (id: number, changes: Partial<ModuleInstance>) => {
    set((state) => ({
      modules: state.modules.map((m) => (m.id === id ? { ...m, ...changes } : m)),
    }));
  },

  deleteModule: (id: number) => {
    set((state) => ({
      modules: state.modules.filter((m) => m.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    }));
  },

  selectModule: (id: number) => {
    set({ selectedId: id });
  },

  deselect: () => {
    set({ selectedId: null });
  },

  copyModule: (id: number) => {
    const state = get();
    const source = state.modules.find((m) => m.id === id);
    if (!source) return;

    const newId = Date.now() + Math.random();
    const labelID = state.globalModuleLabelCount;
    const copy: ModuleInstance = {
      ...source,
      id: newId,
      visibleLabel: 'M' + labelID,
      x: source.x + source.w,
    };

    set({
      modules: [...state.modules, copy],
      selectedId: newId,
      globalModuleLabelCount: labelID + 1,
    });
  },

  setShadingMode: (mode: ShadingMode) => {
    set({ shadingMode: mode });
  },
}));
