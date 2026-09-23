'use client';

import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { TrendingUp } from 'lucide-react';
import { MonthlyRevenue, CurrencyMode } from '@/types/crm';
import { formatCurrency } from '@/lib/utils';

interface RevenueTargetChartProps {
  monthlyData: MonthlyRevenue[];
  currency: CurrencyMode;
}

function processMonthlyRevenue(monthlyData: MonthlyRevenue[], viewMode: 'monthly' | 'cumulative') {
  let runningActual = 0;
  let runningTarget = 0;
  return monthlyData.map((item) => {
    if (item.actual > 0) {
      runningActual += item.actual;
    }
    runningTarget += item.target;

    return {
      ...item,
      cumActual: item.actual > 0 ? runningActual : null,
      cumTarget: runningTarget,
      displayActual: viewMode === 'monthly' ? (item.actual > 0 ? item.actual : null) : (item.actual > 0 ? runningActual : null),
      displayTarget: viewMode === 'monthly' ? item.target : runningTarget,
    };
  });
}

export const RevenueTargetChart: React.FC<RevenueTargetChartProps> = ({
  monthlyData,
  currency
}) => {
  const [viewMode, setViewMode] = useState<'monthly' | 'cumulative'>('monthly');

  const processedData = React.useMemo(() => {
    return processMonthlyRevenue(monthlyData, viewMode);
  }, [monthlyData, viewMode]);

  // Calculate total YTD
  const totalActual = monthlyData.reduce((sum, d) => sum + d.actual, 0);
  const totalTargetYTD = monthlyData.filter(d => d.actual > 0).reduce((sum, d) => sum + d.target, 0);
  const totalVariance = totalActual - totalTargetYTD;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Revenue vs Target Performance
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Monthly commercial execution vs corporate operating plan
          </p>
        </div>

        {/* View toggle & YTD pill */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2 text-xs bg-slate-50 px-3 py-1 rounded-md border border-slate-200">
            <span className="text-slate-500 font-medium">YTD Variance:</span>
            <span className={`font-bold ${totalVariance >= 0 ? 'text-[#008244]' : 'text-rose-600'}`}>
              {totalVariance >= 0 ? '+' : ''}{formatCurrency(totalVariance, currency)}
            </span>
          </div>

          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setViewMode('monthly')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                viewMode === 'monthly'
                  ? 'bg-[#008244] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cumulative')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                viewMode === 'cumulative'
                  ? 'bg-[#008244] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cumulative YTD
            </button>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="mt-4 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={processedData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" opacity={0.8} />
            <XAxis 
              dataKey="shortMonth" 
              stroke="#64748B" 
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#CBD5E1' }}
            />
            <YAxis 
              stroke="#64748B" 
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#CBD5E1' }}
              tickFormatter={(v) => formatCurrency(v, currency, true)}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as typeof processedData[0];
                  return (
                    <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xl text-xs space-y-1.5 min-w-[210px]">
                      <div className="font-bold text-slate-900 border-b border-slate-100 pb-1 flex justify-between items-center">
                        <span>{data.month} 2026</span>
                        <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{viewMode}</span>
                      </div>
                      <div className="flex justify-between items-center text-slate-700">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 bg-[#008244] rounded-xs" />
                          Actual Revenue:
                        </span>
                        <span className="font-extrabold text-[#008244]">
                          {data.displayActual ? formatCurrency(data.displayActual, currency) : 'Pending (Q4)'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-slate-700">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-0.5 bg-blue-600" />
                          Target Plan:
                        </span>
                        <span className="font-semibold text-slate-800">
                          {formatCurrency(data.displayTarget, currency)}
                        </span>
                      </div>
                      {viewMode === 'monthly' && data.actual > 0 && (
                        <div className="pt-1 border-t border-slate-100 flex justify-between items-center text-[11px]">
                          <span className="text-slate-500">EPC vs End User:</span>
                          <span className="text-slate-700 font-mono font-medium">
                            {formatCurrency(data.epcRevenue, currency)} / {formatCurrency(data.endUserRevenue, currency)}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend 
              wrapperStyle={{ paddingTop: '10px', fontSize: '11px' }}
              formatter={(value) => <span className="text-slate-700 font-medium">{value}</span>}
            />
            <Bar 
              dataKey="displayActual" 
              name="Actual Revenue" 
              fill="#008244" 
              radius={[4, 4, 0, 0]} 
              maxBarSize={36}
            />
            <Line 
              type="monotone" 
              dataKey="displayTarget" 
              name="Target Plan" 
              stroke="#2563EB" 
              strokeWidth={2.5} 
              dot={{ r: 3, fill: '#2563EB', strokeWidth: 1 }}
              strokeDasharray={viewMode === 'cumulative' ? '0' : '4 4'}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Highlights Footer */}
      <div className="mt-3 pt-3 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
          <span className="text-[10px] text-slate-500 font-bold uppercase">Q1 Actual</span>
          <p className="font-bold text-slate-900 mt-0.5">{formatCurrency(5600000, currency)}</p>
        </div>
        <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
          <span className="text-[10px] text-slate-500 font-bold uppercase">Q2 Actual</span>
          <p className="font-bold text-slate-900 mt-0.5">{formatCurrency(6420000, currency)}</p>
        </div>
        <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
          <span className="text-[10px] text-slate-500 font-bold uppercase">Q3 Actual</span>
          <p className="font-bold text-slate-900 mt-0.5">{formatCurrency(6400000, currency)}</p>
        </div>
        <div className="p-2 bg-[#EBF8F2] rounded-lg border border-[#A3E3C4]">
          <span className="text-[10px] text-[#008244] font-bold uppercase">Q4 Pipeline Required</span>
          <p className="font-extrabold text-[#008244] mt-0.5">{formatCurrency(5580000, currency)}</p>
        </div>
      </div>
    </div>
  );
};
