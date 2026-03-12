'use client';

/**
 * Kamera görünüm butonları — 7 preset view (Ön, Sağ, Sol, Arka, Üst, Alt, İzo).
 * Orijinal: satır 403-460 (HTML) + tweenView() satır 1975.
 *
 * İki parça:
 * 1. CameraBar — HTML overlay (Canvas dışında)
 * 2. CameraViewController — R3F bileşeni (Canvas içinde), store'daki view
 *    değişikliğini dinleyip kamerayı günceller.
 */
import { useCallback, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { create } from 'zustand';

// ─── Kamera view tipleri ──────────────────────────────────────────
export type CameraView = 'front' | 'right' | 'left' | 'back' | 'top' | 'bottom' | 'iso';

interface ViewConfig {
  dir: THREE.Vector3;
  up: THREE.Vector3;
}

const VIEW_MAP: Record<CameraView, ViewConfig> = {
  front:  { dir: new THREE.Vector3(0, 0, 1),   up: new THREE.Vector3(0, 1, 0) },
  back:   { dir: new THREE.Vector3(0, 0, -1),  up: new THREE.Vector3(0, 1, 0) },
  right:  { dir: new THREE.Vector3(1, 0, 0),   up: new THREE.Vector3(0, 1, 0) },
  left:   { dir: new THREE.Vector3(-1, 0, 0),  up: new THREE.Vector3(0, 1, 0) },
  top:    { dir: new THREE.Vector3(0, 1, 0),   up: new THREE.Vector3(0, 0, -1) },
  bottom: { dir: new THREE.Vector3(0, -1, 0),  up: new THREE.Vector3(0, 0, 1) },
  iso:    { dir: new THREE.Vector3(1, 1, 1).normalize(), up: new THREE.Vector3(0, 1, 0) },
};

const VIEW_LABELS: Record<CameraView, string> = {
  front: 'Ön', back: 'Arka', right: 'Sağ', left: 'Sol',
  top: 'Üst', bottom: 'Alt', iso: 'İzo',
};

const VIEW_ORDER: CameraView[] = ['front', 'right', 'left', 'back', 'top', 'bottom', 'iso'];

// ─── Mini store — CameraBar ↔ CameraViewController iletişimi ─────
interface CameraViewStore {
  requestedView: CameraView | null;
  seq: number;
  requestView: (view: CameraView) => void;
  consume: () => void;
}

const useCameraViewStore = create<CameraViewStore>((set) => ({
  requestedView: null,
  seq: 0,
  requestView: (view) => set((s) => ({ requestedView: view, seq: s.seq + 1 })),
  consume: () => set({ requestedView: null }),
}));

// ─── R3F bileşeni — Canvas içinde kullanılır ──────────────────────
export function CameraViewController() {
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const invalidate = useThree((s) => s.invalidate);
  const lastSeq = useRef(0);

  const requestedView = useCameraViewStore((s) => s.requestedView);
  const seq = useCameraViewStore((s) => s.seq);
  const consume = useCameraViewStore((s) => s.consume);

  useEffect(() => {
    if (!requestedView || seq === lastSeq.current) return;
    lastSeq.current = seq;

    const config = VIEW_MAP[requestedView];
    const box = new THREE.Box3().setFromObject(scene);
    let center: THREE.Vector3;
    let radius: number;

    if (box.isEmpty()) {
      center = new THREE.Vector3(0, 50, 0);
      radius = 300;
    } else {
      center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      radius = Math.max(Math.max(size.x, size.y, size.z) * 1.2, 200);
    }

    const pos = center.clone().add(config.dir.clone().multiplyScalar(radius));
    camera.position.copy(pos);
    camera.up.copy(config.up);
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    invalidate();
    consume();
  }, [requestedView, seq, camera, scene, invalidate, consume]);

  return null;
}

// ─── SVG küp ikonu ────────────────────────────────────────────────
function CubeIcon({ view }: { view: CameraView }) {
  const hl = '#2196f3';
  const base = '#c0c4cc';
  const dark = '#8a8e96';
  const mid = '#a0a4ac';

  if (view === 'iso') {
    return (
      <svg width="20" height="20" viewBox="0 0 20 20">
        <polygon points="10,2 18,6 18,14 10,18 2,14 2,6" fill={hl} stroke="#555" strokeWidth="0.8" />
        <line x1="10" y1="2" x2="10" y2="18" stroke="#555" strokeWidth="0.5" />
        <line x1="2" y1="6" x2="18" y2="6" stroke="#555" strokeWidth="0.5" />
      </svg>
    );
  }

  // Izometrik küp — 3 yüz
  const leftFace = view === 'front' || view === 'left' ? hl : base;
  const rightFace = view === 'right' || view === 'back' ? hl : mid;
  const topFace = view === 'top' || view === 'bottom' ? hl : dark;

  return (
    <svg width="20" height="20" viewBox="0 0 20 20">
      <polygon points="3,7 10,11 10,19 3,15" fill={leftFace} stroke="#555" strokeWidth="0.5" />
      <polygon points="10,11 17,7 17,15 10,19" fill={rightFace} stroke="#555" strokeWidth="0.5" />
      <polygon points="3,7 10,3 17,7 10,11" fill={topFace} stroke="#555" strokeWidth="0.5" />
    </svg>
  );
}

// ─── HTML overlay — Canvas dışında kullanılır ─────────────────────
export function CameraBar() {
  const requestView = useCameraViewStore((s) => s.requestView);

  const handleClick = useCallback(
    (view: CameraView) => {
      requestView(view);
    },
    [requestView],
  );

  return (
    <div className="absolute top-2 left-1/2 -translate-x-1/2 flex gap-1 bg-white/90 backdrop-blur rounded-lg shadow px-2 py-1 z-10">
      {VIEW_ORDER.map((v) => (
        <button
          key={v}
          onClick={() => handleClick(v)}
          title={VIEW_LABELS[v]}
          className="w-7 h-7 flex items-center justify-center rounded hover:bg-blue-100 transition-colors"
        >
          <CubeIcon view={v} />
        </button>
      ))}
    </div>
  );
}
