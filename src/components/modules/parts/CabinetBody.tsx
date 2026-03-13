/**
 * Dolap gövdesi: yan paneller, alt/üst tablalar, arkalık, kayıtlar.
 * Orijinal buildMesh() satır 2238-2272 (standart gövde).
 *
 * Modül tipine göre gövde yapısı:
 * - wall/tall/vestiyer/shoe/bath_open/bath_mirror: alt+üst tabla tam derinlik
 * - base (profile): arka+ön kayıt (10cm şerit), üst tabla yok
 * - base (normal): arka+ön kayıt (10cm şerit), üst tabla yok
 */
import type { MaterialSet, ShadingMode } from '@/types/three';
import type { ModuleInstance } from '@/types/module';
import { DEFAULT_BACK_THICKNESS, BACK_PANEL_OFFSET } from '@/constants/defaults';
import { Box } from './Box';

interface CabinetBodyProps {
  module: ModuleInstance;
  materialSet: MaterialSet;
  shadingMode: ShadingMode;
  bodyDepth: number;
  bodyH: number;
  baseY: number;
}

/** Tam alt+üst tablaya sahip tipler */
function hasFullTopBottom(type: string): boolean {
  return (
    type.includes('wall') ||
    type.includes('bath_wall') ||
    type.includes('tall') ||
    type.includes('vestiyer') ||
    type.includes('shoe') ||
    type.includes('bath_open_shelf') ||
    type.includes('bath_mirror')
  );
}

export function CabinetBody({
  module: mod,
  materialSet,
  shadingMode,
  bodyDepth,
  bodyH,
  baseY,
}: CabinetBodyProps) {
  const { body: matBody, edge } = materialSet;
  const TH = mod.th;
  const Y = baseY;
  const isProfile = mod.type.includes('profile');
  const golaProfileZ = bodyDepth - 2.0;

  return (
    <group>
      {/* Sol yan panel */}
      <Box
        width={TH}
        height={bodyH}
        depth={bodyDepth}
        position={[TH / 2, Y + bodyH / 2, bodyDepth / 2]}
        material={matBody}
        edge={edge}
        shadingMode={shadingMode}
      />
      {/* Sağ yan panel */}
      <Box
        width={TH}
        height={bodyH}
        depth={bodyDepth}
        position={[mod.w - TH / 2, Y + bodyH / 2, bodyDepth / 2]}
        material={matBody}
        edge={edge}
        shadingMode={shadingMode}
      />

      {hasFullTopBottom(mod.type) ? (
        <>
          {/* Alt tabla (tam derinlik) */}
          <Box
            width={mod.w - 2 * TH}
            height={TH}
            depth={bodyDepth}
            position={[mod.w / 2, Y + TH / 2, bodyDepth / 2]}
            material={matBody}
            edge={edge}
            shadingMode={shadingMode}
          />
          {/* Üst tabla (tam derinlik) */}
          <Box
            width={mod.w - 2 * TH}
            height={TH}
            depth={bodyDepth}
            position={[mod.w / 2, Y + bodyH - TH / 2, bodyDepth / 2]}
            material={matBody}
            edge={edge}
            shadingMode={shadingMode}
          />
          {/* LED şerit (wall + hasLed) */}
          {mod.type.includes('wall') && mod.hasLed && (
            <Box
              width={mod.w - 2 * TH}
              height={0.2}
              depth={0.8}
              position={[
                mod.w / 2,
                Y - 0.1,
                BACK_PANEL_OFFSET + DEFAULT_BACK_THICKNESS + 1,
              ]}
              material={materialSet.led}
              edge={edge}
              shadingMode={shadingMode}
            />
          )}
        </>
      ) : (
        <>
          {/* Alt tabla (tam derinlik) */}
          <Box
            width={mod.w - 2 * TH}
            height={TH}
            depth={bodyDepth}
            position={[mod.w / 2, Y + TH / 2, bodyDepth / 2]}
            material={matBody}
            edge={edge}
            shadingMode={shadingMode}
          />
          {isProfile ? (
            <>
              {/* Arka kayıt */}
              <Box
                width={mod.w - 2 * TH}
                height={TH}
                depth={10}
                position={[mod.w / 2, Y + bodyH - TH / 2, 5]}
                material={matBody}
                edge={edge}
                shadingMode={shadingMode}
              />
              {/* Ön kayıt — profilin arkasında hizalı */}
              <Box
                width={mod.w - 2 * TH}
                height={TH}
                depth={10}
                position={[
                  mod.w / 2,
                  Y + bodyH - TH / 2,
                  golaProfileZ - 5.0,
                ]}
                material={matBody}
                edge={edge}
                shadingMode={shadingMode}
              />
            </>
          ) : (
            <>
              {/* Ön kayıt */}
              <Box
                width={mod.w - 2 * TH}
                height={TH}
                depth={10}
                position={[mod.w / 2, Y + bodyH - TH / 2, bodyDepth - 5]}
                material={matBody}
                edge={edge}
                shadingMode={shadingMode}
              />
              {/* Arka kayıt */}
              <Box
                width={mod.w - 2 * TH}
                height={TH}
                depth={10}
                position={[mod.w / 2, Y + bodyH - TH / 2, 5]}
                material={matBody}
                edge={edge}
                shadingMode={shadingMode}
              />
            </>
          )}
        </>
      )}

      {/* Arkalık */}
      {mod.hasBack && (
        <Box
          width={mod.w - 2 * TH + 1.6}
          height={bodyH - 2 * TH + 1.6}
          depth={DEFAULT_BACK_THICKNESS}
          position={[
            mod.w / 2,
            Y + bodyH / 2,
            BACK_PANEL_OFFSET + DEFAULT_BACK_THICKNESS / 2,
          ]}
          material={matBody}
          edge={edge}
          shadingMode={shadingMode}
        />
      )}

      {/* Üst dolap askı aksesuarları */}
      {mod.type.includes('wall') && (
        <>
          <Box
            width={3}
            height={3}
            depth={3}
            position={[
              TH + 2,
              Y + bodyH - 3 / 2 - 2,
              BACK_PANEL_OFFSET + DEFAULT_BACK_THICKNESS + 3 / 2 + 1,
            ]}
            material={materialSet.metal}
            edge={edge}
            shadingMode={shadingMode}
          />
          <Box
            width={3}
            height={3}
            depth={3}
            position={[
              mod.w - TH - 2,
              Y + bodyH - 3 / 2 - 2,
              BACK_PANEL_OFFSET + DEFAULT_BACK_THICKNESS + 3 / 2 + 1,
            ]}
            material={materialSet.metal}
            edge={edge}
            shadingMode={shadingMode}
          />
        </>
      )}
    </group>
  );
}
