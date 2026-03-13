/**
 * Materyal fabrikası — shading moduna göre materyal seti oluşturur.
 * Kaynak: tinni_studio_master_L_kitchen.html satır 2033-2056
 */
import * as THREE from 'three';
import type { ShadingMode, MaterialSet } from '@/types/three';
import { MATERIAL_COLORS } from '@/constants/defaults';

/**
 * Verilen shading moduna göre tam bir MaterialSet döndürür.
 * Her çağrıda yeni materyaller oluşturulur — dispose ile temizlenmelidir.
 */
export function createMaterialSet(
  mode: ShadingMode,
  doorColor?: string,
): MaterialSet {
  const resolvedDoorColor = doorColor ?? MATERIAL_COLORS.DOOR_DEFAULT;

  if (mode === 'wire') {
    return createWireMaterials();
  }

  if (mode === 'solid') {
    return createSolidMaterials();
  }

  return createRenderMaterials(resolvedDoorColor);
}

function createWireMaterials(): MaterialSet {
  const body = new THREE.MeshBasicMaterial({
    color: MATERIAL_COLORS.WIRE_BODY,
    wireframe: true,
    transparent: true,
    opacity: 0.1,
  });
  const door = new THREE.MeshBasicMaterial({
    color: MATERIAL_COLORS.WIRE_BODY,
    wireframe: true,
  });
  const metal = new THREE.MeshBasicMaterial({
    color: MATERIAL_COLORS.WIRE_METAL,
    wireframe: true,
  });
  const glass = new THREE.MeshBasicMaterial({
    color: MATERIAL_COLORS.WIRE_BODY,
    wireframe: true,
  });

  return {
    body,
    door,
    metal,
    glass,
    mirror: glass,
    rail: metal,
    led: metal,
    edge: createEdgeMaterial(),
  };
}

function createSolidMaterials(): MaterialSet {
  const body = new THREE.MeshStandardMaterial({
    color: MATERIAL_COLORS.SOLID_BODY,
    roughness: 0.5,
  });
  const door = new THREE.MeshStandardMaterial({
    color: MATERIAL_COLORS.SOLID_DOOR,
    roughness: 0.5,
  });
  const metal = new THREE.MeshStandardMaterial({
    color: MATERIAL_COLORS.SOLID_METAL,
    roughness: 0.5,
  });
  const glass = new THREE.MeshStandardMaterial({
    color: MATERIAL_COLORS.SOLID_GLASS,
    roughness: 0.2,
  });
  const mirror = new THREE.MeshStandardMaterial({
    color: MATERIAL_COLORS.SOLID_MIRROR,
    roughness: 0.1,
  });

  return {
    body,
    door,
    metal,
    glass,
    mirror,
    rail: metal,
    led: metal,
    edge: null,
  };
}

function createRenderMaterials(doorColor: string): MaterialSet {
  const body = new THREE.MeshStandardMaterial({
    color: MATERIAL_COLORS.RENDER_BODY,
    roughness: 1.0,
  });
  const door = new THREE.MeshStandardMaterial({
    color: doorColor,
    roughness: 0.9,
  });
  const metal = new THREE.MeshStandardMaterial({
    color: MATERIAL_COLORS.RENDER_METAL,
    metalness: 0.9,
    roughness: 0.3,
  });
  const glass = new THREE.MeshStandardMaterial({
    color: MATERIAL_COLORS.RENDER_GLASS,
    metalness: 0.9,
    roughness: 0.1,
    transparent: true,
    opacity: 0.3,
  });
  const rail = new THREE.MeshStandardMaterial({
    color: MATERIAL_COLORS.RENDER_RAIL,
    metalness: 0.8,
    roughness: 0.2,
  });
  const mirror = new THREE.MeshStandardMaterial({
    color: MATERIAL_COLORS.RENDER_MIRROR,
    metalness: 1.0,
    roughness: 0.0,
  });
  const led = new THREE.MeshStandardMaterial({
    color: MATERIAL_COLORS.RENDER_LED,
    emissive: MATERIAL_COLORS.RENDER_LED_EMISSIVE,
    emissiveIntensity: 2,
  });

  return {
    body,
    door,
    metal,
    glass,
    mirror,
    rail,
    led,
    edge: createEdgeMaterial(),
  };
}

function createEdgeMaterial(): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({
    color: MATERIAL_COLORS.EDGE,
    transparent: true,
    opacity: 0.6,
  });
}

/**
 * MaterialSet içindeki tüm materyalleri dispose eder.
 * Tekrarlanan materyal referansları (rail=metal vb.) güvenle ele alınır.
 */
export function disposeMaterialSet(set: MaterialSet): void {
  const disposed = new Set<THREE.Material>();

  const all: (THREE.Material | null)[] = [
    set.body,
    set.door,
    set.metal,
    set.glass,
    set.mirror,
    set.rail,
    set.led,
    set.edge,
  ];

  for (const mat of all) {
    if (mat && !disposed.has(mat)) {
      mat.dispose();
      disposed.add(mat);
    }
  }
}
