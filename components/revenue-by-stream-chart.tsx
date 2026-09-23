'use client';

import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import { StreamRevenue, CurrencyMode, ProductStream } from '@/types/crm';
import { formatCurrency } from '@/lib/utils';

interface RevenueByStreamChartProps {
  streamData: StreamRevenue[];
  currency: CurrencyMode;
  selectedStreamFilter: ProductStream | 'All';
  onSelectStream: (stream: ProductStream | 'All') => void;
}

export const RevenueByStreamChart: React.FC<RevenueByStreamChartProps> = ({
  streamData,
  currency,
  selectedStreamFilter,
  onSelectStream,
}) => {
  const totalStreamRevenue = streamData.reduce((sum, item) => sum + item.revenue, 0);

  // Palette tuned to Green & Clean Corporate aesthetic
  const streamColors = ['#008244', '#10B981', '#2563EB', '#6366F1'];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
              <PieIcon className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Revenue by Product Stream
            </h3>
          </div>
          {selectedStreamFilter !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectStream('All')}
              className="text-xs text-[#008244] font-semibold hover:underline"
            >
              Reset Stream
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Equipment supply vs high-margin aftermarket and turnkey integration
        </p>
      </div>

      {/* Donut Chart with Center Metric */}
      <div className="relative my-2 h-52 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={streamData}
              dataKey="revenue"
              nameKey="stream"
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={86}
              paddingAngle={4}
              onClick={(entry: any) => onSelectStream(entry?.stream === selectedStreamFilter ? 'All' : entry?.stream)}
              cursor="pointer"
            >
              {streamData.map((entry, index) => {
                const isSelected = selectedStreamFilter === entry.stream;
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={streamColors[index % streamColors.length]}
                    stroke={isSelected ? '#008244' : '#ffffff'}
                    strokeWidth={isSelected ? 3 : 2}
                    opacity={selectedStreamFilter === 'All' || isSelected ? 1 : 0.4}
                  />
                );
              })}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as StreamRevenue;
                  return (
                    <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xl text-xs space-y-1">
                      <div className="font-bold text-slate-900">{data.stream}</div>
                      <div className="text-slate-600">
                        Revenue: <span className="font-bold text-slate-900">{formatCurrency(data.revenue, currency)}</span>
                      </div>
                      <div className="text-slate-600">
                        Share: <span className="font-bold text-[#008244]">{data.percentage}%</span>
                      </div>
                      <div className="text-slate-600">
                        Gross Margin: <span className="font-bold text-emerald-600">{data.margin}%</span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center overlay text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Total YTD</span>
          <span className="text-base font-extrabold text-slate-900 tracking-tight">
            {formatCurrency(totalStreamRevenue, currency)}
          </span>
          <span className="text-[10px] text-[#008244] font-bold mt-0.5">+16.4% YoY</span>
        </div>
      </div>

      {/* Stream List / Legend */}
      <div className="space-y-1.5 pt-2 border-t border-slate-200">
        {streamData.map((item, idx) => {
          const isSelected = selectedStreamFilter === item.stream;
          return (
            <div
              key={item.stream}
              onClick={() => onSelectStream(isSelected ? 'All' : item.stream)}
              className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${
                isSelected
                  ? 'bg-[#EBF8F2] border border-[#008244]/40 shadow-xs'
                  : 'hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: streamColors[idx % streamColors.length] }}
                />
                <span className="text-xs font-semibold text-slate-800 truncate">
                  {item.stream}
                </span>
              </div>

              <div className="flex items-center gap-3 text-xs text-right">
                <div>
                  <span className="font-bold text-slate-900">
                    {formatCurrency(item.revenue, currency)}
                  </span>
                  <span className="text-slate-400 text-[11px] ml-1.5">
                    ({item.percentage}%)
                  </span>
                </div>
                <span className="text-[10px] font-bold text-[#008244] min-w-[42px] text-right">
                  {item.margin}% GM
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
