'use client';

import { LIBRARY } from '@/constants/library';
import { CATEGORIES } from '@/constants/categories';
import { useEditorStore } from '@/stores/editor-store';
import { useUIStore } from '@/stores/ui-store';
import { t } from '@/i18n';

export default function ModuleLibrary() {
  const addModule = useEditorStore((s) => s.addModule);
  const { activeTab, language } = useUIStore();

  const category = CATEGORIES[activeTab];
  if (!category) return null;

  return (
    <div className="flex flex-col gap-1">
      {category.groups.map((group) => (
        <div key={group.titleKey}>
          {/* Kategori başlığı */}
          <div className="font-mono text-[10px] font-extrabold text-black bg-[#eee] px-2.5 py-1.5 mt-3 mb-2 rounded tracking-[0.5px] first:mt-0">
            {t(group.titleKey, language)}
          </div>

          {/* 2 sütun grid */}
          <div className="grid grid-cols-2 gap-2.5">
            {group.items.map((key) => {
              const def = LIBRARY[key];
              if (!def) return null;

              return (
                <button
                  key={key}
                  onClick={() => addModule(key)}
                  className="group flex flex-col border border-[#eee] cursor-pointer bg-white rounded-md relative overflow-visible transition-all duration-200 hover:border-black hover:z-[999] text-left"
                >
                  {/* Thumbnail */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={def.img}
                    alt={def.name}
                    className="w-full h-20 object-contain bg-[#f9f9f9] p-1.5 border-b border-[#eee] transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] relative group-hover:scale-[1.4] group-hover:-translate-y-0.5 group-hover:shadow-[0_10px_25px_rgba(0,0,0,0.2)] group-hover:z-[1000] group-hover:bg-white group-hover:rounded group-hover:border group-hover:border-black"
                  />

                  {/* Ad + Kod */}
                  <div className="px-2 py-1.5">
                    <div className="text-[10px] font-bold text-black leading-tight truncate">
                      {language === 'en' ? def.name_en : def.name}
                    </div>
                    <div className="text-[8px] text-[#999] font-mono mt-0.5">
                      {def.code}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
