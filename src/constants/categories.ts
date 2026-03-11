export interface CategoryGroup {
  titleKey: string;
  items: string[];
}

export interface Category {
  targetId: string;
  groups: CategoryGroup[];
}

export const CATEGORIES: Record<string, Category> = {
  mutfak: {
    targetId: 'tab-mutfak',
    groups: [
      { titleKey: 'cat_base', items: ['alt_tek', 'alt_cift', 'alt_cek', 'alt_cek_kapak', 'alt_siselik'] },
      { titleKey: 'cat_gola', items: ['alt_kulpsuz_cek', 'alt_gola_cek_kapak', 'alt_kulpsuz_kapak', 'alt_kulpsuz_cift'] },
      { titleKey: 'cat_cnc', items: ['alt_cnc_tek', 'alt_cnc_cift', 'ust_cnc_tek', 'ust_cnc_cift', 'alt_cnc_cek', 'alt_kulpsuz_cnc_cek', 'alt_kulpsuz_cnc_kapak', 'alt_kulpsuz_cnc_cift', 'boy_cnc'] },
      { titleKey: 'cat_fuga', items: ['alt_fuga_tek', 'alt_fuga_cift', 'ust_fuga_tek', 'ust_fuga_cift'] },
      { titleKey: 'cat_wall', items: ['ust_std', 'ust_cift', 'ust_cam', 'ust_cift_cam', 'ust_kalkar_ikili', 'ust_kalkar_ikili_cam'] },
      { titleKey: 'cat_wall_handle', items: ['ust_kulplu_tek', 'ust_kulplu_cift'] },
      { titleKey: 'cat_tall', items: ['boy_dolap', 'boy_buzdolabi_mod'] },
    ],
  },
  banyo: {
    targetId: 'tab-banyo',
    groups: [
      { titleKey: 'cat_bath', items: ['banyo_alt', 'banyo_alt_cift', 'banyo_kapak_tek', 'banyo_kapak_cift', 'banyo_raf_mod', 'banyo_ayna_tek', 'banyo_ayna'] },
      { titleKey: 'cat_bath_cnc', items: ['banyo_alt_cnc', 'banyo_kapak_cnc'] },
    ],
  },
  tv: {
    targetId: 'tab-tv',
    groups: [
      { titleKey: 'cat_tv', items: ['tv_alt'] },
    ],
  },
};
