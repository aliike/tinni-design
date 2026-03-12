'use client';

/**
 * Wire / Solid / Render shading mode toggle butonları.
 * Orijinal: satır 469-479.
 */
import { useEditorStore } from '@/stores/editor-store';
import type { ReactNode } from 'react';
import type { ShadingMode } from '@/types/three';

interface ModeOption {
  mode: ShadingMode;
  label: string;
  icon: ReactNode;
}

const MODES: ModeOption[] = [
  {
    mode: 'wire',
    label: 'Wire',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2">
        <rect x="2" y="4" width="12" height="8" rx="1" />
        <line x1="2" y1="4" x2="6" y2="1" />
        <line x1="14" y1="4" x2="14" y2="4" />
        <line x1="6" y1="1" x2="14" y2="1" />
        <line x1="14" y1="1" x2="14" y2="4" />
      </svg>
    ),
  },
  {
    mode: 'solid',
    label: 'Solid',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
        <rect x="2" y="5" width="12" height="9" rx="1" opacity="0.7" />
        <polygon points="2,5 6,2 14,2 14,5" opacity="0.5" />
      </svg>
    ),
  },
  {
    mode: 'render',
    label: 'Render',
    icon: (
      <svg width="16" height="16" viewBox="0 0 16 16">
        <defs>
          <linearGradient id="rg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
        <rect x="2" y="5" width="12" height="9" rx="1" fill="url(#rg)" />
        <polygon points="2,5 6,2 14,2 14,5" fill="#93c5fd" />
      </svg>
    ),
  },
];

export function ViewModeToggle() {
  const shadingMode = useEditorStore((s) => s.shadingMode);
  const setShadingMode = useEditorStore((s) => s.setShadingMode);

  return (
    <div className="absolute top-24 right-3 flex flex-col gap-1 bg-white/90 backdrop-blur rounded-lg shadow px-1.5 py-1.5 z-10">
      {MODES.map(({ mode, label, icon }) => (
        <button
          key={mode}
          onClick={() => setShadingMode(mode)}
          title={label}
          className={`w-7 h-7 flex items-center justify-center rounded transition-colors ${
            shadingMode === mode
              ? 'bg-blue-500 text-white'
              : 'text-gray-600 hover:bg-blue-100'
          }`}
        >
          {icon}
        </button>
      ))}
    </div>
  );
}
