'use client';

import React from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { Factory } from 'lucide-react';
import { SectorRevenue, CurrencyMode, Sector } from '@/types/crm';
import { formatCurrency } from '@/lib/utils';

interface RevenueBySectorChartProps {
  sectorData: SectorRevenue[];
  currency: CurrencyMode;
  selectedSectorFilter: Sector | 'All';
  onSelectSector: (sector: Sector | 'All') => void;
}

export const RevenueBySectorChart: React.FC<RevenueBySectorChartProps> = ({
  sectorData,
  currency,
  selectedSectorFilter,
  onSelectSector,
}) => {
  const chartData = sectorData.map((s) => ({
    ...s,
    // EPC & End user portion
    epcRevenue: (s.revenue * s.epcShare) / 100,
    endUserRevenue: (s.revenue * s.endUserShare) / 100,
  }));

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs flex flex-col justify-between">
      {/* Header */}
      <div className="pb-3 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
              <Factory className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Revenue by Industry Sector
            </h3>
          </div>
          {selectedSectorFilter !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectSector('All')}
              className="text-xs text-[#008244] font-semibold hover:underline"
            >
              Reset Sector
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Heavy industrial market segments & EPC contractor vs Plant Operator split
        </p>
      </div>

      {/* Bar Chart */}
      <div className="my-2 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 35, bottom: 5 }}
            onClick={(entry: any) => {
              if (entry && entry.activePayload && entry.activePayload.length) {
                const s = entry.activePayload[0].payload as SectorRevenue;
                onSelectSector(s.sector === selectedSectorFilter ? 'All' : s.sector);
              }
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
            <XAxis 
              type="number" 
              stroke="#64748B" 
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: '#CBD5E1' }}
              tickFormatter={(v) => formatCurrency(v, currency, true)}
            />
            <YAxis 
              type="category" 
              dataKey="sector" 
              stroke="#475569" 
              fontSize={11}
              tickLine={false}
              axisLine={{ stroke: '#CBD5E1' }}
              width={100}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as typeof chartData[0];
                  return (
                    <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xl text-xs space-y-1.5 min-w-[220px]">
                      <div className="font-bold text-slate-900 border-b border-slate-100 pb-1 flex justify-between">
                        <span>{data.sector}</span>
                        <span className="text-[#008244] font-extrabold">{data.percentage}%</span>
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>Total Revenue:</span>
                        <span className="font-bold text-slate-900">{formatCurrency(data.revenue, currency)}</span>
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>EPC Contractor ({data.epcShare}%):</span>
                        <span className="font-bold text-indigo-700">{formatCurrency(data.epcRevenue, currency)}</span>
                      </div>
                      <div className="text-slate-600 flex justify-between">
                        <span>End User MRO ({data.endUserShare}%):</span>
                        <span className="font-bold text-[#008244]">{formatCurrency(data.endUserRevenue, currency)}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                        {data.activeOpportunities} Active Qualified Opportunities
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend 
              wrapperStyle={{ paddingTop: '8px', fontSize: '11px' }}
              formatter={(val) => <span className="text-slate-700 font-medium">{val}</span>}
            />
            <Bar 
              dataKey="endUserRevenue" 
              name="End User / Plant MRO" 
              stackId="a" 
              fill="#008244" 
              radius={[0, 0, 0, 0]}
              maxBarSize={20}
            />
            <Bar 
              dataKey="epcRevenue" 
              name="EPC Expansion Capex" 
              stackId="a" 
              fill="#6366F1" 
              radius={[0, 4, 4, 0]}
              maxBarSize={20}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Sector Quick Row Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-[11px]">
        {sectorData.slice(0, 3).map((item) => (
          <button
            key={item.sector}
            type="button"
            onClick={() => onSelectSector(item.sector === selectedSectorFilter ? 'All' : item.sector)}
            className={`p-2 rounded-lg text-left transition-colors border ${
              selectedSectorFilter === item.sector
                ? 'bg-[#EBF8F2] border-[#008244] shadow-xs'
                : 'bg-slate-50 border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="font-bold text-slate-900 truncate">{item.sector}</div>
            <div className="text-slate-500 text-[10px] mt-0.5 flex justify-between">
              <span className="font-medium">{formatCurrency(item.revenue, currency)}</span>
              <span className="text-[#008244] font-bold">{item.percentage}%</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
