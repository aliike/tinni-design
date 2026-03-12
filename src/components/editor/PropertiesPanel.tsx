'use client';

import { useEditorStore } from '@/stores/editor-store';
import { useUIStore } from '@/stores/ui-store';
import { t } from '@/i18n';
import { LIBRARY } from '@/constants/library';
import { calculateModuleParts } from '@/lib/bom/parts-calculator';
import { getSingleModuleHardware } from '@/lib/cost/hardware-calculator';
import Slider from '@/components/ui/Slider';

export default function PropertiesPanel() {
  const { modules, selectedId, updateModule, deleteModule, copyModule, deselect } = useEditorStore();
  const language = useUIStore((s) => s.language);

  const mod = modules.find((m) => m.id === selectedId);
  if (!mod) return null;

  const def = LIBRARY[mod.key];
  const modName = def ? (language === 'en' ? def.name_en : def.name) : mod.key;

  const isDrawer = mod.type.includes('drawer') || mod.type === 'base_bottle';
  const isBaseDrawerDoor = mod.type.includes('base_drawer_door') || mod.type.includes('base_profile_drawer_door');
  const isWall = mod.type.includes('wall') || mod.type.includes('bath_wall') || mod.type.includes('bath_mirror');
  const hasLegs = mod.legH > 0 || (!isWall && !mod.type.includes('bath_open'));
  const isFridge = mod.type === 'tall_fridge_lift';

  const parts = calculateModuleParts(mod);
  const hw = getSingleModuleHardware(mod);
  const hwEntries = Object.entries(hw).filter(([, v]) => v > 0);

  const update = (field: string, value: number | boolean | string) => {
    updateModule(mod.id, { [field]: value } as Record<string, number | boolean | string>);
  };

  const updateDimMM = (field: 'w' | 'h' | 'd', valueMM: number) => {
    const valueCM = valueMM / 10;
    if (field === 'h' && hasLegs) {
      const bodyH = valueCM - mod.legH;
      if (bodyH > 0) update('h', valueCM);
    } else {
      update(field, valueCM);
    }
  };

  return (
    <div className="flex flex-col gap-0.5">
      {/* Başlık */}
      <div className="text-xs font-bold text-black border-b-2 border-black pb-1.5 mb-3">
        {mod.visibleLabel} — {modName}
      </div>

      {/* Door open animation */}
      <div className="bg-[#f0f0f0] p-1.5 rounded mb-3">
        <Slider label={t('anim_door', language)} min={0} max={100} step={1} value={mod.doorAngle} onChange={(v) => update('doorAngle', v)} />
      </div>

      {/* Drawer open - sadece drawer tipler */}
      {(isDrawer || isBaseDrawerDoor) && (
        <div className="bg-[#f0f0f0] p-1.5 rounded mb-3">
          <Slider label={t('anim_sep_drawer', language)} min={0} max={100} step={1} value={mod.drawerOpen} onChange={(v) => update('drawerOpen', v)} />
        </div>
      )}

      {/* Checkboxlar */}
      <div className="flex flex-col gap-1.5 mb-3">
        <label className="flex items-center gap-2 text-[10px] font-bold">
          <input type="checkbox" checked={mod.hasBack} onChange={(e) => update('hasBack', e.target.checked)} />
          {t('has_back', language)}
        </label>
        <label className="flex items-center gap-2 text-[10px] font-bold">
          <input type="checkbox" checked={mod.hasDoor} onChange={(e) => update('hasDoor', e.target.checked)} />
          {t('has_door', language)}
        </label>
        {isWall && (
          <label className="flex items-center gap-2 text-[10px] font-bold">
            <input type="checkbox" checked={mod.hasLed} onChange={(e) => update('hasLed', e.target.checked)} />
            {t('add_light', language)}
          </label>
        )}
      </div>

      {/* Boyut slider'ları */}
      <Slider label={t('width', language)} min={200} max={3000} step={10} value={mod.w * 10} onChange={(v) => updateDimMM('w', v)} />
      <Slider label={t('height', language)} min={500} max={2700} step={10} value={mod.h * 10} onChange={(v) => updateDimMM('h', v)} />

      {hasLegs && (
        <>
          <Slider label={t('body_h', language)} min={400} max={2400} step={10} value={(mod.h - mod.legH) * 10} onChange={(v) => update('h', v / 10 + mod.legH)} />
          <Slider label={t('leg_h', language)} min={0} max={200} step={10} value={mod.legH * 10} onChange={(v) => { const newLeg = v / 10; update('legH', newLeg); update('h', (mod.h - mod.legH) + newLeg); }} />
        </>
      )}

      <Slider label={t('depth', language)} min={300} max={800} step={10} value={mod.d * 10} onChange={(v) => updateDimMM('d', v)} />

      {isFridge && (
        <Slider label={t('top_cab_h', language)} min={20} max={100} step={1} value={mod.fridgeDoorH} onChange={(v) => update('fridgeDoorH', v)} />
      )}

      <Slider label={t('rotation', language)} min={0} max={360} step={15} value={mod.rotation} onChange={(v) => update('rotation', v)} />

      <div className="border-t border-[#eee] pt-2 mt-2">
        <Slider label={t('mdf_th', language)} min={16} max={30} step={1} value={mod.th * 10} onChange={(v) => update('th', v / 10)} />
      </div>

      {/* Kapak rengi */}
      <div className="flex items-center gap-2 py-1">
        <label className="text-[10px] font-semibold uppercase tracking-wide min-w-[100px]">{t('door_col', language)}</label>
        <input type="color" value={mod.doorColor} onChange={(e) => update('doorColor', e.target.value)} className="w-8 h-6 border border-border rounded cursor-pointer" />
      </div>

      <Slider label={t('door_gap', language)} min={2} max={5} step={0.5} value={mod.doorGap * 10} onChange={(v) => update('doorGap', v / 10)} />

      {(isDrawer || isBaseDrawerDoor) && (
        <Slider label={t('rail_gap', language)} min={5} max={25} step={1} value={mod.railGap * 10} onChange={(v) => update('railGap', v / 10)} />
      )}

      {/* Menteşe yönü */}
      {!isDrawer && (
        <button
          onClick={() => update('hingeSide', mod.hingeSide === 'left' ? 'right' : 'left')}
          className="w-full py-1.5 text-[10px] font-bold border border-border rounded hover:bg-black hover:text-white transition-colors cursor-pointer mt-1"
        >
          {t('change_hinge', language)} ↔
        </button>
      )}

      <Slider label={t('shelf_count', language)} min={0} max={6} step={1} value={mod.shelves} onChange={(v) => update('shelves', v)} />

      {/* Çekmece kontrolleri */}
      {(isDrawer || isBaseDrawerDoor) && (
        <>
          <Slider label={t('drawer_count', language)} min={0} max={5} step={1} value={mod.drawers} onChange={(v) => update('drawers', v)} />
          <Slider label={t('drawer_depth', language)} min={250} max={750} step={10} value={mod.drawerBoxDepth * 10} onChange={(v) => update('drawerBoxDepth', v / 10)} />
          {isBaseDrawerDoor && (
            <Slider label={t('drawer_height', language)} min={10} max={40} step={0.5} value={mod.drawerH} onChange={(v) => update('drawerH', v)} />
          )}
        </>
      )}

      {/* Manuel pozisyon */}
      <div className="mt-2">
        <div className="text-[10px] font-semibold uppercase tracking-wide mb-1">{t('manual_pos', language)}</div>
        <div className="flex gap-1">
          <input type="number" value={Math.round(mod.x * 10)} onChange={(e) => update('x', Number(e.target.value) / 10)} className="flex-1 w-0 text-center text-[11px] border border-border rounded px-1 py-0.5 font-mono" title="X" />
          <input type="number" value={Math.round(mod.z * 10)} onChange={(e) => update('z', Number(e.target.value) / 10)} className="flex-1 w-0 text-center text-[11px] border border-border rounded px-1 py-0.5 font-mono" title="Z" />
          <input type="number" value={Math.round(mod.y * 10)} onChange={(e) => update('y', Number(e.target.value) / 10)} min={0} className="flex-1 w-0 text-center text-[11px] border border-border rounded px-1 py-0.5 font-mono" title="Y" />
        </div>
      </div>

      {/* BOM tablosu */}
      <div className="mt-3 border border-border rounded overflow-hidden">
        <div className="bg-[#f5f5f5] px-2 py-1 text-[9px] font-mono font-bold tracking-wide">{t('sel_mod_cut', language)}</div>
        <table className="w-full text-[9px]">
          <thead>
            <tr className="border-b border-border bg-[#fafafa]">
              <th className="text-left px-2 py-0.5">{t('part', language)}</th>
              <th className="text-center px-1">{t('qty', language)}</th>
              <th className="text-center px-1">{t('thk', language)}</th>
              <th className="text-right px-2">{t('dim', language)}</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p, i) => (
              <tr key={i} className="border-b border-[#f0f0f0]">
                <td className="px-2 py-0.5">{p.name}</td>
                <td className="text-center">{p.count}</td>
                <td className="text-center">{(p.th * 10).toFixed(0)}mm</td>
                <td className="text-right px-2">{Math.round(p.h * 10)}x{Math.round(p.w * 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Aksesuar tablosu */}
      {hwEntries.length > 0 && (
        <div className="mt-2 border border-border rounded overflow-hidden">
          <div className="bg-[#f5f5f5] px-2 py-1 text-[9px] font-mono font-bold tracking-wide">{t('sel_mod_hw', language)}</div>
          <table className="w-full text-[9px]">
            <thead>
              <tr className="border-b border-border bg-[#fafafa]">
                <th className="text-left px-2 py-0.5">{t('mat', language)}</th>
                <th className="text-right px-2">{t('total', language)}</th>
              </tr>
            </thead>
            <tbody>
              {hwEntries.map(([key, val]) => (
                <tr key={key} className="border-b border-[#f0f0f0]">
                  <td className="px-2 py-0.5">{t(`hw_${key}`, language)}</td>
                  <td className="text-right px-2">{typeof val === 'number' && (key === 'profile' || key === 'led') ? val.toFixed(2) : val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Butonlar */}
      <div className="flex flex-col gap-1 mt-3">
        <button
          onClick={() => copyModule(mod.id)}
          className="w-full py-2 text-[10px] font-bold bg-[#009688] text-white rounded hover:bg-[#00796b] transition-colors cursor-pointer"
        >
          {t('btn_copy_mod', language)}
        </button>
        <button
          onClick={() => deleteModule(mod.id)}
          className="w-full py-2 text-[10px] font-bold bg-[#d32f2f] text-white rounded hover:bg-[#b71c1c] transition-colors cursor-pointer"
        >
          {t('del_mod', language)}
        </button>
        <button
          onClick={deselect}
          className="w-full py-2 text-[10px] font-bold border border-[#ccc] text-[#666] rounded hover:bg-[#f0f0f0] transition-colors cursor-pointer"
        >
          {t('cancel_sel', language)}
        </button>
      </div>
    </div>
  );
}
