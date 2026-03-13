'use client';

/**
 * Kamera görünüm butonları — 7 preset view (Ön, Sağ, Sol, Arka, Üst, Alt, İzo).
 * Orijinal: satır 403-460 (HTML) + tweenView() satır 1975.
 *
 * İki parça:
 * 1. CameraBar — HTML overlay (Canvas dışında)
 * 2. CameraViewController — R3F bileşeni (Canvas içinde), store'daki view
 *    değişikliğini dinleyip kamerayı + OrbitControls target'ını günceller.
 */
import { useCallback, useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { create } from 'zustand';

// ─── Kamera view tipleri ──────────────────────────────────────────
export type CameraView = 'front' | 'right' | 'left' | 'back' | 'top' | 'bottom' | 'iso';

const VIEW_LABELS: Record<CameraView, string> = {
  front: 'Ön', back: 'Arka', right: 'Sağ', left: 'Sol',
  top: 'Üst', bottom: 'Alt', iso: 'Perspektif',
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

// ─── Modüller grubundan bounding box hesapla (orijinal getSceneBoundingBox) ──
function getModulesBoundingBox(modulesGroup: THREE.Group | null): THREE.Box3 {
  const box = new THREE.Box3();
  if (!modulesGroup || modulesGroup.children.length === 0) {
    box.min.set(-50, 0, -50);
    box.max.set(50, 100, 50);
    return box;
  }
  modulesGroup.children.forEach((child) => {
    box.expandByObject(child);
  });
  if (box.isEmpty()) {
    box.min.set(-50, 0, -50);
    box.max.set(50, 100, 50);
  }
  return box;
}

// ─── R3F bileşeni — Canvas içinde kullanılır ──────────────────────
interface CameraViewControllerProps {
  modulesGroupRef: RefObject<THREE.Group | null>;
}

export function CameraViewController({
  modulesGroupRef,
}: CameraViewControllerProps) {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as {
    target: THREE.Vector3;
    update: () => void;
  } | null;
  const invalidate = useThree((s) => s.invalidate);
  const lastSeq = useRef(0);

  const requestedView = useCameraViewStore((s) => s.requestedView);
  const seq = useCameraViewStore((s) => s.seq);
  const consume = useCameraViewStore((s) => s.consume);

  useEffect(() => {
    if (!requestedView || seq === lastSeq.current) return;
    lastSeq.current = seq;

    const box = getModulesBoundingBox(modulesGroupRef.current);
    const center = new THREE.Vector3();
    box.getCenter(center);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 100;

    // Perspektif kamera: objeyi viewport'a sığdıracak mesafe
    const fovRad = THREE.MathUtils.degToRad(45 / 2);
    const fitDist = (maxDim / 2) / Math.tan(fovRad) * 1.8;
    const dist = Math.max(fitDist, 150);

    const targetPos = center.clone();
    const targetUp = new THREE.Vector3(0, 1, 0);

    switch (requestedView) {
      case 'front':
        targetPos.z += dist;
        break;
      case 'back':
        targetPos.z -= dist;
        break;
      case 'right':
        targetPos.x += dist;
        break;
      case 'left':
        targetPos.x -= dist;
        break;
      case 'top':
        targetPos.y += dist;
        targetUp.set(0, 0, -1);
        break;
      case 'bottom':
        targetPos.y -= dist;
        targetUp.set(0, 0, 1);
        break;
      case 'iso':
        targetPos.x += dist * 0.5;
        targetPos.y += dist * 0.5;
        targetPos.z += dist * 0.75;
        break;
    }

    camera.position.copy(targetPos);
    camera.up.copy(targetUp);
    camera.lookAt(center);
    camera.updateProjectionMatrix();

    // OrbitControls target güncelle — yoksa eski target'a geri döner
    if (controls) {
      controls.target.copy(center);
      controls.update();
    }

    invalidate();
    consume();
  }, [requestedView, seq, camera, controls, invalidate, consume, modulesGroupRef]);

  return null;
}

// ─── SVG küp ikonları — orijinal paths (viewBox 0 0 24 24) ───────
function CubeIcon({ view }: { view: CameraView }) {
  // Ortak küp outline
  const outline = 'M12 2l10 5.5v11L12 22 2 18.5v-11z';
  const dividers = (
    <>
      <path d="M12 22V12.5" />
      <path d="M12 12.5l10-5.5" />
      <path d="M12 12.5L2 7" />
    </>
  );

  switch (view) {
    case 'front':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5">
          <path d={outline} />
          <path className="fill-blue-500" d="M2 7v11.5l10 3.5V12.5z" />
          {dividers}
        </svg>
      );
    case 'right':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5">
          <path d={outline} />
          <path className="fill-blue-500" d="M12 12.5l10-5.5v11.5l-10 3.5z" />
          {dividers}
        </svg>
      );
    case 'left':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5">
          <path d={outline} />
          <path className="fill-blue-500" d="M2 7l10 5.5v11L2 18.5z" />
          {dividers}
        </svg>
      );
    case 'back':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5">
          <path d={outline} strokeDasharray="2,2" />
          <path className="fill-blue-500" d="M12 2l10 5.5L12 13 2 7.5z" />
        </svg>
      );
    case 'top':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5">
          <path d={outline} />
          <path className="fill-blue-500" d="M12 2l10 5.5-10 5.5-10-5.5z" />
          {dividers}
        </svg>
      );
    case 'bottom':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5">
          <path d={outline} />
          <path className="fill-blue-500" d="M12 22l-10-3.5 10-5.5 10 5.5z" />
          {dividers}
        </svg>
      );
    case 'iso':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5">
          <path d={outline} />
          <path className="fill-blue-500 opacity-60" d={outline} />
          <path d="M12 22V12.5" stroke="white" />
          <path d="M12 12.5l10-5.5" stroke="white" />
          <path d="M12 12.5L2 7" stroke="white" />
        </svg>
      );
  }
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
    <div className="absolute top-2 left-1/2 -translate-x-1/2 flex gap-1 bg-white/90 backdrop-blur-sm rounded-lg shadow-md px-1.5 py-1 z-10">
      {VIEW_ORDER.map((v) => (
        <button
          key={v}
          onClick={() => handleClick(v)}
          title={VIEW_LABELS[v]}
          className="w-8 h-8 flex items-center justify-center rounded hover:bg-blue-50 active:bg-blue-100 transition-colors [&_svg]:fill-none [&_svg]:stroke-gray-500 [&_svg]:stroke-[0.8]"
        >
          <CubeIcon view={v} />
        </button>
      ))}
    </div>
  );
}
