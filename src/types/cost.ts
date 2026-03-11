/**
 * Maliyet hesaplama tip tanımları.
 * Kaynak: docs/original/tinni_studio_master_L_kitchen.html satır 972
 */

export interface CostConfig {
  mdf: number;
  hinge: number;
  handle: number;
  leg: number;
  mini: number;
  labor: number;
  pin: number;
  screw: number;
  rail: number;
  strut: number;
  profile: number;
  glass: number;
  mirror: number;
  led: number;
  hangerSet: number;
}

export interface HardwareSummary {
  hinge: number;
  handle: number;
  leg: number;
  mini: number;
  pin: number;
  screw: number;
  rail: number;
  strut: number;
  profile: number;
  led: number;
  hangerSet: number;
}

export type CurrencyType = 'TL' | 'USD' | 'EUR';

export interface CostBreakdown {
  mdfCost: number;
  hardwareCost: number;
  glassCost: number;
  mirrorCost: number;
  laborCost: number;
  subtotal: number;
  total: number;
}
