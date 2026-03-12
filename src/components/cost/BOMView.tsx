'use client';

import { useUIStore } from '@/stores/ui-store';
import { t } from '@/i18n';

export default function BOMView() {
  const language = useUIStore((s) => s.language);

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      {/* Kesim listesi */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#f5f5f5] border-b border-border">
        <span className="text-[10px] font-mono font-bold">{t('cut_list_title', language)}</span>
        <span className="text-[10px] font-mono text-[#555]">0.00 m²</span>
      </div>
      <table className="w-full text-[9px] border-collapse">
        <thead>
          <tr className="border-b border-border bg-[#fafafa]">
            <th className="text-left px-3 py-1">{t('part', language)}</th>
            <th className="text-center px-1">{t('qty', language)}</th>
            <th className="text-center px-1">{t('thk', language)}</th>
            <th className="text-right px-3">{t('dim', language)}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={4} className="text-center py-4 text-[#ccc]">—</td>
          </tr>
        </tbody>
      </table>

      {/* Hırdavat */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#f5f5f5] border-b border-border mt-auto">
        <span className="text-[10px] font-mono font-bold">{t('hw_title', language)}</span>
      </div>
      <table className="w-full text-[9px] border-collapse">
        <thead>
          <tr className="border-b border-border bg-[#fafafa]">
            <th className="text-left px-3 py-1">{t('mat', language)}</th>
            <th className="text-right px-3">{t('total', language)}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td colSpan={2} className="text-center py-4 text-[#ccc]">—</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
