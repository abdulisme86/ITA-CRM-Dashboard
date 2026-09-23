'use client';

import React from 'react';
import { 
  Cpu, 
  MapPin, 
  ShieldCheck, 
  Wrench, 
  CheckCircle2
} from 'lucide-react';
import { KPIData, Customer, CurrencyMode } from '@/types/crm';
import { formatNumber, formatCurrency } from '@/lib/utils';

interface InstalledBaseViewProps {
  kpis: KPIData;
  customers: Customer[];
  currency: CurrencyMode;
}

export const InstalledBaseView: React.FC<InstalledBaseViewProps> = ({
  kpis,
  customers,
  currency
}) => {
  const sites = [
    { name: 'Duri & Minas Field (PHR)', location: 'Riau', units: 420, criticalUnits: 85, ltsaStatus: 'Active (2027)', principal: 'Flowserve & Emerson' },
    { name: 'Cilegon Petrochem Complex (CAP)', location: 'Banten', units: 310, criticalUnits: 64, ltsaStatus: 'Active (2028)', principal: 'Flowserve Valves' },
    { name: 'Sorowako Nickel Smelter (Vale)', location: 'South Sulawesi', units: 245, criticalUnits: 52, ltsaStatus: 'Renewing Q4', principal: 'Baker Hughes & Sundyne' },
    { name: 'Manyar Smelter & Grasberg (PTFI)', location: 'Gresik & Papua', units: 210, criticalUnits: 48, ltsaStatus: 'Active (2026)', principal: 'Flowserve Slurry Pumps' },
    { name: 'RU V Balikpapan Refinery (KPI)', location: 'East Kalimantan', units: 195, criticalUnits: 41, ltsaStatus: 'Active (2029)', principal: 'Emerson & Elliott' },
    { name: 'Tangguh LNG Train 1-3 (BP/Chiyoda)', location: 'Papua Barat', units: 160, criticalUnits: 38, ltsaStatus: 'Active (2027)', principal: 'Flowserve Cryogenic' },
    { name: 'Bontang Ammonia & Urea (PKT)', location: 'East Kalimantan', units: 155, criticalUnits: 32, ltsaStatus: 'Active (2026)', principal: 'Flowserve & KSB' },
    { name: 'South Natuna Sea Block B (Medco)', location: 'Natuna Offshore', units: 145, criticalUnits: 29, ltsaStatus: 'Negotiating', principal: 'Elliott Compressors' },
  ];

  return (
    <div className="space-y-5">
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Installed Units</span>
            <div className="w-7 h-7 rounded-lg bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {formatNumber(kpis.installedBase.totalUnits)}
          </div>
          <span className="text-[11px] text-[#008244] font-bold">+142 Units added in FY2026</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Active Client Facilities</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {kpis.installedBase.activeSites} Sites
          </div>
          <span className="text-[11px] text-slate-500">Sumatra, Java, Kalimantan, Sulawesi, Papua</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>LTSA Service Coverage</span>
            <div className="w-7 h-7 rounded-lg bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {kpis.installedBase.serviceContractCoverage}%
          </div>
          <span className="text-[11px] text-[#008244] font-bold">{formatNumber(kpis.installedBase.serviceableUnits)} Units covered</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Aftermarket Revenue Flow</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {formatCurrency(kpis.aftermarket.revenue, currency)}
          </div>
          <span className="text-[11px] text-[#008244] font-bold">{kpis.aftermarket.marginRate}% Gross Margin</span>
        </div>
      </div>

      {/* Facilities Breakdown Table */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Major Operating Facilities & Asset Fleet Registry
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live tracking of rotating machinery and severe service valve populations in Indonesia
            </p>
          </div>
          <span className="text-xs text-slate-600 bg-slate-100 px-3 py-1 rounded-md border border-slate-200 font-semibold">
            8 Prime Operating Hubs
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
              <tr>
                <th className="py-3 px-3.5">Facility / Site Name</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3 text-right">Installed Units</th>
                <th className="py-3 px-3 text-right">Critical Tier-1</th>
                <th className="py-3 px-3">OEM Principals</th>
                <th className="py-3 px-3">Service Contract (LTSA)</th>
                <th className="py-3 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {sites.map((site) => (
                <tr key={site.name} className="hover:bg-[#F0FDF4] transition-colors">
                  <td className="py-3 px-3.5 font-bold text-slate-900">
                    {site.name}
                  </td>
                  <td className="py-3 px-3 text-slate-600">
                    <span className="flex items-center gap-1.5 font-medium">
                      <MapPin className="w-3 h-3 text-[#008244]" />
                      {site.location}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-extrabold text-slate-900">
                    {site.units}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-amber-700">
                    {site.criticalUnits}
                  </td>
                  <td className="py-3 px-3 text-slate-700 font-medium">
                    {site.principal}
                  </td>
                  <td className="py-3 px-3">
                    <span className="font-mono text-slate-800 font-semibold">{site.ltsaStatus}</span>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="text-[10px] bg-[#EBF8F2] border border-[#A3E3C4] text-[#008244] px-2 py-0.5 rounded font-bold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      Operational
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
