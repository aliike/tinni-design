import { create } from 'zustand';
import { ModuleInstance } from '@/types/module';
import { MAX_HISTORY } from '@/constants/defaults';

interface HistoryState {
  historyStack: ModuleInstance[][];
  historyIndex: number;

  saveState: (modules: ModuleInstance[]) => void;
  undo: () => ModuleInstance[] | null;
  redo: () => ModuleInstance[] | null;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  historyStack: [],
  historyIndex: -1,

  saveState: (modules: ModuleInstance[]) => {
    const state = get();
    const newIndex = state.historyIndex + 1;
    // Geçerli konumdan sonraki tüm durumları kes
    const trimmed = state.historyStack.slice(0, newIndex);
    const snapshot = modules.map((m) => ({ ...m }));
    trimmed.push(snapshot);

    // MAX_HISTORY sınırını uygula
    if (trimmed.length > MAX_HISTORY) {
      trimmed.shift();
      set({ historyStack: trimmed, historyIndex: trimmed.length - 1 });
    } else {
      set({ historyStack: trimmed, historyIndex: newIndex });
    }
  },

  undo: () => {
    const state = get();
    if (state.historyIndex <= 0) return null;
    const newIndex = state.historyIndex - 1;
    set({ historyIndex: newIndex });
    return state.historyStack[newIndex].map((m) => ({ ...m }));
  },

  redo: () => {
    const state = get();
    if (state.historyIndex >= state.historyStack.length - 1) return null;
    const newIndex = state.historyIndex + 1;
    set({ historyIndex: newIndex });
    return state.historyStack[newIndex].map((m) => ({ ...m }));
  },

  canUndo: () => {
    const state = get();
    return state.historyIndex > 0;
  },

  canRedo: () => {
    const state = get();
    return state.historyIndex < state.historyStack.length - 1;
  },
}));
