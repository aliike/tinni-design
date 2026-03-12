'use client';

import PropertiesPanel from '@/components/editor/PropertiesPanel';

export default function RightSidebar() {
  return (
    <div className="w-[320px] border-l border-border bg-white flex flex-col shrink-0">
      {/* Fiyat alanı */}
      <div className="px-4 py-4 border-b border-border text-center">
        <div className="font-mono text-4xl font-extrabold text-black tracking-tight">
          ₺0
        </div>
      </div>

      {/* Kontrol alanı */}
      <div className="flex-1 overflow-y-auto p-3">
        <PropertiesPanel />
      </div>
    </div>
  );
}
