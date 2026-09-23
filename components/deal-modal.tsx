'use client';

import React from 'react';
import { 
  X, 
  CheckCircle2
} from 'lucide-react';
import { Opportunity, CurrencyMode, DealStage } from '@/types/crm';
import { formatCurrency, getStageColor, getCustomerTypeBadge } from '@/lib/utils';

interface DealModalProps {
  deal: Opportunity | null;
  currency: CurrencyMode;
  onClose: () => void;
  onUpdateStage?: (dealId: string, newStage: DealStage) => void;
}

export const DealModal: React.FC<DealModalProps> = ({
  deal,
  currency,
  onClose,
  onUpdateStage,
}) => {
  if (!deal) return null;

  const stageStyle = getStageColor(deal.stage);
  const custBadge = getCustomerTypeBadge(deal.customerType);

  const stagesList: DealStage[] = [
    'Qualification',
    'Technical Evaluation',
    'Proposal',
    'Negotiation',
    'Won',
    'Lost'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white border border-slate-200 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50/80 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-[#008244] bg-[#EBF8F2] px-2 py-0.5 rounded border border-[#A3E3C4] font-bold">
                {deal.code}
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${custBadge.bg} ${custBadge.text}`}>
                {deal.customerType}
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-semibold border ${stageStyle.bg} ${stageStyle.text} ${stageStyle.border}`}>
                {deal.stage} ({deal.probability}%)
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 mt-1.5 leading-snug">
              {deal.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-700">
          {/* Financial summary highlight cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <span className="text-[10px] uppercase font-bold text-slate-500">Total Contract Value</span>
              <p className="text-xl font-extrabold text-slate-900 mt-1">{formatCurrency(deal.value, currency)}</p>
              <span className="text-[10px] text-slate-400">Gross contract volume</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <span className="text-[10px] uppercase font-bold text-slate-500">Weighted Forecast</span>
              <p className="text-xl font-extrabold text-purple-700 mt-1">{formatCurrency(deal.weightedValue, currency)}</p>
              <span className="text-[10px] text-slate-400">{deal.probability}% win probability</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
              <span className="text-[10px] uppercase font-bold text-slate-500">Risk Assessment</span>
              <p className={`text-base font-bold mt-1 ${
                deal.riskLevel === 'Low' ? 'text-[#008244]' : deal.riskLevel === 'Medium' ? 'text-amber-600' : 'text-rose-600'
              }`}>
                {deal.riskLevel} Risk Profile
              </p>
              <span className="text-[10px] text-slate-400">Procurement & delivery</span>
            </div>
          </div>

          {/* Core Info Grid */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Customer Account</span>
              <p className="text-sm font-bold text-slate-900 mt-0.5">{deal.customerName}</p>
              <span className="text-[11px] text-slate-500 font-medium">{deal.sector} Sector</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Principal OEM Brand</span>
              <p className="text-sm font-bold text-[#008244] mt-0.5">{deal.principal}</p>
              <span className="text-[11px] text-slate-500 font-medium">{deal.stream}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Lead Account Manager</span>
              <p className="font-bold text-slate-900 mt-0.5">{deal.owner}</p>
              <span className="text-[11px] text-slate-500">Lead Source: {deal.leadSource}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Expected Target Close</span>
              <p className="font-bold text-slate-900 mt-0.5">{deal.expectedCloseDate}</p>
              <span className="text-[11px] text-slate-500">Fiscal Period: Q3-Q4 2026</span>
            </div>
          </div>

          {/* Description & Technical Scope */}
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800 block mb-1">
              Engineering Scope & Opportunity Summary
            </span>
            <p className="text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              {deal.description}
            </p>
          </div>

          {/* Next Immediate Action */}
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-800 block mb-1">
              Next Critical Milestone / Action
            </span>
            <div className="flex items-center gap-2.5 bg-[#EBF8F2] border border-[#A3E3C4] p-3.5 rounded-xl">
              <CheckCircle2 className="w-4 h-4 text-[#008244] flex-shrink-0" />
              <p className="text-emerald-950 font-semibold">{deal.nextStep}</p>
            </div>
          </div>

          {/* Interactive Stage Transition (if handler provided) */}
          {onUpdateStage && (
            <div className="pt-2 border-t border-slate-200">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block mb-2">
                Update Opportunity Stage
              </span>
              <div className="flex flex-wrap gap-1.5">
                {stagesList.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onUpdateStage(deal.id, s)}
                    className={`px-3 py-1.5 text-xs rounded-lg font-semibold transition-colors border ${
                      deal.stage === s
                        ? 'bg-[#008244] text-white border-[#008244] shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            PT Inovasi Teknik Asia · Commercial Pipeline Management
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#008244] hover:bg-[#006836] text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
