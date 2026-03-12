import { describe, it, expect, beforeEach } from 'vitest';
import { useEditorStore } from '@/stores/editor-store';

beforeEach(() => {
  useEditorStore.setState({
    modules: [],
    selectedId: null,
    shadingMode: 'render',
    globalModuleLabelCount: 1,
  });
});

describe('useEditorStore', () => {
  describe('addModule', () => {
    it('alt_tek → modules.length===1, type===base, th===1.8, legH===10', () => {
      useEditorStore.getState().addModule('alt_tek');
      const modules = useEditorStore.getState().modules;
      expect(modules.length).toBe(1);
      expect(modules[0].type).toBe('base');
      expect(modules[0].th).toBe(1.8);
      expect(modules[0].legH).toBe(10);
    });

    it('ust_std → y===150, legH===0', () => {
      useEditorStore.getState().addModule('ust_std');
      const mod = useEditorStore.getState().modules[0];
      expect(mod.y).toBe(150);
      expect(mod.legH).toBe(0);
    });

    it('alt_cek → hasDoor===false', () => {
      useEditorStore.getState().addModule('alt_cek');
      const mod = useEditorStore.getState().modules[0];
      expect(mod.hasDoor).toBe(false);
    });
  });

  describe('selectModule', () => {
    it('selectedId doğru ayarlanır', () => {
      useEditorStore.getState().addModule('alt_tek');
      const mod = useEditorStore.getState().modules[0];
      useEditorStore.getState().selectModule(mod.id);
      expect(useEditorStore.getState().selectedId).toBe(mod.id);
    });
  });

  describe('updateModule', () => {
    it('w===80 olarak güncellenir', () => {
      useEditorStore.getState().addModule('alt_tek');
      const mod = useEditorStore.getState().modules[0];
      useEditorStore.getState().updateModule(mod.id, { w: 80 });
      expect(useEditorStore.getState().modules[0].w).toBe(80);
    });
  });

  describe('deleteModule', () => {
    it('modules.length azalır', () => {
      useEditorStore.getState().addModule('alt_tek');
      useEditorStore.getState().addModule('ust_std');
      expect(useEditorStore.getState().modules.length).toBe(2);
      const id = useEditorStore.getState().modules[0].id;
      useEditorStore.getState().deleteModule(id);
      expect(useEditorStore.getState().modules.length).toBe(1);
    });
  });

  describe('copyModule', () => {
    it('yeni modül farklı id ile oluşur', () => {
      useEditorStore.getState().addModule('alt_tek');
      const original = useEditorStore.getState().modules[0];
      useEditorStore.getState().copyModule(original.id);
      const modules = useEditorStore.getState().modules;
      expect(modules.length).toBe(2);
      expect(modules[1].id).not.toBe(original.id);
      expect(modules[1].type).toBe(original.type);
    });
  });
});
