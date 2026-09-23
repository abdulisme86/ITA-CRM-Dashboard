'use client';

import React from 'react';
import { 
  Search, 
  Calendar, 
  Upload
} from 'lucide-react';
import { CurrencyMode } from '@/types/crm';

interface TopbarProps {
  title: string;
  subtitle: string;
  selectedPeriod: string;
  setSelectedPeriod: (period: string) => void;
  currency: CurrencyMode;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenUpload: () => void;
  isCustomDataLoaded: boolean;
}

export const Topbar: React.FC<TopbarProps> = ({
  title,
  subtitle,
  selectedPeriod,
  setSelectedPeriod,
  currency,
  searchQuery,
  setSearchQuery,
  onOpenUpload,
  isCustomDataLoaded
}) => {
  const periods = [
    { id: 'YTD', label: 'YTD Q3 2026' },
    { id: 'Q3', label: 'Q3 2026' },
    { id: 'Q2', label: 'Q2 2026' },
    { id: 'Q1', label: 'Q1 2026' },
    { id: 'FY', label: 'Full Year Target' }
  ];

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-6 py-3.5 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Title & Tagline */}
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
              {isCustomDataLoaded && (
                <span className="text-[11px] font-semibold text-emerald-800 bg-[#EBF8F2] border border-[#A3E3C4] px-2 py-0.5 rounded">
                  Custom JSON Uploaded
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search bar */}
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search deals, clients, EPC, OEM..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#008244] focus:ring-1 focus:ring-[#008244] transition-colors"
            />
          </div>

          {/* Period selector */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <Calendar className="w-3.5 h-3.5 text-[#008244] ml-2 mr-1" />
            {periods.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPeriod(p.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                  selectedPeriod === p.id
                    ? 'bg-[#008244] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Quick upload trigger */}
          <button
            type="button"
            onClick={onOpenUpload}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#008244] hover:bg-[#006836] text-white rounded-lg text-xs font-bold shadow-xs transition-all"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload JSON</span>
          </button>
        </div>
      </div>
    </header>
  );
};
