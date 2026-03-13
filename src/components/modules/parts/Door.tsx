/**
 * Kapak bileşeni — drawDoorLeaf() R3F karşılığı (satır 2127-2171).
 * Varyantlar: düz, ayna (mirror), camlı (glass), fugalı (fuga), CNC çerçeve.
 * Açılma animasyonu: parent group rotation ile yönetilir.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import type { MaterialSet, ShadingMode } from '@/types/three';
import { Box } from './Box';

export type DoorVariant = 'plain' | 'mirror' | 'cnc' | 'fuga' | 'glass';

interface DoorProps {
  width: number;
  height: number;
  thickness: number;
  position: [number, number, number];
  variant: DoorVariant;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
}

export function Door({
  width,
  height,
  thickness,
  position,
  variant,
  materialSet,
  shadingMode,
}: DoorProps) {
  const { door: matDoor, mirror: matMirror, glass: matGlass, rail: matRail, edge } =
    materialSet;
  const [ox, oy, oz] = position;

  if (variant === 'mirror') {
    return <MirrorDoor w={width} h={height} th={thickness} ox={ox} oy={oy} oz={oz} matDoor={matDoor} matMirror={matMirror} edge={edge} shadingMode={shadingMode} />;
  }
  if (variant === 'glass') {
    return <GlassDoor w={width} h={height} th={thickness} ox={ox} oy={oy} oz={oz} matDoor={matDoor} matGlass={matGlass} edge={edge} shadingMode={shadingMode} />;
  }
  if (variant === 'fuga') {
    return <FugaDoor w={width} h={height} th={thickness} ox={ox} oy={oy} oz={oz} matDoor={matDoor} matRail={matRail} edge={edge} shadingMode={shadingMode} />;
  }
  if (variant === 'cnc') {
    return <CncDoor w={width} h={height} th={thickness} ox={ox} oy={oy} oz={oz} matDoor={matDoor} edge={edge} shadingMode={shadingMode} />;
  }

  // Plain door
  return (
    <Box
      width={width}
      height={height}
      depth={thickness}
      position={[ox, oy, oz]}
      material={matDoor}
      edge={edge}
      shadingMode={shadingMode}
    />
  );
}

/* ── Ayna kapak ── */
interface VariantProps {
  w: number;
  h: number;
  th: number;
  ox: number;
  oy: number;
  oz: number;
  edge: THREE.LineBasicMaterial | null;
  shadingMode: ShadingMode;
}

function MirrorDoor({
  w, h, th, ox, oy, oz,
  matDoor, matMirror, edge, shadingMode,
}: VariantProps & { matDoor: THREE.Material; matMirror: THREE.Material }) {
  return (
    <group>
      <Box width={w} height={h} depth={th} position={[ox, oy, oz]} material={matDoor} edge={edge} shadingMode={shadingMode} />
      <Box width={w - 0.4} height={h - 0.4} depth={0.4} position={[ox, oy, oz + th / 2 + 0.2]} material={matMirror} edge={edge} shadingMode={shadingMode} />
    </group>
  );
}

/* ── Camlı kapak ── */
function GlassDoor({
  w, h, th, ox, oy, oz,
  matDoor, matGlass, edge, shadingMode,
}: VariantProps & { matDoor: THREE.Material; matGlass: THREE.Material }) {
  const fW = 6;
  return (
    <group>
      {/* Üst çerçeve */}
      <Box width={w} height={fW} depth={th} position={[ox, oy + h / 2 - fW / 2, oz]} material={matDoor} edge={edge} shadingMode={shadingMode} />
      {/* Alt çerçeve */}
      <Box width={w} height={fW} depth={th} position={[ox, oy - h / 2 + fW / 2, oz]} material={matDoor} edge={edge} shadingMode={shadingMode} />
      {/* Sol çerçeve */}
      <Box width={fW} height={h - 2 * fW} depth={th} position={[ox - w / 2 + fW / 2, oy, oz]} material={matDoor} edge={edge} shadingMode={shadingMode} />
      {/* Sağ çerçeve */}
      <Box width={fW} height={h - 2 * fW} depth={th} position={[ox + w / 2 - fW / 2, oy, oz]} material={matDoor} edge={edge} shadingMode={shadingMode} />
      {/* Cam panel */}
      <Box width={w - 2 * fW + 1} height={h - 2 * fW + 1} depth={0.4} position={[ox, oy, oz]} material={matGlass} edge={edge} shadingMode={shadingMode} />
    </group>
  );
}

/* ── Fugalı kapak ── */
function FugaDoor({
  w, h, th, ox, oy, oz,
  matDoor, matRail, edge, shadingMode,
}: VariantProps & { matDoor: THREE.Material; matRail: THREE.Material }) {
  const fW = 6;
  const frameDepth = 0.6;
  const panelTh = th - frameDepth;

  const frameGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, -h / 2);
    shape.lineTo(w / 2, -h / 2);
    shape.lineTo(w / 2, h / 2);
    shape.lineTo(-w / 2, h / 2);
    shape.lineTo(-w / 2, -h / 2);

    const hole = new THREE.Path();
    hole.moveTo(-w / 2 + fW, -h / 2 + fW);
    hole.lineTo(-w / 2 + fW, h / 2 - fW);
    hole.lineTo(w / 2 - fW, h / 2 - fW);
    hole.lineTo(w / 2 - fW, -h / 2 + fW);
    hole.lineTo(-w / 2 + fW, -h / 2 + fW);
    shape.holes.push(hole);

    return new THREE.ExtrudeGeometry(shape, {
      depth: frameDepth,
      bevelEnabled: false,
      steps: 1,
    });
  }, [w, h, fW, frameDepth]);

  const edgesGeo = useMemo(
    () => (edge ? new THREE.EdgesGeometry(frameGeometry) : null),
    [edge, frameGeometry],
  );

  // Fuga olukları
  const innerW = w - 2 * fW;
  const innerH = h - 2 * fW;
  const grooveStep = 5;
  const grooveCount = Math.floor(innerW / grooveStep);
  const startX = ox - innerW / 2;

  return (
    <group>
      {/* Arka panel */}
      <Box width={w} height={h} depth={panelTh} position={[ox, oy, oz - frameDepth / 2]} material={matDoor} edge={edge} shadingMode={shadingMode} />
      {/* Çerçeve (ExtrudeGeometry) */}
      <mesh
        geometry={frameGeometry}
        material={matDoor}
        position={[ox, oy, oz + th / 2 - frameDepth]}
        castShadow={shadingMode === 'render'}
        receiveShadow={shadingMode === 'render'}
      >
        {edge && edgesGeo && <lineSegments geometry={edgesGeo} material={edge} />}
      </mesh>
      {/* Fuga olukları */}
      {Array.from({ length: grooveCount - 1 }, (_, k) => (
        <Box
          key={k}
          width={0.2}
          height={innerH}
          depth={0.1}
          position={[startX + (k + 1) * grooveStep, oy, oz - 0.3 + panelTh / 2 + 0.05]}
          material={matRail}
          edge={edge}
          shadingMode={shadingMode}
        />
      ))}
    </group>
  );
}

/* ── CNC çerçeve kapak ── */
function CncDoor({
  w, h, th, ox, oy, oz,
  matDoor, edge, shadingMode,
}: VariantProps & { matDoor: THREE.Material }) {
  const isSmall = h < 45;
  const fW = isSmall ? 3.5 : 7;
  const baseTh = th - 0.6;
  const frameTh = 0.6;

  const frameGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2, -h / 2);
    shape.lineTo(w / 2, -h / 2);
    shape.lineTo(w / 2, h / 2);
    shape.lineTo(-w / 2, h / 2);
    shape.lineTo(-w / 2, -h / 2);

    const hole = new THREE.Path();
    hole.moveTo(-w / 2 + fW, -h / 2 + fW);
    hole.lineTo(-w / 2 + fW, h / 2 - fW);
    hole.lineTo(w / 2 - fW, h / 2 - fW);
    hole.lineTo(w / 2 - fW, -h / 2 + fW);
    hole.lineTo(-w / 2 + fW, -h / 2 + fW);
    shape.holes.push(hole);

    return new THREE.ExtrudeGeometry(shape, {
      depth: frameTh,
      bevelEnabled: false,
    });
  }, [w, h, fW, frameTh]);

  const edgesGeo = useMemo(
    () => (edge ? new THREE.EdgesGeometry(frameGeometry) : null),
    [edge, frameGeometry],
  );

  const innerW = w - 2 * fW - 2;
  const innerH = h - 2 * fW - 2;

  return (
    <group>
      {/* Alt panel */}
      <Box width={w} height={h} depth={baseTh} position={[ox, oy, oz - frameTh / 2]} material={matDoor} edge={edge} shadingMode={shadingMode} />
      {/* Çerçeve */}
      <mesh
        geometry={frameGeometry}
        material={matDoor}
        position={[ox, oy, oz + th / 2 - frameTh]}
        castShadow={shadingMode === 'render'}
        receiveShadow={shadingMode === 'render'}
      >
        {edge && edgesGeo && <lineSegments geometry={edgesGeo} material={edge} />}
      </mesh>
      {/* İç panel */}
      <Box
        width={innerW}
        height={innerH}
        depth={frameTh - 0.2}
        position={[ox, oy, oz + th / 2 - frameTh + 0.1]}
        material={matDoor}
        edge={edge}
        shadingMode={shadingMode}
      />
    </group>
  );
}
