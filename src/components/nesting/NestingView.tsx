'use client';

import { useNestingStore } from '@/stores/nesting-store';
import { useUIStore } from '@/stores/ui-store';
import { t } from '@/i18n';

const SHEET_PRESETS = [
  { w: 210, h: 280, labelKey: 'std' },
  { w: 366, h: 183, labelKey: 'jumbo' },
  { w: 122, h: 280, labelKey: 'narrow' },
] as const;

export default function NestingView() {
  const {
    sheetW, sheetH, kerf,
    grainMode, separateDoorsMode, edgeBandMode,
    setSheetSize, setKerf,
    toggleGrainMode, toggleSeparateDoorsMode, toggleEdgeBandMode,
  } = useNestingStore();
  const language = useUIStore((s) => s.language);

  return (
    <div className="flex flex-col h-full">
      {/* Toggle butonları */}
      <div className="flex gap-1 px-2 py-1.5 border-b border-border bg-[#fafafa]">
        <button
          onClick={toggleGrainMode}
          className={`text-[9px] font-bold px-2 py-1 rounded border cursor-pointer transition-colors ${
            grainMode ? 'bg-black text-white border-black' : 'bg-white text-[#555] border-border hover:border-black'
          }`}
        >
          🔄 {t('grain_mode', language)}
        </button>
        <button
          onClick={toggleSeparateDoorsMode}
          className={`text-[9px] font-bold px-2 py-1 rounded border cursor-pointer transition-colors ${
            separateDoorsMode ? 'bg-black text-white border-black' : 'bg-white text-[#555] border-border hover:border-black'
          }`}
        >
          🚪 {t('sep_doors', language)}
        </button>
        <button
          onClick={toggleEdgeBandMode}
          className={`text-[9px] font-bold px-2 py-1 rounded border cursor-pointer transition-colors ${
            edgeBandMode ? 'bg-black text-white border-black' : 'bg-white text-[#555] border-border hover:border-black'
          }`}
        >
          📏 {t('edge_popup', language)}
        </button>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border">
        <div className="flex flex-col">
          <span className="text-[10px] font-mono font-bold">
            {t('sheet_label', language)} ({sheetW}x{sheetH})
          </span>
          <span className="text-[9px] text-[#555]">{t('smart_nest', language)}</span>
        </div>
        <span className="bg-black text-white px-1.5 py-0.5 text-[10px] font-bold font-mono">
          1 {t('sheet_unit', language)}
        </span>
      </div>

      {/* Plaka boyutu seçimi */}
      <div className="flex gap-1.5 px-3 py-2 border-b border-border">
        {SHEET_PRESETS.map((preset) => (
          <button
            key={`${preset.w}x${preset.h}`}
            onClick={() => setSheetSize(preset.w, preset.h)}
            className={`flex-1 flex flex-col items-center py-1.5 rounded border text-[9px] font-bold cursor-pointer transition-colors ${
              sheetW === preset.w && sheetH === preset.h
                ? 'bg-black text-white border-black'
                : 'bg-white text-black border-border hover:border-black'
            }`}
          >
            <span>{preset.w}x{preset.h}</span>
            <span className="text-[8px] font-normal opacity-70">{t(preset.labelKey, language)}</span>
          </button>
        ))}
      </div>

      {/* Kerf slider */}
      <div className="flex items-center gap-2 px-3 py-1.5 border-b border-border">
        <span className="text-[9px] font-bold min-w-[80px]">{t('kerf', language)}</span>
        <input
          type="range"
          min={2}
          max={10}
          value={kerf}
          onChange={(e) => setKerf(Number(e.target.value))}
          className="flex-1 h-1 appearance-none bg-border rounded accent-black cursor-pointer"
        />
        <input
          type="number"
          min={2}
          max={10}
          value={kerf}
          onChange={(e) => setKerf(Number(e.target.value))}
          className="w-[40px] text-center text-[10px] border border-border rounded px-1 py-0.5 font-mono"
        />
      </div>

      {/* Canvas alanı */}
      <div className="flex-1 overflow-auto bg-[#f5f5f5] flex items-center justify-center">
        <div className="text-[10px] text-[#ccc] font-mono">NESTING CANVAS</div>
      </div>
    </div>
  );
}
