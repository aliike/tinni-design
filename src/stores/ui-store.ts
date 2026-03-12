import { create } from 'zustand';
import { Language } from '@/i18n';

interface UIState {
  sidebarOpen: boolean;
  language: Language;
  activeTab: string;
  propertiesPanelOpen: boolean;

  toggleSidebar: () => void;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  setActiveTab: (tab: string) => void;
  togglePropertiesPanel: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  language: 'tr',
  activeTab: 'mutfak',
  propertiesPanelOpen: false,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setLanguage: (lang: Language) => set({ language: lang }),
  toggleLanguage: () => set((s) => ({ language: s.language === 'tr' ? 'en' : 'tr' })),
  setActiveTab: (tab: string) => set({ activeTab: tab }),
  togglePropertiesPanel: () => set((s) => ({ propertiesPanelOpen: !s.propertiesPanelOpen })),
}));
