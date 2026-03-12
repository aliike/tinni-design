'use client';

import { useUIStore } from '@/stores/ui-store';
import { t } from '@/i18n';

export default function TopBar() {
  const { language, toggleSidebar, toggleLanguage } = useUIStore();

  return (
    <div className="absolute top-0 left-0 right-0 z-50 pointer-events-none">
      {/* Logo */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 font-mono text-[10px] font-bold tracking-[3px] text-black/30 uppercase pointer-events-none select-none">
        TINNI STUDIO MASTER
      </div>

      {/* Sol üst kontroller */}
      <div className="absolute top-3 left-3 flex gap-2 pointer-events-auto">
        <button
          onClick={toggleSidebar}
          className="px-3 py-1.5 bg-white border border-border rounded text-[10px] font-bold tracking-wide hover:bg-black hover:text-white transition-colors cursor-pointer shadow-sm"
        >
          📂 {t('library', language)}
        </button>
        <button
          onClick={toggleLanguage}
          className="px-3 py-1.5 bg-white border border-border rounded text-[10px] font-bold tracking-wide hover:bg-black hover:text-white transition-colors cursor-pointer shadow-sm"
        >
          TR | EN
        </button>
      </div>
    </div>
  );
}
