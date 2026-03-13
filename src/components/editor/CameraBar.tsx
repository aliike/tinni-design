'use client';

/**
 * Kamera görünüm butonları + inspection mode.
 *
 * Seçili obje varken → o objeye odaklanır
 * Seçili obje yokken → tüm sahneye odaklanır
 * Aynı butona tekrar → inspection'dan çık
 *
 * Bounding box: Store verisinden hesaplanır (Three.js scene graph'tan DEĞİL).
 * Bu sayede TransformControls/SelectionHighlight gibi helper'lar dahil olmaz.
 */
import { useCallback } from 'react';
import * as THREE from 'three';
import { create } from 'zustand';
import { useEditorStore } from '@/stores/editor-store';

// ─── Types ────────────────────────────────────────────────────────
export type CameraView = 'front' | 'right' | 'left' | 'back' | 'top' | 'bottom' | 'iso';

// ─── Inspection store ─────────────────────────────────────────────
interface InspectionStore {
  activeView: CameraView | null;
  seq: number;
  toggleView: (view: CameraView) => void;
}

export const useInspectionStore = create<InspectionStore>((set, get) => ({
  activeView: null,
  seq: 0,
  toggleView: (view) => {
    const s = get();
    set({
      activeView: s.activeView === view ? null : view,
      seq: s.seq + 1,
    });
  },
}));

// ─── Store verisinden bounding box hesapla ────────────────────────
export function calcBoundsFromStore(selectedOnly: boolean): {
  center: THREE.Vector3;
  size: THREE.Vector3;
} {
  const { modules, selectedId } = useEditorStore.getState();
  const list = selectedOnly && selectedId !== null
    ? modules.filter((m) => m.id === selectedId)
    : modules;

  if (list.length === 0) {
    return {
      center: new THREE.Vector3(0, 50, 0),
      size: new THREE.Vector3(100, 100, 100),
    };
  }

  const box = new THREE.Box3();
  list.forEach((mod) => {
    box.expandByPoint(new THREE.Vector3(mod.x, mod.y, mod.z));
    box.expandByPoint(new THREE.Vector3(mod.x + mod.w, mod.y + mod.h, mod.z + mod.d));
  });

  return {
    center: box.getCenter(new THREE.Vector3()),
    size: box.getSize(new THREE.Vector3()),
  };
}

// ─── View tanımları ───────────────────────────────────────────────
const VIEWS: { key: CameraView; label: string }[] = [
  { key: 'front',  label: 'Ön' },
  { key: 'right',  label: 'Sağ' },
  { key: 'left',   label: 'Sol' },
  { key: 'back',   label: 'Arka' },
  { key: 'top',    label: 'Üst' },
  { key: 'bottom', label: 'Alt' },
  { key: 'iso',    label: 'İzo' },
];

// ─── SVG küp ikonu ────────────────────────────────────────────────
function CubeIcon({ view, isActive }: { view: CameraView; isActive: boolean }) {
  const outline = 'M12 2l10 5.5v11L12 22 2 18.5v-11z';
  const strokeColor = isActive ? 'white' : '#6b7280';
  const faceColor = isActive ? 'rgba(255,255,255,0.9)' : '#3b82f6';

  const faceMap: Record<CameraView, string> = {
    front:  'M2 7v11.5l10 3.5V12.5z',
    right:  'M12 12.5l10-5.5v11.5l-10 3.5z',
    left:   'M2 7l10 5.5v11L2 18.5z',
    back:   'M12 2l10 5.5L12 13 2 7.5z',
    top:    'M12 2l10 5.5-10 5.5-10-5.5z',
    bottom: 'M12 22l-10-3.5 10-5.5 10 5.5z',
    iso:    outline,
  };

  if (view === 'iso') {
    const innerStroke = isActive ? '#3b82f6' : 'white';
    return (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke={strokeColor} strokeWidth="0.8">
        <path d={outline} />
        <path d={outline} fill={faceColor} opacity="0.6" />
        <path d="M12 22V12.5" stroke={innerStroke} />
        <path d="M12 12.5l10-5.5" stroke={innerStroke} />
        <path d="M12 12.5L2 7" stroke={innerStroke} />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke={strokeColor} strokeWidth="0.8">
      <path d={outline} />
      <path d={faceMap[view]} fill={faceColor} />
      <path d="M12 22V12.5" />
      <path d="M12 12.5l10-5.5" />
      <path d="M12 12.5L2 7" />
    </svg>
  );
}

// ─── CameraBar HTML overlay ──────────────────────────────────────
export function CameraBar() {
  const activeView = useInspectionStore((s) => s.activeView);
  const toggleView = useInspectionStore((s) => s.toggleView);

  return (
    <div className="absolute top-2 left-1/2 -translate-x-1/2 flex gap-1 bg-white/90 backdrop-blur-sm rounded-lg shadow-md px-1.5 py-1 z-10">
      {VIEWS.map(({ key, label }) => (
        <button
          key={key}
          onClick={() => toggleView(key)}
          title={label}
          className={`w-8 h-8 flex items-center justify-center rounded transition-colors ${
            activeView === key
              ? 'bg-blue-500'
              : 'hover:bg-blue-50 active:bg-blue-100'
          }`}
        >
          <CubeIcon view={key} isActive={activeView === key} />
        </button>
      ))}
    </div>
  );
}
