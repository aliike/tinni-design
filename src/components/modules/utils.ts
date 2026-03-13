/**
 * Modül bileşenleri arasında paylaşılan yardımcı fonksiyonlar.
 */
import type { ModuleInstance } from '@/types/module';
import type { DoorVariant } from './parts';

/** Modülün key ve type'ına göre kapak varyantını belirle */
export function getDoorVariant(key: string, type: string): DoorVariant {
  if (type.includes('mirror')) return 'mirror';
  if (key.includes('cnc')) return 'cnc';
  if (key.includes('fuga')) return 'fuga';
  if (type.includes('glass') || type.includes('cam')) return 'glass';
  return 'plain';
}

/** Kendinden kulplu mu? (profil kulpu veya banyo kapağı) */
export function isSelfHandle(key: string): boolean {
  return key.includes('kulplu') || key.includes('banyo_kapak');
}

/** Çift kapak mı? (tüm modül tipleri için genel kontrol) */
export function isDoubleType(mod: ModuleInstance): boolean {
  return (
    mod.type.includes('double') ||
    mod.type === 'base_double' ||
    mod.key.includes('cift') ||
    mod.type === 'bath_mirror_double'
  );
}

/**
 * Gövde derinliği hesapla.
 * Kapağı olan base/drawer/bottle tiplerinde d - TH.
 */
export function calcBodyDepth(mod: ModuleInstance): number {
  if (
    mod.hasDoor &&
    !mod.type.includes('sliding') &&
    !mod.type.includes('drawer') &&
    mod.type !== 'base_bottle'
  ) {
    return mod.d - mod.th;
  }
  if (mod.type.includes('drawer') || mod.type === 'base_bottle') {
    return mod.d - mod.th;
  }
  return mod.d;
}
