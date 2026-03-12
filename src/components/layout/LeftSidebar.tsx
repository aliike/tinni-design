'use client';

import { useUIStore } from '@/stores/ui-store';
import { t } from '@/i18n';
import ModuleLibrary from '@/components/editor/ModuleLibrary';

const TABS = [
  { key: 'mutfak', labelKey: 'kitchen' },
  { key: 'banyo', labelKey: 'bath' },
  { key: 'tv', labelKey: 'tv' },
] as const;

export default function LeftSidebar() {
  const { sidebarOpen, toggleSidebar, activeTab, setActiveTab, language } = useUIStore();

  return (
    <div
      className="fixed top-0 bottom-0 w-[300px] bg-white border-r border-border flex flex-col z-[2000] shadow-[5px_0_30px_rgba(0,0,0,0.15)] transition-[left] duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)]"
      style={{ left: sidebarOpen ? 0 : -320 }}
    >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-border font-mono font-bold text-xs bg-accent text-white flex justify-between items-center tracking-wider">
        <span>{t('library', language)} v99.4</span>
        <span
          onClick={toggleSidebar}
          className="cursor-pointer text-sm px-1 hover:opacity-70"
        >
          ✕
        </span>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#f0f0f0] border-b border-border">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2.5 px-1 text-center font-sans font-bold text-[9px] cursor-pointer transition-colors border-b-[3px] ${
              activeTab === tab.key
                ? 'bg-white text-black border-black'
                : 'text-[#666] border-transparent hover:text-black'
            }`}
          >
            {t(tab.labelKey, language)}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto bg-white p-2.5">
        <ModuleLibrary />
      </div>
    </div>
  );
}
