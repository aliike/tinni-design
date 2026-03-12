'use client';

import NestingView from '@/components/nesting/NestingView';
import BOMView from '@/components/cost/BOMView';

export default function BottomPanel() {
  return (
    <div className="h-[40%] border-t border-border bg-white flex shrink-0">
      {/* Sol: Nesting %65 */}
      <div className="w-[65%] border-r border-border">
        <NestingView />
      </div>
      {/* Sağ: BOM %35 */}
      <div className="w-[35%]">
        <BOMView />
      </div>
    </div>
  );
}
