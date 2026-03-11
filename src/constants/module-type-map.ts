/**
 * Gemini AI type → LIBRARY key eşleme tablosu.
 * Kaynak: docs/original/tinni_studio_master_L_kitchen.html satır 4985-5049
 */
export const MODULE_TYPE_MAP: Record<string, string> = {
  // Alt Dolaplar - Standart
  base_single_door: 'alt_tek',
  base_double_door: 'alt_cift',
  base_3_drawer: 'alt_cek',
  base_drawer_door: 'alt_cek_kapak',
  base_bottle_pullout: 'alt_siselik',
  base_sink_single: 'alt_tek',
  base_sink_double: 'alt_cift',
  // Gola (Kulpsuz)
  gola_drawer: 'alt_kulpsuz_cek',
  gola_single_door: 'alt_kulpsuz_kapak',
  gola_double_door: 'alt_kulpsuz_cift',
  gola_drawer_door: 'alt_gola_cek_kapak',
  // CNC
  cnc_base_single: 'alt_cnc_tek',
  cnc_base_double: 'alt_cnc_cift',
  cnc_drawer: 'alt_cnc_cek',
  cnc_wall_single: 'ust_cnc_tek',
  cnc_wall_double: 'ust_cnc_cift',
  cnc_gola_drawer: 'alt_kulpsuz_cnc_cek',
  cnc_gola_single: 'alt_kulpsuz_cnc_kapak',
  cnc_gola_double: 'alt_kulpsuz_cnc_cift',
  cnc_tall: 'boy_cnc',
  // Shaker / Country
  shaker_base_single: 'alt_fuga_tek',
  shaker_base_double: 'alt_fuga_cift',
  shaker_wall_single: 'ust_fuga_tek',
  shaker_wall_double: 'ust_fuga_cift',
  // Üst Dolaplar
  wall_single_door: 'ust_std',
  wall_double_door: 'ust_cift',
  wall_glass_single: 'ust_cam',
  wall_glass_double: 'ust_cift_cam',
  wall_lift: 'ust_kalkar_ikili',
  wall_lift_glass: 'ust_kalkar_ikili_cam',
  wall_self_handle_single: 'ust_kulplu_tek',
  wall_self_handle_double: 'ust_kulplu_cift',
  // Boy Dolaplar
  tall_cabinet: 'boy_dolap',
  tall_pantry: 'boy_dolap',
  tall_fridge: 'boy_buzdolabi_mod',
  tall_cnc: 'boy_cnc',
  // Banyo
  bath_base_single: 'banyo_alt',
  bath_base_double: 'banyo_alt_cift',
  bath_wall_single: 'banyo_kapak_tek',
  bath_wall_double: 'banyo_kapak_cift',
  bath_mirror_single: 'banyo_ayna_tek',
  bath_mirror_double: 'banyo_ayna',
  bath_shelf: 'banyo_raf_mod',
  bath_cnc_base: 'banyo_alt_cnc',
  bath_cnc_wall: 'banyo_kapak_cnc',
  // TV
  tv_unit: 'tv_alt',
  // Genel fallback
  base_cabinet: 'alt_tek',
  wall_cabinet: 'ust_std',
  drawer_unit: 'alt_cek',
  sink_cabinet: 'alt_cift',
  corner_cabinet: 'alt_cift',
  open_shelf: 'ust_std',
  pantry: 'boy_dolap',
  fridge_cabinet: 'boy_buzdolabi_mod',
};
