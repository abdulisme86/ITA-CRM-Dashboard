'use client';

import React from 'react';
import { 
  Building2, 
  Briefcase, 
  ArrowUpRight, 
  ExternalLink, 
  Calendar
} from 'lucide-react';
import { Customer, Opportunity, CurrencyMode } from '@/types/crm';
import { formatCurrency, formatPercent, getStageColor, getCustomerTypeBadge } from '@/lib/utils';

interface TopCustomersOpportunitiesProps {
  customers: Customer[];
  opportunities: Opportunity[];
  currency: CurrencyMode;
  onSelectDeal: (opp: Opportunity) => void;
  onFilterCustomer: (customerName: string) => void;
}

export const TopCustomersOpportunities: React.FC<TopCustomersOpportunitiesProps> = ({
  customers,
  opportunities,
  currency,
  onSelectDeal,
  onFilterCustomer
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* TOP 5 CUSTOMERS */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
                <Building2 className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Top 5 Strategic Accounts
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              End User Plants & Major EPCs
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 mb-3">
            Highest revenue contributors across oil, petrochemical, and mining sectors
          </p>

          <div className="space-y-2.5">
            {customers.slice(0, 5).map((cust, idx) => {
              const badge = getCustomerTypeBadge(cust.type);

              return (
                <div
                  key={cust.id}
                  onClick={() => onFilterCustomer(cust.name)}
                  className="p-3 bg-slate-50 hover:bg-[#F0FDF4] border border-slate-200 hover:border-[#008244] rounded-xl transition-all cursor-pointer group shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="w-5 h-5 rounded-md bg-[#EBF8F2] text-[#008244] text-xs font-extrabold flex items-center justify-center mt-0.5 border border-[#A3E3C4]">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-xs text-slate-900 group-hover:text-[#008244] transition-colors truncate">
                            {cust.name}
                          </span>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${badge.bg} ${badge.text}`}>
                            {cust.type}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                          <span className="font-medium text-slate-700">{cust.sector}</span>
                          <span className="text-slate-300">·</span>
                          <span className="truncate">{cust.location}</span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-600 font-medium">{cust.activeProjectsCount} Active Projects</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-xs font-extrabold text-slate-900">
                        {formatCurrency(cust.totalSpendYTD, currency)}
                      </div>
                      <div className="text-[10px] text-[#008244] font-bold flex items-center justify-end mt-0.5">
                        <ArrowUpRight className="w-3 h-3" />
                        {formatPercent(cust.growthYoY, true)} YoY
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
                    <span>Key Contact: <strong className="text-slate-700">{cust.keyContact}</strong> ({cust.contactRole})</span>
                    <span>Principal: <strong className="text-[#008244]">{cust.keyPrincipal}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Total Top 5 Spend: <strong className="text-slate-900">{formatCurrency(customers.slice(0, 5).reduce((s, c) => s + c.totalSpendYTD, 0), currency)}</strong></span>
          <span className="text-[11px] text-slate-400">Click account to filter deals</span>
        </div>
      </div>

      {/* TOP 5 OPPORTUNITIES */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
                <Briefcase className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Top 5 High-Impact Opportunities
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              Weighted Close Probability
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 mb-3">
            Priority pursuits driving Q3-Q4 pipeline fulfillment and booking targets
          </p>

          <div className="space-y-2.5">
            {opportunities.slice(0, 5).map((opp, idx) => {
              const stageColors = getStageColor(opp.stage);

              return (
                <div
                  key={opp.id}
                  onClick={() => onSelectDeal(opp)}
                  className="p-3 bg-slate-50 hover:bg-[#F0FDF4] border border-slate-200 hover:border-[#008244] rounded-xl transition-all cursor-pointer group shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="w-5 h-5 rounded-md bg-[#EBF8F2] text-[#008244] text-xs font-extrabold flex items-center justify-center mt-0.5 border border-[#A3E3C4]">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-xs text-slate-900 group-hover:text-[#008244] transition-colors truncate">
                          {opp.title}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                          <span className="text-slate-800 font-medium">{opp.customerName}</span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-600">{opp.stream}</span>
                          <span className="text-slate-300">·</span>
                          <span className="text-slate-500">{opp.principal}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className="text-xs font-extrabold text-slate-900">
                        {formatCurrency(opp.value, currency)}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        Weighted: <strong className="text-purple-700 font-bold">{formatCurrency(opp.weightedValue, currency)}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between text-[10px]">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded font-semibold text-[10px] border ${stageColors.bg} ${stageColors.text} ${stageColors.border}`}>
                        {opp.stage} ({opp.probability}%)
                      </span>
                      <span className="text-slate-500 flex items-center gap-1 font-medium">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        Close: {opp.expectedCloseDate}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-slate-500 group-hover:text-slate-800">
                      <span>Owner: <strong className="text-slate-800">{opp.owner}</strong></span>
                      <ExternalLink className="w-3 h-3 text-[#008244] ml-1" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-3 pt-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Top 5 Total Pipeline: <strong className="text-slate-900">{formatCurrency(opportunities.slice(0, 5).reduce((s, o) => s + o.value, 0), currency)}</strong></span>
          <span className="text-[11px] text-slate-400">Click opportunity for technical specs</span>
        </div>
      </div>
    </div>
  );
};
