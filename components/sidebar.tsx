'use client';

import React from 'react';
import { 
  LayoutDashboard, 
  GitFork, 
  TrendingUp, 
  Building2, 
  Briefcase, 
  Cpu, 
  Award,
  Package,
  Upload, 
  Download, 
  RefreshCw,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { CurrencyMode } from '@/types/crm';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currency: CurrencyMode;
  setCurrency: (c: CurrencyMode) => void;
  onOpenUpload: () => void;
  onResetData: () => void;
  onExportData: () => void;
  isCustomDataLoaded: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currency,
  setCurrency,
  onOpenUpload,
  onResetData,
  onExportData,
  isCustomDataLoaded
}) => {
  const navItems = [
    { id: 'overview', label: 'Executive Overview', icon: LayoutDashboard },
    { id: 'funnel', label: 'Pipeline & Funnel', icon: GitFork },
    { id: 'revenue', label: 'Revenue Analytics', icon: TrendingUp },
    { id: 'principals', label: 'Principals & OEMs', icon: Award, badge: '24' },
    { id: 'products', label: 'Products & Solutions', icon: Package, badge: '45' },
    { id: 'customers', label: 'Customers & EPC', icon: Building2 },
    { id: 'opportunities', label: 'Deals & Projects', icon: Briefcase },
    { id: 'installed-base', label: 'Installed Base & MRO', icon: Cpu },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0 z-30 select-none shadow-sm">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-100 bg-white">
        <div className="flex items-center gap-3">
          {/* Authentic ITA Hexagon Logo mark */}
          <div className="w-10 h-10 rounded-xl bg-[#008244] flex items-center justify-center shadow-md shadow-[#008244]/20 flex-shrink-0 text-white">
            <svg viewBox="0 0 40 40" className="w-7 h-7 fill-white" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 3L35 11.5V28.5L20 37L5 28.5V11.5L20 3Z" fill="none" stroke="white" strokeWidth="2.5" strokeLinejoin="round"/>
              <text x="20" y="24" textAnchor="middle" fill="white" fontSize="12" fontWeight="900" fontFamily="sans-serif">ITA</text>
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-extrabold text-sm tracking-tight text-slate-900 leading-tight">
              INOVASI TEKNIK ASIA
            </span>
            <span className="text-[10px] font-bold tracking-widest text-[#008244] flex items-center gap-1 mt-0.5 uppercase">
              <span>WIN</span>
              <span className="text-slate-300">·</span>
              <span>BUILD</span>
              <span className="text-slate-300">·</span>
              <span>SCALE</span>
            </span>
          </div>
        </div>
      </div>

      {/* Currency Switcher */}
      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/60">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500">Currency</span>
          <div className="flex items-center bg-white rounded-lg p-0.5 border border-slate-200 shadow-xs">
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`px-2.5 py-1 text-xs font-bold rounded transition-all ${
                currency === 'USD'
                  ? 'bg-[#008244] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              USD ($)
            </button>
            <button
              type="button"
              onClick={() => setCurrency('IDR')}
              className={`px-2.5 py-1 text-xs font-bold rounded transition-all ${
                currency === 'IDR'
                  ? 'bg-[#008244] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              IDR (Rp)
            </button>
          </div>
        </div>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Commercial Management
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-all group ${
                isActive
                  ? 'bg-[#EBF8F2] text-[#008244] border-l-4 border-l-[#008244] shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-[#008244]' : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                <span>{item.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isActive 
                      ? 'bg-[#008244] text-white' 
                      : 'bg-slate-100 text-slate-600 group-hover:bg-[#EBF8F2] group-hover:text-[#008244]'
                  }`}>
                    {item.badge}
                  </span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-[#008244]" />}
              </div>
            </button>
          );
        })}

        {/* Data Management Section */}
        <div className="pt-5 px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Data Management
        </div>

        <button
          type="button"
          onClick={onOpenUpload}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-[#EBF8F2] hover:text-[#008244] transition-colors"
        >
          <Upload className="w-4 h-4 text-[#008244]" />
          <span>Upload Custom JSON</span>
        </button>

        <button
          type="button"
          onClick={onExportData}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          <Download className="w-4 h-4 text-slate-500" />
          <span>Export JSON Snapshot</span>
        </button>

        {isCustomDataLoaded && (
          <button
            type="button"
            onClick={onResetData}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-amber-700 hover:bg-amber-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4 text-amber-600" />
            <span>Restore Default Dataset</span>
          </button>
        )}
      </div>

      {/* User / Consultant Footer Card */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-[#EBF8F2] border border-[#A3E3C4] flex items-center justify-center font-bold text-[#008244] text-xs">
            AR
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">
              Abdul Rohman
            </p>
            <p className="text-[10px] text-slate-500 truncate">
              Lead Commercial Engineer
            </p>
          </div>
        </div>
        <div className="mt-2 pt-2 border-t border-slate-200/80 flex items-center justify-between text-[10px] text-slate-500">
          <span className="font-semibold text-emerald-700">✓ CRM Online</span>
          <span className="font-mono text-slate-400">v2.4 Pro</span>
        </div>
      </div>
    </aside>
  );
};
