'use client';

import React, { useMemo } from 'react';
import { 
  GitFork, 
  ArrowRight, 
  Clock, 
  TrendingUp, 
  Layers, 
  Building, 
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowUpRight
} from 'lucide-react';
import { FunnelStage, CurrencyMode, DealStage, Opportunity } from '@/types/crm';
import { formatCurrency, computeFunnelFromOpportunities, getCustomerTypeBadge, getStageColor } from '@/lib/utils';

interface PipelineFunnelProps {
  funnel: FunnelStage[];
  opportunities?: Opportunity[];
  currency: CurrencyMode;
  selectedStageFilter: DealStage | 'All';
  onSelectStage: (stage: DealStage | 'All') => void;
  onSelectDeal?: (deal: Opportunity) => void;
}

export const PipelineFunnel: React.FC<PipelineFunnelProps> = ({
  funnel,
  opportunities = [],
  currency,
  selectedStageFilter,
  onSelectStage,
  onSelectDeal,
}) => {
  // Dynamically compute funnel from live opportunities if provided
  const dynamicFunnel = useMemo(() => {
    if (opportunities && opportunities.length > 0) {
      return computeFunnelFromOpportunities(opportunities, funnel);
    }
    return funnel;
  }, [opportunities, funnel]);

  const totalPipelineValue = useMemo(() => {
    return dynamicFunnel.reduce((sum, item) => sum + item.totalValue, 0);
  }, [dynamicFunnel]);

  const totalDeals = useMemo(() => {
    return dynamicFunnel.reduce((sum, item) => sum + item.dealsCount, 0);
  }, [dynamicFunnel]);

  const totalWeightedValue = useMemo(() => {
    return dynamicFunnel.reduce((sum, item) => sum + (item.weightedValue || 0), 0);
  }, [dynamicFunnel]);

  // Connected opportunities in the selected stage
  const selectedStageDeals = useMemo(() => {
    if (selectedStageFilter === 'All') return [];
    return opportunities.filter(d => d.stage === selectedStageFilter);
  }, [opportunities, selectedStageFilter]);

  // Width proportions for stylized funnel step down
  const stageWidths = ['w-full', 'w-[92%]', 'w-[82%]', 'w-[70%]', 'w-[58%]'];

  const scrollToLedger = () => {
    const tableEl = document.getElementById('consolidated-table-section');
    if (tableEl) {
      tableEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-slate-200 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
              <GitFork className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Pipeline Funnel & Conversion Flow
            </h3>
            <span className="text-[10px] bg-[#EBF8F2] text-[#008244] font-bold px-2 py-0.5 rounded-full border border-[#A3E3C4]">
              LIVE CONNECTED
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Stage-by-stage engineering sales progression dynamically connected to {opportunities.length} opportunities
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {selectedStageFilter !== 'All' ? (
            <button
              type="button"
              onClick={() => onSelectStage('All')}
              className="text-xs text-[#008244] font-bold hover:underline px-2.5 py-1 bg-[#EBF8F2] rounded-md border border-[#A3E3C4] transition-colors"
            >
              Reset Stage Filter
            </button>
          ) : null}
          <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-md border border-slate-200 flex items-center gap-2 font-mono">
            <span>Total: <strong className="text-slate-900">{formatCurrency(totalPipelineValue, currency)}</strong></span>
            <span className="text-slate-300">|</span>
            <span className="text-purple-700 font-bold">W: {formatCurrency(totalWeightedValue, currency, true)}</span>
            <span className="text-slate-300">|</span>
            <span className="font-semibold text-slate-700">{totalDeals} Deals</span>
          </div>
        </div>
      </div>

      {/* Funnel Steps */}
      <div className="space-y-2.5">
        {dynamicFunnel.map((item, idx) => {
          const isSelected = selectedStageFilter === item.stage;
          const percentageOfTotal = totalPipelineValue > 0 
            ? Math.round((item.totalValue / totalPipelineValue) * 100) 
            : 0;

          return (
            <div 
              key={item.stage} 
              onClick={() => onSelectStage(isSelected ? 'All' : item.stage)}
              className="cursor-pointer group flex flex-col items-center"
            >
              <div 
                className={`transition-all duration-200 rounded-xl p-3.5 border ${
                  isSelected 
                    ? 'ring-2 ring-[#008244] bg-[#EBF8F2] border-[#008244] shadow-sm' 
                    : 'bg-slate-50 hover:bg-[#F0FDF4] border-slate-200 hover:border-[#008244] hover:shadow-xs'
                } ${stageWidths[idx]}`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  {/* Left: Stage Title & Deals */}
                  <div className="flex items-center gap-3">
                    <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs font-black shadow-xs ${
                      isSelected ? 'bg-[#008244] text-white' : 'bg-slate-800 text-white group-hover:bg-[#008244]'
                    }`}>
                      0{idx + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 group-hover:text-[#008244] transition-colors">
                          {item.name}
                        </span>
                        {isSelected && (
                          <span className="text-[10px] bg-[#008244] text-white font-bold px-1.5 py-0.5 rounded animate-pulse">
                            SELECTED & FILTERED
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                        <span className="font-bold text-slate-800">
                          {item.dealsCount} active opportunities
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="flex items-center gap-1 text-slate-500">
                          <Clock className="w-3 h-3 text-slate-400" />
                          Avg {item.avgDaysInStage}d dwell
                        </span>
                        {item.weightedValue !== undefined && item.weightedValue > 0 && (
                          <>
                            <span className="text-slate-300">·</span>
                            <span className="text-purple-700 font-semibold font-mono text-[11px]">
                              W: {formatCurrency(item.weightedValue, currency, true)}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Stage Value & Conversion */}
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-base font-black text-slate-900 tracking-tight font-mono">
                        {formatCurrency(item.totalValue, currency)}
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        {percentageOfTotal}% of total pipeline
                      </div>
                    </div>

                    <div className="hidden md:flex flex-col items-end min-w-[95px] pl-3 border-l border-slate-200">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-black text-[#008244]">
                          {item.conversionRate}%
                        </span>
                        <ArrowRight className="w-3 h-3 text-slate-400" />
                      </div>
                      <span className="text-[10px] text-slate-400">Progression Rate</span>
                    </div>
                  </div>
                </div>

                {/* Micro progress indicator */}
                <div className="mt-2.5 w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#008244] h-full rounded-full transition-all duration-300"
                    style={{ width: `${item.conversionRate}%` }}
                  />
                </div>
              </div>

              {/* Connecting arrow separator (except last) */}
              {idx < dynamicFunnel.length - 1 && (
                <div className="h-2 flex items-center justify-center my-0.5">
                  <span className="w-px h-2 bg-slate-300" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* CONNECTED OPPORTUNITIES EXPANDED DRILLDOWN PANEL */}
      {selectedStageFilter !== 'All' && (
        <div className="mt-4 pt-3 border-t border-slate-200 bg-slate-50/80 rounded-xl p-4 border space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#008244]" />
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                Connected Deals in stage: <span className="text-[#008244]">{selectedStageFilter}</span> ({selectedStageDeals.length})
              </h4>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={scrollToLedger}
                className="text-xs text-[#008244] hover:text-[#006633] font-bold flex items-center gap-1 hover:underline"
              >
                <span>View All In Project Ledger</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {selectedStageDeals.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400 italic">
              No opportunities currently in this stage.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
              {selectedStageDeals.map((deal) => {
                const typeBadge = getCustomerTypeBadge(deal.customerType);

                return (
                  <div
                    key={deal.id}
                    onClick={() => onSelectDeal && onSelectDeal(deal)}
                    className="bg-white border border-slate-200 hover:border-[#008244] hover:shadow-xs rounded-lg p-3 transition-all cursor-pointer flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-mono font-bold text-slate-500">
                          {deal.code}
                        </span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${typeBadge.bg} ${typeBadge.text}`}>
                          {deal.customerType}
                        </span>
                      </div>

                      <h5 className="text-xs font-bold text-slate-900 group-hover:text-[#008244] line-clamp-1 transition-colors">
                        {deal.title}
                      </h5>

                      <div className="text-[11px] text-slate-600 font-semibold truncate flex items-center gap-1 mt-0.5">
                        <Building className="w-3 h-3 text-slate-400 shrink-0" />
                        <span className="truncate">{deal.customerName}</span>
                      </div>

                      <div className="flex items-center gap-1.5 mt-1.5">
                        <span className="text-[9px] bg-[#EBF8F2] text-[#008244] font-bold px-1.5 py-0.5 rounded border border-[#A3E3C4]">
                          {deal.principal}
                        </span>
                        <span className="text-[9px] text-slate-500">
                          Owner: <strong>{deal.owner}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-black text-slate-900 font-mono">
                          {formatCurrency(deal.value, currency)}
                        </div>
                        <div className="text-[10px] text-purple-700 font-mono font-semibold">
                          W: {formatCurrency(deal.weightedValue, currency, true)} ({deal.probability}%)
                        </div>
                      </div>

                      <button
                        type="button"
                        className="text-[10px] font-bold text-[#008244] group-hover:underline flex items-center gap-0.5"
                      >
                        Inspect <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tip footer */}
      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#008244]" />
          <span>
            {selectedStageFilter === 'All' 
              ? 'Click any stage above to filter the consolidated table and inspect connected opportunities.'
              : `Currently filtered to "${selectedStageFilter}". Click again or click "Reset Stage Filter" to view all.`}
          </span>
        </div>
      </div>
    </div>
  );
};
