'use client';

import { useUIStore } from '@/stores/ui-store';
import { t } from '@/i18n';

export default function ExportPanel() {
  const language = useUIStore((s) => s.language);

  return (
    <div className="px-4 py-3 border-t border-border">
      <button
        onClick={() => { /* Excel export placeholder */ }}
        className="w-full py-2.5 mb-1.5 text-[10px] font-bold bg-[#2e7d32] text-white rounded hover:bg-[#1b5e20] transition-colors cursor-pointer"
      >
        {t('exp_excel', language)} (1 {t('token', language)})
      </button>
      <button
        onClick={() => { /* PDF export placeholder */ }}
        className="w-full py-2.5 text-[10px] font-bold bg-[#1565c0] text-white rounded hover:bg-[#0d47a1] transition-colors cursor-pointer"
      >
        {t('exp_pdf', language)} (2 {t('token', language)})
      </button>
    </div>
  );
}
