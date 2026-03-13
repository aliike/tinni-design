/**
 * Raf bileşeni — eşit aralıklı raflar + raf pimleri.
 * Orijinal buildMesh() satır 2442-2449 ve addShelfPins() satır 2173-2177.
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import type { MaterialSet, ShadingMode } from '@/types/three';
import {
  DEFAULT_BACK_THICKNESS,
  BACK_PANEL_OFFSET,
  SHELF_PIN_RADIUS,
  SHELF_PIN_SEGMENTS,
} from '@/constants/defaults';
import { Box } from './Box';

interface ShelfProps {
  /** Modül genişliği */
  moduleWidth: number;
  /** Gövde yüksekliği */
  bodyH: number;
  /** Gövde derinliği (kapak hariç) */
  bodyDepth: number;
  /** Gövde panel kalınlığı */
  thickness: number;
  /** Raf sayısı */
  count: number;
  /** Gövde alt kenarı Y pozisyonu */
  baseY: number;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
}

export function Shelf({
  moduleWidth,
  bodyH,
  bodyDepth,
  thickness,
  count,
  baseY,
  materialSet,
  shadingMode,
}: ShelfProps) {
  const { body: matBody, metal: matMetal, edge } = materialSet;

  const shelfDepth = bodyDepth - BACK_PANEL_OFFSET - DEFAULT_BACK_THICKNESS - 2;
  const shelfZ = BACK_PANEL_OFFSET + DEFAULT_BACK_THICKNESS + shelfDepth / 2;
  const shelfW = moduleWidth - 2 * thickness - 0.2;

  const pinGeometry = useMemo(
    () => new THREE.CylinderGeometry(SHELF_PIN_RADIUS, SHELF_PIN_RADIUS, 1, SHELF_PIN_SEGMENTS),
    [],
  );

  const shelves = useMemo(() => {
    const result: { y: number }[] = [];
    for (let i = 1; i <= count; i++) {
      result.push({ y: baseY + (bodyH / (count + 1)) * i });
    }
    return result;
  }, [count, baseY, bodyH]);

  const pinStartZ = BACK_PANEL_OFFSET + DEFAULT_BACK_THICKNESS + 2;
  const pinEndZ = BACK_PANEL_OFFSET + DEFAULT_BACK_THICKNESS + shelfDepth - 2;

  return (
    <group>
      {shelves.map((shelf, idx) => (
        <group key={idx}>
          <Box
            width={shelfW}
            height={thickness}
            depth={shelfDepth}
            position={[moduleWidth / 2, shelf.y, shelfZ]}
            material={matBody}
            edge={edge}
            shadingMode={shadingMode}
          />
          {/* Raf pimleri — sadece render modda */}
          {shadingMode === 'render' && (
            <ShelfPins
              shelfY={shelf.y - thickness / 2 - 0.5}
              moduleWidth={moduleWidth}
              thickness={thickness}
              startZ={pinStartZ}
              endZ={pinEndZ}
              geometry={pinGeometry}
              material={matMetal}
            />
          )}
        </group>
      ))}
    </group>
  );
}

interface ShelfPinsProps {
  shelfY: number;
  moduleWidth: number;
  thickness: number;
  startZ: number;
  endZ: number;
  geometry: THREE.CylinderGeometry;
  material: THREE.Material;
}

function ShelfPins({
  shelfY,
  moduleWidth,
  thickness,
  startZ,
  endZ,
  geometry,
  material,
}: ShelfPinsProps) {
  const xPositions = [thickness, moduleWidth - thickness];
  const zPositions = [startZ + 5, endZ - 5];

  return (
    <group>
      {xPositions.map((tx) =>
        zPositions.map((tz) => (
          <mesh
            key={`${tx}-${tz}`}
            geometry={geometry}
            material={material}
            position={[tx, shelfY, tz]}
            rotation={[0, 0, Math.PI / 2]}
          />
        )),
      )}
    </group>
  );
}
