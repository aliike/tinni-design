'use client';

import LeftSidebar from '@/components/layout/LeftSidebar';
import RightSidebar from '@/components/layout/RightSidebar';
import TopBar from '@/components/layout/TopBar';
import BottomPanel from '@/components/layout/BottomPanel';

export default function EditorPage() {
  return (
    <div className="h-screen w-screen overflow-hidden flex">
      {/* Sol sidebar (fixed, slide) */}
      <LeftSidebar />

      {/* Orta alan */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Viewport alanı (%60) */}
        <div className="h-[60%] relative bg-[#fdfdfd]">
          <TopBar />
          {/* 3D Canvas buraya gelecek */}
          <div className="w-full h-full flex items-center justify-center text-[10px] text-[#ccc] font-mono">
            3D VIEWPORT
          </div>
        </div>

        {/* Alt panel (%40) */}
        <BottomPanel />
      </div>

      {/* Sağ sidebar */}
      <RightSidebar />
    </div>
  );
}
