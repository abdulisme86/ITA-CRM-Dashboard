import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { CurrencyMode, DealStage, CustomerType, Opportunity, FunnelStage } from "@/types/crm"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Fixed USD to IDR rate for demonstration: 1 USD = 15,500 IDR
export const USD_TO_IDR_RATE = 15500;

export function formatCurrency(
  val: number,
  currency: CurrencyMode = 'USD',
  compact: boolean = true
): string {
  if (currency === 'IDR') {
    const idrVal = val * USD_TO_IDR_RATE;
    if (compact) {
      if (Math.abs(idrVal) >= 1_000_000_000_000) {
        return `Rp ${(idrVal / 1_000_000_000_000).toFixed(2)} T`;
      }
      if (Math.abs(idrVal) >= 1_000_000_000) {
        return `Rp ${(idrVal / 1_000_000_000).toFixed(1)} M`;
      }
      if (Math.abs(idrVal) >= 1_000_000) {
        return `Rp ${(idrVal / 1_000_000).toFixed(1)} Jt`;
      }
      return `Rp ${idrVal.toLocaleString('id-ID')}`;
    }
    return `Rp ${idrVal.toLocaleString('id-ID')}`;
  }

  // USD
  if (compact) {
    if (Math.abs(val) >= 1_000_000_000) {
      return `$${(val / 1_000_000_000).toFixed(2)}B`;
    }
    if (Math.abs(val) >= 1_000_000) {
      return `$${(val / 1_000_000).toFixed(2)}M`;
    }
    if (Math.abs(val) >= 1_000) {
      return `$${(val / 1_000).toFixed(0)}K`;
    }
    return `$${val.toLocaleString('en-US')}`;
  }

  return `$${val.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function formatProductPrice(
  priceInIdr: number,
  currency: CurrencyMode = 'IDR',
  compact: boolean = false
): string {
  if (currency === 'IDR') {
    if (compact) {
      if (Math.abs(priceInIdr) >= 1_000_000_000) {
        return `Rp ${(priceInIdr / 1_000_000_000).toFixed(2)} M`;
      }
      if (Math.abs(priceInIdr) >= 1_000_000) {
        return `Rp ${(priceInIdr / 1_000_000).toFixed(1)} Jt`;
      }
    }
    return `Rp ${priceInIdr.toLocaleString('id-ID')}`;
  }

  // USD equivalent
  const usdPrice = priceInIdr / USD_TO_IDR_RATE;
  if (compact && usdPrice >= 1_000) {
    return `$${(usdPrice / 1_000).toFixed(1)}K`;
  }
  return `$${usdPrice.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function formatPercent(val: number, includeSign: boolean = false): string {
  const sign = includeSign && val > 0 ? '+' : '';
  return `${sign}${val.toFixed(1)}%`;
}

export function formatNumber(val: number): string {
  return val.toLocaleString('en-US');
}

export function getStageColor(stage: DealStage): { bg: string; text: string; border: string; dot: string } {
  switch (stage) {
    case 'Qualification':
      return { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300', dot: 'bg-slate-400' };
    case 'Technical Evaluation':
      return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' };
    case 'Proposal':
      return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' };
    case 'Negotiation':
      return { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', dot: 'bg-purple-500' };
    case 'Won':
      return { bg: 'bg-[#EBF8F2]', text: 'text-[#008244]', border: 'border-[#A3E3C4]', dot: 'bg-[#008244]' };
    case 'Lost':
      return { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', dot: 'bg-rose-500' };
    default:
      return { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300', dot: 'bg-slate-400' };
  }
}

export function getCustomerTypeBadge(type: CustomerType): { label: string; text: string; bg: string } {
  if (type === 'EPC') {
    return { label: 'EPC Partner', text: 'text-indigo-700', bg: 'bg-indigo-50 border border-indigo-200' };
  }
  return { label: 'End User Plant', text: 'text-[#008244]', bg: 'bg-[#EBF8F2] border border-[#A3E3C4]' };
}

export const ORDERED_STAGES: DealStage[] = [
  'Qualification',
  'Technical Evaluation',
  'Proposal',
  'Negotiation',
  'Won'
];

const DEFAULT_STAGE_CONFIG: Record<DealStage, { name: string; avgDays: number; defaultConversion: number }> = {
  'Qualification': { name: '01. Qualification & Lead', avgDays: 21, defaultConversion: 75.0 },
  'Technical Evaluation': { name: '02. Technical Evaluation & FEED', avgDays: 34, defaultConversion: 68.0 },
  'Proposal': { name: '03. Commercial Bid / Quote', avgDays: 28, defaultConversion: 60.0 },
  'Negotiation': { name: '04. Negotiation & Final BAFO', avgDays: 16, defaultConversion: 83.3 },
  'Won': { name: '05. Won / PO Booked', avgDays: 0, defaultConversion: 100.0 },
  'Lost': { name: 'Lost / Drop', avgDays: 0, defaultConversion: 0.0 }
};

export function computeFunnelFromOpportunities(
  opportunities: Opportunity[],
  baseFunnel?: FunnelStage[]
): FunnelStage[] {
  const baseMap = new Map<DealStage, FunnelStage>();
  if (baseFunnel) {
    baseFunnel.forEach(f => baseMap.set(f.stage, f));
  }

  return ORDERED_STAGES.map((stage, idx) => {
    const stageDeals = opportunities.filter(d => d.stage === stage);
    const dealsCount = stageDeals.length;
    const totalValue = stageDeals.reduce((sum, d) => sum + (d.value || 0), 0);
    const weightedValue = stageDeals.reduce((sum, d) => sum + (d.weightedValue || 0), 0);

    const baseItem = baseMap.get(stage);
    const config = DEFAULT_STAGE_CONFIG[stage] || {
      name: stage,
      avgDays: 20,
      defaultConversion: 70
    };

    let conversionRate = baseItem ? baseItem.conversionRate : config.defaultConversion;
    if (idx === ORDERED_STAGES.length - 1) {
      conversionRate = 100.0;
    } else {
      const nextStage = ORDERED_STAGES[idx + 1];
      const nextStageDeals = opportunities.filter(d => d.stage === nextStage);
      if (dealsCount > 0 && nextStageDeals.length > 0) {
        const ratio = Math.min(100, Math.round((nextStageDeals.length / dealsCount) * 100));
        conversionRate = Math.round((ratio * 0.4) + (config.defaultConversion * 0.6));
      }
    }

    return {
      stage,
      name: baseItem?.name || config.name,
      dealsCount,
      totalValue,
      conversionRate,
      avgDaysInStage: baseItem?.avgDaysInStage || config.avgDays,
      weightedValue
    };
  });
}
