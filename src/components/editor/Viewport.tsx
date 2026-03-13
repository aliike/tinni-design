'use client';

/**
 * Ana 3D viewport.
 *
 * Normal mod: grid + modüller + OrbitControls
 * Inspection mod: koyu arka plan, grid gizli, kamera seçili objeye/tüm sahneye odaklı
 */
import { useCallback, useRef, useState, useEffect, Component, Suspense } from 'react';
import type { ReactNode } from 'react';
import { Canvas, ThreeEvent, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  Environment,
  PerspectiveCamera,
  TransformControls,
} from '@react-three/drei';
import * as THREE from 'three';
import { useEditorStore } from '@/stores/editor-store';
import { ModuleRenderer } from '@/components/modules/ModuleRenderer';
import { CameraBar, useInspectionStore, calcBoundsFromStore } from './CameraBar';
import type { CameraView } from './CameraBar';
import { ViewModeToggle } from './ViewModeToggle';
import { ViewGizmo } from './ViewGizmo';

// ─── Error boundary ──────────────────────────────────────────────
interface ErrorBoundaryState { error: Error | null }

class CanvasErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div className="flex items-center justify-center h-full bg-red-50 text-red-700 text-xs p-4 font-mono">
          <div>
            <div className="font-bold mb-1">3D Viewport Error</div>
            <div>{this.state.error.message}</div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── Seçili modül highlight ──────────────────────────────────────
function SelectionHighlight({ target }: { target: THREE.Object3D }) {
  const lineRef = useRef<THREE.LineSegments>(null);

  useEffect(() => {
    if (!lineRef.current) return;
    const box = new THREE.Box3().setFromObject(target);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const geo = new THREE.BoxGeometry(size.x + 1, size.y + 1, size.z + 1);
    const edges = new THREE.EdgesGeometry(geo);
    lineRef.current.geometry.dispose();
    lineRef.current.geometry = edges;
    lineRef.current.position.copy(center);
  });

  return (
    <lineSegments ref={lineRef}>
      <bufferGeometry />
      <lineBasicMaterial color={0x2196f3} transparent opacity={0.8} />
    </lineSegments>
  );
}

// ─── Modül wrapper ───────────────────────────────────────────────
function ModuleWrapper({
  moduleId,
  isSelected,
  hidden,
}: {
  moduleId: number;
  isSelected: boolean;
  hidden: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [mounted, setMounted] = useState(false);
  const mod = useEditorStore((s) => s.modules.find((m) => m.id === moduleId));
  const shadingMode = useEditorStore((s) => s.shadingMode);
  const selectModule = useEditorStore((s) => s.selectModule);
  const updateModule = useEditorStore((s) => s.updateModule);

  useEffect(() => {
    if (groupRef.current) setMounted(true);
  }, []);

  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      selectModule(moduleId);
    },
    [selectModule, moduleId],
  );

  const handleTransformChange = useCallback(() => {
    if (!groupRef.current) return;
    const pos = groupRef.current.position;
    updateModule(moduleId, { x: pos.x, y: pos.y, z: pos.z });
  }, [updateModule, moduleId]);

  if (!mod) return null;

  return (
    <group visible={!hidden}>
      <group ref={groupRef} onClick={handleClick}>
        <ModuleRenderer module={mod} shadingMode={shadingMode} />
      </group>
      {isSelected && mounted && groupRef.current && (
        <>
          <SelectionHighlight target={groupRef.current} />
          <TransformControls
            object={groupRef.current}
            mode="translate"
            onObjectChange={handleTransformChange}
          />
        </>
      )}
    </group>
  );
}

// ─── Kamera pozisyon hesaplama ────────────────────────────────────
function calcCameraForView(
  view: CameraView,
  fov: number,
  selectedOnly: boolean,
): { pos: THREE.Vector3; target: THREE.Vector3; up: THREE.Vector3 } {
  const { center, size } = calcBoundsFromStore(selectedOnly);
  const maxDim = Math.max(size.x, size.y, size.z, 60);

  // FOV'a göre mesafe
  const fovRad = THREE.MathUtils.degToRad(fov / 2);
  const dist = Math.max((maxDim / 2) / Math.tan(fovRad) * 2.2, 150);

  const pos = center.clone();
  const up = new THREE.Vector3(0, 1, 0);

  switch (view) {
    case 'front':  pos.z += dist; break;
    case 'back':   pos.z -= dist; break;
    case 'right':  pos.x += dist; break;
    case 'left':   pos.x -= dist; break;
    case 'top':    pos.y += dist; up.set(0, 0, -1); break;
    case 'bottom': pos.y -= dist; up.set(0, 0, 1); break;
    case 'iso':
      pos.x += dist * 0.55;
      pos.y += dist * 0.45;
      pos.z += dist * 0.65;
      break;
  }

  return { pos, target: center, up };
}

// ─── CameraController (Canvas içinde) ────────────────────────────
function CameraController() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const controls = useThree((s) => s.controls) as {
    target: THREE.Vector3;
    update: () => void;
  } | null;
  const invalidate = useThree((s) => s.invalidate);

  const lastSeq = useRef(0);
  const wasInspecting = useRef(false);
  const savedPos = useRef(new THREE.Vector3(0, 120, 400));
  const savedTarget = useRef(new THREE.Vector3(0, 50, 0));
  const savedUp = useRef(new THREE.Vector3(0, 1, 0));

  const activeView = useInspectionStore((s) => s.activeView);
  const seq = useInspectionStore((s) => s.seq);
  const selectedId = useEditorStore((s) => s.selectedId);

  useEffect(() => {
    if (seq === lastSeq.current) return;
    lastSeq.current = seq;

    // ── Inspection'dan çıkış ──
    if (activeView === null) {
      if (wasInspecting.current) {
        applyCamera(camera, controls, savedPos.current, savedTarget.current, savedUp.current);
        wasInspecting.current = false;
      }
      invalidate();
      return;
    }

    // ── İlk inspection girişi — mevcut durumu kaydet ──
    if (!wasInspecting.current) {
      savedPos.current.copy(camera.position);
      savedUp.current.copy(camera.up);
      if (controls) {
        savedTarget.current.copy(controls.target);
      }
      wasInspecting.current = true;
    }

    // ── Kamerayı ayarla ──
    const hasSelection = selectedId !== null;
    const { pos, target, up } = calcCameraForView(activeView, camera.fov, hasSelection);
    applyCamera(camera, controls, pos, target, up);
    invalidate();
  }, [activeView, seq, selectedId, camera, controls, invalidate]);

  return null;
}

/** Kamera + OrbitControls'u güvenli şekilde güncelle */
function applyCamera(
  camera: THREE.PerspectiveCamera,
  controls: { target: THREE.Vector3; update: () => void } | null,
  pos: THREE.Vector3,
  target: THREE.Vector3,
  up: THREE.Vector3,
) {
  // Önce controls target'ını ayarla
  if (controls) {
    controls.target.copy(target);
  }

  // Sonra kamerayı konumlandır
  camera.position.copy(pos);
  camera.up.copy(up);
  camera.lookAt(target);
  camera.updateProjectionMatrix();

  // Controls'u senkronize et
  if (controls) {
    controls.update();
  }
}

// ─── Scene ───────────────────────────────────────────────────────
function Scene() {
  const modules = useEditorStore((s) => s.modules);
  const selectedId = useEditorStore((s) => s.selectedId);
  const isInspecting = useInspectionStore((s) => s.activeView !== null);

  // Inspection modunda seçili obje varsa sadece onu göster
  const inspectingSingle = isInspecting && selectedId !== null;

  return (
    <>
      <PerspectiveCamera
        makeDefault
        fov={45}
        position={[0, 120, 400]}
        near={1}
        far={5000}
      />

      <ambientLight intensity={0.6} />
      <directionalLight
        position={[100, 200, 100]}
        intensity={0.8}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {isInspecting && (
        <>
          <directionalLight position={[-100, 100, -100]} intensity={0.4} />
          <directionalLight position={[0, -100, 50]} intensity={0.2} />
        </>
      )}

      {!isInspecting && (
        <gridHelper args={[2000, 50, '#adb5bd', '#cfd4da']} />
      )}

      {/* Modüller */}
      <group name="modules">
        {modules.map((mod) => (
          <ModuleWrapper
            key={mod.id}
            moduleId={mod.id}
            isSelected={selectedId === mod.id}
            hidden={inspectingSingle && mod.id !== selectedId}
          />
        ))}
      </group>

      {/* OrbitControls — makeDefault ile useThree().controls'a kaydolur */}
      <OrbitControls
        makeDefault
        target={[0, 50, 0]}
        enableDamping
        dampingFactor={0.1}
        rotateSpeed={0.25}
        mouseButtons={{
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.ROTATE,
          RIGHT: THREE.MOUSE.PAN,
        }}
      />

      <CameraController />
      <ViewGizmo />

      <Suspense fallback={null}>
        <Environment preset="apartment" environmentIntensity={0.3} />
      </Suspense>
    </>
  );
}

// ─── Viewport ────────────────────────────────────────────────────
export default function Viewport() {
  const isInspecting = useInspectionStore((s) => s.activeView !== null);
  const deselect = useEditorStore((s) => s.deselect);

  const handlePointerMissed = useCallback(() => {
    deselect();
  }, [deselect]);

  return (
    <CanvasErrorBoundary>
      <div className="relative w-full h-full">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          gl={{ preserveDrawingBuffer: true, antialias: true }}
          onPointerMissed={handlePointerMissed}
          style={{
            width: '100%',
            height: '100%',
            background: '#f8f9fa',
          }}
        >
          <Scene />
        </Canvas>

        <CameraBar />
        <ViewModeToggle />
      </div>
    </CanvasErrorBoundary>
  );
}
