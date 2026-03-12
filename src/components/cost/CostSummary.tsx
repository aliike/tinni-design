'use client';

import { useCostStore } from '@/stores/cost-store';
import { useUIStore } from '@/stores/ui-store';
import { t } from '@/i18n';
import { CurrencyType } from '@/types/cost';

const CURRENCIES: CurrencyType[] = ['TL', 'USD', 'EUR'];

export default function CostSummary() {
  const { currency, setCurrency } = useCostStore();
  const language = useUIStore((s) => s.language);

  const symbol = currency === 'TL' ? '₺' : currency === 'USD' ? '$' : '€';

  return (
    <div className="px-4 py-4 border-b border-border text-center">
      <div className="text-[9px] font-bold uppercase tracking-wider text-[#999] mb-1">
        {t('total_cost', language)}
      </div>
      <div className="font-mono text-4xl font-extrabold text-black tracking-tight">
        {symbol}0
      </div>
      <div className="text-[10px] text-[#888] font-mono mt-1">
        0.00 m² MDF
      </div>
      <div className="flex justify-center gap-1 mt-2">
        {CURRENCIES.map((cur) => (
          <button
            key={cur}
            onClick={() => setCurrency(cur)}
            className={`px-3 py-1 text-[9px] font-bold rounded border cursor-pointer transition-colors ${
              currency === cur
                ? 'bg-black text-white border-black'
                : 'bg-white text-[#555] border-border hover:border-black'
            }`}
          >
            {cur}
          </button>
        ))}
      </div>
    </div>
  );
}
