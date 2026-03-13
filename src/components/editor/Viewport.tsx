'use client';

/**
 * Ana 3D viewport.
 * - editor-store modules[] → ModuleRenderer
 * - Tıklama: raycaster → selectModule / deselect
 * - Seçili modül: wireframe bounding box highlight
 * - TransformControls: drag → updateModule pozisyon
 */
import { useCallback, useRef, useState, useEffect, Component, Suspense } from 'react';
import type { ReactNode } from 'react';
import { Canvas, ThreeEvent } from '@react-three/fiber';
import {
  OrbitControls,
  Environment,
  PerspectiveCamera,
  TransformControls,
} from '@react-three/drei';
import * as THREE from 'three';
import { useEditorStore } from '@/stores/editor-store';
import { ModuleRenderer } from '@/components/modules/ModuleRenderer';
import { CameraBar, CameraViewController } from './CameraBar';
import { ViewModeToggle } from './ViewModeToggle';
import { ViewGizmo } from './ViewGizmo';

// ─── R3F Canvas error boundary ───────────────────────────────────
interface ErrorBoundaryState {
  error: Error | null;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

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

// ─── Seçili modül highlight (wireframe bounding box) ─────────────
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

// ─── Tek modül wrapper — tıklama + TransformControls ─────────────
function ModuleWrapper({
  moduleId,
  isSelected,
}: {
  moduleId: number;
  isSelected: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [mounted, setMounted] = useState(false);
  const mod = useEditorStore((s) => s.modules.find((m) => m.id === moduleId));
  const shadingMode = useEditorStore((s) => s.shadingMode);
  const selectModule = useEditorStore((s) => s.selectModule);
  const updateModule = useEditorStore((s) => s.updateModule);

  // ref mount sonrası kullanılabilir olsun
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
    <>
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
    </>
  );
}

// ─── Scene içeriği ───────────────────────────────────────────────
function Scene() {
  const modules = useEditorStore((s) => s.modules);
  const selectedId = useEditorStore((s) => s.selectedId);
  const deselect = useEditorStore((s) => s.deselect);
  const modulesGroupRef = useRef<THREE.Group>(null);

  const handlePointerMissed = useCallback(() => {
    deselect();
  }, [deselect]);

  return (
    <>
      {/* Kamera — önden, hafif yukarıdan */}
      <PerspectiveCamera
        makeDefault
        fov={45}
        position={[0, 120, 400]}
        near={1}
        far={5000}
      />

      {/* Işıklar */}
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[100, 200, 100]}
        intensity={0.7}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {/* Grid */}
      <gridHelper args={[2000, 50, '#adb5bd', '#cfd4da']} />

      {/* Zemin */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.1, 0]}
        name="ground"
      >
        <planeGeometry args={[5000, 5000]} />
        <meshBasicMaterial color="#f8f9fa" side={THREE.DoubleSide} />
      </mesh>

      {/* Modüller */}
      <group
        ref={modulesGroupRef}
        name="modules"
        onPointerMissed={handlePointerMissed}
      >
        {modules.map((mod) => (
          <ModuleWrapper
            key={mod.id}
            moduleId={mod.id}
            isSelected={selectedId === mod.id}
          />
        ))}
      </group>

      {/* Kontroller */}
      <OrbitControls
        makeDefault
        target={[0, 50, 0]}
        enableDamping
        rotateSpeed={0.25}
        mouseButtons={{
          LEFT: THREE.MOUSE.ROTATE,
          MIDDLE: THREE.MOUSE.ROTATE,
          RIGHT: THREE.MOUSE.PAN,
        }}
      />

      {/* Kamera view controller (store'dan gelen istekleri uygular) */}
      <CameraViewController modulesGroupRef={modulesGroupRef} />

      {/* Gizmo */}
      <ViewGizmo />

      {/* Environment HDR — Suspense ile sarılı, yüklenemezse sahne çökmez */}
      <Suspense fallback={null}>
        <Environment preset="apartment" environmentIntensity={0.3} />
      </Suspense>
    </>
  );
}

export default function Viewport() {
  return (
    <CanvasErrorBoundary>
      <div className="relative w-full h-full">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          gl={{ preserveDrawingBuffer: true, antialias: true }}
          style={{ width: '100%', height: '100%' }}
        >
          <Scene />
        </Canvas>

        {/* HTML overlay kontrolleri */}
        <CameraBar />
        <ViewModeToggle />
      </div>
    </CanvasErrorBoundary>
  );
}
