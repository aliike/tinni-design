'use client';

import CostSummary from '@/components/cost/CostSummary';
import PropertiesPanel from '@/components/editor/PropertiesPanel';
import ExportPanel from '@/components/export/ExportPanel';

export default function RightSidebar() {
  return (
    <div className="w-[320px] border-l border-border bg-white flex flex-col shrink-0">
      {/* Maliyet özeti */}
      <CostSummary />

      {/* Kontrol alanı */}
      <div className="flex-1 overflow-y-auto p-3">
        <PropertiesPanel />
      </div>

      {/* Export butonları */}
      <ExportPanel />
    </div>
  );
}
