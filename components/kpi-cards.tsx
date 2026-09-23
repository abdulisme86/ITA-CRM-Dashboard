'use client';

import React from 'react';
import { 
  DollarSign, 
  ShoppingCart, 
  Filter, 
  Target, 
  Trophy, 
  Wrench, 
  HardHat, 
  PieChart, 
  Layers, 
  Activity,
  ArrowUpRight
} from 'lucide-react';
import { KPIData, CurrencyMode } from '@/types/crm';
import { formatCurrency, formatPercent, formatNumber } from '@/lib/utils';

interface KPICardsProps {
  kpis: KPIData;
  currency: CurrencyMode;
  onSelectPrincipalsTab?: () => void;
  onSelectInstalledBaseTab?: () => void;
}

export const KPICards: React.FC<KPICardsProps> = ({ 
  kpis, 
  currency,
  onSelectPrincipalsTab,
  onSelectInstalledBaseTab 
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
            Executive KPI Scorecard
          </h2>
          <p className="text-xs text-slate-500">
            10 Key Business Health & Sales Performance Indicators
          </p>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-2">
          <span>Target Period: <strong className="text-[#008244]">FY2026</strong></span>
          <span className="text-slate-300">·</span>
          <span>Currency: <strong className="text-slate-800">{currency}</strong></span>
        </div>
      </div>

      {/* Grid of 10 Cards: 5 columns on 2xl, 3 on lg, 2 on md, 1 on sm */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-3.5">
        
        {/* 1. REVENUE */}
        <div className="bg-white border border-slate-200 hover:border-[#008244] hover:shadow-md rounded-xl p-4 transition-all group shadow-xs">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              1. Revenue (YTD)
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#EBF8F2] border border-[#A3E3C4] flex items-center justify-center text-[#008244]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(kpis.revenue.actual, currency)}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span>Target: {formatCurrency(kpis.revenue.target, currency)}</span>
              <span className="text-slate-300">·</span>
              <span className="font-bold text-[#008244]">{kpis.revenue.achievementRate}%</span>
            </div>
          </div>
          {/* Progress bar */}
          <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-[#008244] to-emerald-400 h-full rounded-full transition-all"
              style={{ width: `${Math.min(100, kpis.revenue.achievementRate)}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-[#008244] flex items-center font-bold">
              <ArrowUpRight className="w-3 h-3 mr-0.5" />
              {formatPercent(kpis.revenue.yoyGrowth, true)} YoY
            </span>
            <span className="text-slate-400">Q4 Target: {formatCurrency(kpis.revenue.q4Target, currency)}</span>
          </div>
        </div>

        {/* 2. PURCHASE ORDERS (PO) */}
        <div className="bg-white border border-slate-200 hover:border-[#008244] hover:shadow-md rounded-xl p-4 transition-all group shadow-xs">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              2. Purchase Orders (PO)
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(kpis.purchaseOrders.bookedValue, currency)}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span className="font-semibold text-slate-700">{kpis.purchaseOrders.count} Orders Booked</span>
              <span className="text-slate-300">·</span>
              <span>Avg {formatCurrency(kpis.purchaseOrders.avgDealSize, currency)}</span>
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-blue-500 to-indigo-500 h-full rounded-full"
              style={{ width: `${Math.min(100, (kpis.purchaseOrders.bookedValue / kpis.purchaseOrders.targetValue) * 100)}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-[#008244] flex items-center font-bold">
              <ArrowUpRight className="w-3 h-3 mr-0.5" />
              {formatPercent(kpis.purchaseOrders.yoyGrowth, true)} YoY
            </span>
            <span className="text-slate-400">Target: {formatCurrency(kpis.purchaseOrders.targetValue, currency)}</span>
          </div>
        </div>

        {/* 3. PIPELINE TOTAL */}
        <div className="bg-white border border-slate-200 hover:border-[#008244] hover:shadow-md rounded-xl p-4 transition-all group shadow-xs">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              3. Pipeline Value
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Filter className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(kpis.pipeline.totalValue, currency)}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span className="font-semibold text-amber-700">{kpis.pipeline.dealsCount} Opportunities</span>
              <span className="text-slate-300">·</span>
              <span>{kpis.pipeline.qualifiedCount} Qualified</span>
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-amber-400 to-[#008244] h-full rounded-full"
              style={{ width: '85%' }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-slate-600 font-medium">
              Coverage: <strong className="text-[#008244]">{kpis.pipeline.coverageRatio}x</strong> Target
            </span>
            <span className="text-[#008244] font-bold">Healthy</span>
          </div>
        </div>

        {/* 4. WEIGHTED FORECAST */}
        <div className="bg-white border border-slate-200 hover:border-[#008244] hover:shadow-md rounded-xl p-4 transition-all group shadow-xs">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              4. Weighted Forecast
            </span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(kpis.forecast.weightedValue, currency)}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span>Commit: {formatCurrency(kpis.forecast.commitValue, currency)}</span>
              <span className="text-slate-300">·</span>
              <span>Upside: {formatCurrency(kpis.forecast.bestCaseValue, currency)}</span>
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full"
              style={{ width: `${kpis.forecast.confidenceScore}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-slate-600">
              Confidence Score: <strong className="text-purple-700">{kpis.forecast.confidenceScore}%</strong>
            </span>
            <span className="text-slate-400">Prob. Model</span>
          </div>
        </div>

        {/* 5. WIN RATE */}
        <div className="bg-white border border-slate-200 hover:border-[#008244] hover:shadow-md rounded-xl p-4 transition-all group shadow-xs">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              5. Win Rate
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#EBF8F2] border border-[#A3E3C4] flex items-center justify-center text-[#008244]">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-baseline gap-1.5">
              <span>{kpis.winRate.rate}%</span>
              <span className="text-xs font-normal text-slate-500">conversion</span>
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span>{kpis.winRate.dealsWon} Won / {kpis.winRate.dealsClosed} Closed</span>
              <span className="text-slate-300">·</span>
              <span>{kpis.winRate.avgCycleDays}d Cycle</span>
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-[#008244] to-teal-500 h-full rounded-full"
              style={{ width: `${kpis.winRate.rate}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-[#008244] flex items-center font-bold">
              <ArrowUpRight className="w-3 h-3 mr-0.5" />
              {formatPercent(kpis.winRate.yoyGrowth, true)} YoY
            </span>
            <span className="text-slate-400">Benchmark: 38%</span>
          </div>
        </div>

        {/* 6. AFTERMARKET */}
        <div className="bg-white border border-slate-200 hover:border-[#008244] hover:shadow-md rounded-xl p-4 transition-all group shadow-xs">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              6. Aftermarket Share
            </span>
            <div className="w-8 h-8 rounded-lg bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {kpis.aftermarket.shareOfTotal}%
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span className="text-slate-700 font-semibold">{formatCurrency(kpis.aftermarket.revenue, currency)}</span>
              <span className="text-slate-300">·</span>
              <span className="text-[#008244] font-bold">{kpis.aftermarket.marginRate}% GM</span>
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-cyan-500 to-emerald-500 h-full rounded-full"
              style={{ width: `${kpis.aftermarket.shareOfTotal * 2}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-[#008244] flex items-center font-bold">
              <ArrowUpRight className="w-3 h-3 mr-0.5" />
              {formatPercent(kpis.aftermarket.growthYoy, true)} Spares
            </span>
            <span className="text-slate-400">Target: {kpis.aftermarket.targetShare}%</span>
          </div>
        </div>

        {/* 7. EPC SALES */}
        <div className="bg-white border border-slate-200 hover:border-[#008244] hover:shadow-md rounded-xl p-4 transition-all group shadow-xs">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              7. EPC Revenue
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700">
              <HardHat className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatCurrency(kpis.epc.revenue, currency)}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span>{kpis.epc.shareOfTotal}% Total Sales</span>
              <span className="text-slate-300">·</span>
              <span className="text-indigo-700 font-semibold">{kpis.epc.activeContracts} Packages</span>
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-blue-500 h-full rounded-full"
              style={{ width: `${kpis.epc.shareOfTotal}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-[#008244] flex items-center font-bold">
              <ArrowUpRight className="w-3 h-3 mr-0.5" />
              {formatPercent(kpis.epc.growthYoy, true)} YoY
            </span>
            <span className="text-slate-400">{kpis.epc.majorProjectsCount} Mega Projects</span>
          </div>
        </div>

        {/* 8. PRODUCT MIX */}
        <div className="bg-white border border-slate-200 hover:border-[#008244] hover:shadow-md rounded-xl p-4 transition-all group shadow-xs">
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              8. Product Mix
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#008244]">
              <PieChart className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg font-extrabold text-slate-900 tracking-tight truncate">
              {kpis.productMix.topStream}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span className="font-bold text-[#008244]">{kpis.productMix.topStreamShare}% Share</span>
              <span className="text-slate-300">·</span>
              <span>4 Product Lines</span>
            </div>
          </div>
          {/* Multi-segment bar */}
          <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden flex">
            {kpis.productMix.streams.map((s, idx) => (
              <div 
                key={s.name}
                className={`h-full ${
                  idx === 0 ? 'bg-[#008244]' : idx === 1 ? 'bg-blue-500' : idx === 2 ? 'bg-teal-500' : 'bg-purple-500'
                }`}
                style={{ width: `${s.share}%` }}
                title={`${s.name}: ${s.share}%`}
              />
            ))}
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-slate-600 font-medium">Valves 28% · Spares 21%</span>
            <span className="text-slate-400">Diversified</span>
          </div>
        </div>

        {/* 9. PRINCIPAL CONCENTRATION */}
        <div 
          onClick={onSelectPrincipalsTab}
          className={`bg-white border border-slate-200 hover:border-[#008244] hover:shadow-md rounded-xl p-4 transition-all group shadow-xs ${
            onSelectPrincipalsTab ? 'cursor-pointer' : ''
          }`}
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider group-hover:text-[#008244] transition-colors flex items-center gap-1">
              <span>9. Principal Concentration</span>
              <span className="text-[10px] text-[#008244] bg-[#EBF8F2] px-1.5 py-0.2 rounded font-bold">24 OEMs →</span>
            </span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-[#EBF8F2] border border-slate-200 group-hover:border-[#A3E3C4] flex items-center justify-center text-slate-700 group-hover:text-[#008244] transition-colors">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg font-extrabold text-slate-900 tracking-tight truncate group-hover:text-[#008244] transition-colors">
              {kpis.principalConcentration.topPrincipal}
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span className="font-bold text-slate-800">{kpis.principalConcentration.topPrincipalShare}%</span>
              <span className="text-slate-300">·</span>
              <span className="text-[#008244] font-bold">Safe ({'<'}40% Cap)</span>
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-[#008244] to-emerald-400 h-full rounded-full"
              style={{ width: `${kpis.principalConcentration.topPrincipalShare}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">Risk Profile:</span>
            <span className="text-[#008244] font-bold">{kpis.principalConcentration.status}</span>
          </div>
        </div>

        {/* 10. INSTALLED BASE */}
        <div 
          onClick={onSelectInstalledBaseTab}
          className={`bg-white border border-slate-200 hover:border-[#008244] hover:shadow-md rounded-xl p-4 transition-all group shadow-xs ${
            onSelectInstalledBaseTab ? 'cursor-pointer' : ''
          }`}
        >
          <div className="flex items-start justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider group-hover:text-[#008244] transition-colors flex items-center gap-1">
              <span>10. Installed Base</span>
              <span className="text-[10px] text-[#008244] bg-[#EBF8F2] px-1.5 py-0.2 rounded font-bold">Fleet →</span>
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#EBF8F2] border border-[#A3E3C4] flex items-center justify-center text-[#008244]">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {formatNumber(kpis.installedBase.totalUnits)} <span className="text-xs font-normal text-slate-500">Units</span>
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
              <span>{kpis.installedBase.activeSites} Client Sites</span>
              <span className="text-slate-300">·</span>
              <span className="text-[#008244] font-bold">{kpis.installedBase.serviceContractCoverage}% LTSA</span>
            </div>
          </div>
          <div className="mt-3 w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-[#008244] to-teal-400 h-full rounded-full"
              style={{ width: `${kpis.installedBase.serviceContractCoverage}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px]">
            <span className="text-slate-600 font-medium">{formatNumber(kpis.installedBase.serviceableUnits)} Under Service</span>
            <span className="text-[#008244] font-bold">Recurring MRO</span>
          </div>
        </div>

      </div>
    </div>
  );
};
