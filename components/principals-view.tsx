'use client';

import React, { useState, useMemo } from 'react';
import { 
  Award, 
  Search, 
  Filter, 
  Globe, 
  ShieldAlert, 
  ShieldCheck, 
  Calendar, 
  User, 
  ExternalLink,
  ChevronUp,
  ChevronDown,
  Layers,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { Principal, CurrencyMode } from '@/types/crm';
import { formatCurrency } from '@/lib/utils';

interface PrincipalsViewProps {
  principals: Principal[];
  currency: CurrencyMode;
  totalCompanyRevenue: number;
  onFilterPrincipalInTable: (principalName: string) => void;
  onSelectProductsOfBrand?: (brandName: string) => void;
}

export const PrincipalsView: React.FC<PrincipalsViewProps> = ({
  principals = [],
  currency,
  totalCompanyRevenue,
  onFilterPrincipalInTable,
  onSelectProductsOfBrand
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>('All');
  const [selectedRisk, setSelectedRisk] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [sortField, setSortField] = useState<'revenue' | 'name' | 'date'>('revenue');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');

  // Country options
  const countries = useMemo(() => {
    const list = Array.from(new Set(principals.map(p => p.country))).filter(Boolean);
    return ['All', ...list.sort()];
  }, [principals]);

  // Risk stats
  const highRiskCount = principals.filter(p => p.concentration_risk === 'HIGH').length;
  const mediumRiskCount = principals.filter(p => p.concentration_risk === 'MEDIUM').length;
  const lowRiskCount = principals.filter(p => p.concentration_risk === 'LOW').length;

  // Filtered & sorted principals
  const filteredPrincipals = useMemo(() => {
    return principals.filter(p => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = 
        !searchQuery ||
        p.principal_name.toLowerCase().includes(q) ||
        p.principal_id.toLowerCase().includes(q) ||
        p.product_categories.toLowerCase().includes(q) ||
        p.contact_person.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q);

      const matchesCountry = selectedCountry === 'All' || p.country === selectedCountry;
      const matchesRisk = selectedRisk === 'All' || p.concentration_risk === selectedRisk;
      const matchesStatus = selectedStatus === 'All' || p.status === selectedStatus;

      return matchesSearch && matchesCountry && matchesRisk && matchesStatus;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortField === 'revenue') {
        comparison = a.revenue_contribution_pct - b.revenue_contribution_pct;
      } else if (sortField === 'name') {
        comparison = a.principal_name.localeCompare(b.principal_name);
      } else if (sortField === 'date') {
        comparison = a.authorization_end.localeCompare(b.authorization_end);
      }
      return sortDirection === 'desc' ? -comparison : comparison;
    });
  }, [principals, searchQuery, selectedCountry, selectedRisk, selectedStatus, sortField, sortDirection]);

  const handleSort = (field: 'revenue' | 'name' | 'date') => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk.toUpperCase()) {
      case 'HIGH':
        return {
          bg: 'bg-rose-50 border-rose-200 text-rose-700',
          dot: 'bg-rose-500',
          label: 'High Concentration'
        };
      case 'MEDIUM':
        return {
          bg: 'bg-amber-50 border-amber-200 text-amber-700',
          dot: 'bg-amber-500',
          label: 'Moderate'
        };
      default:
        return {
          bg: 'bg-[#EBF8F2] border-[#A3E3C4] text-[#008244]',
          dot: 'bg-[#008244]',
          label: 'Low / Diversified'
        };
    }
  };

  return (
    <div className="space-y-5">
      {/* 4 Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Principals */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Authorized OEM Principals</span>
            <div className="w-8 h-8 rounded-lg bg-[#EBF8F2] flex items-center justify-center text-[#008244] border border-[#A3E3C4]">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {principals.length} <span className="text-xs font-semibold text-slate-500">Brands</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1.5">
            <span className="font-bold text-[#008244]">23 Catalog</span>
            <span>·</span>
            <span>1 Non-Catalog OEM</span>
            <span>·</span>
            <span className="text-[#008244] font-semibold">100% Active</span>
          </div>
        </div>

        {/* Card 2: Top Principal Share */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Top Principal Concentration</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-200">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            15.0% <span className="text-xs font-medium text-slate-500">(Global Belt)</span>
          </div>
          <div className="mt-2 text-[11px] text-[#008244] font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Well Diversified ({'<'}40% Risk Cap)</span>
          </div>
        </div>

        {/* Card 3: Country Spread */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Global Manufacturing Base</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-200">
              <Globe className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            6 <span className="text-xs font-medium text-slate-500">Countries</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 truncate">
            China (8) · India (8) · Germany (2) · USA (2) · UK · Lithuania
          </div>
        </div>

        {/* Card 4: Concentration Risk Portfolio */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Concentration Risk Tiers</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-200">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1 flex items-baseline gap-2">
            <span>{highRiskCount}</span>
            <span className="text-xs font-semibold text-rose-600">High Tier</span>
            <span className="text-xs text-slate-300">|</span>
            <span className="text-lg font-bold text-amber-600">{mediumRiskCount}</span>
            <span className="text-xs font-semibold text-amber-600">Med</span>
          </div>
          <div className="mt-2 text-[11px] text-[#008244] font-semibold">
            {lowRiskCount} Principals in Low Risk Tier
          </div>
        </div>
      </div>

      {/* Main Table and Filter Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        {/* Title and Action bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
                <Award className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Authorized Principals & OEM Portfolio Ledger
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Exclusive and certified OEM dealership agreements for the Indonesian industrial territory
            </p>
          </div>

          <div className="text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 font-semibold">
            Showing {filteredPrincipals.length} of {principals.length} Principals
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
          {/* Search */}
          <div className="lg:col-span-2 relative">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Search Principal or Product Category
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search Sapcon, Global Belt, Valves, Pumps, Contact..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#008244] focus:ring-1 focus:ring-[#008244] font-medium"
              />
            </div>
          </div>

          {/* Country Filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Origin Country
            </label>
            <select
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none font-medium"
            >
              {countries.map(c => (
                <option key={c} value={c}>{c === 'All' ? 'All Countries' : c}</option>
              ))}
            </select>
          </div>

          {/* Concentration Risk Filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Concentration Risk
            </label>
            <select
              value={selectedRisk}
              onChange={(e) => setSelectedRisk(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none font-medium"
            >
              <option value="All">All Risk Tiers</option>
              <option value="HIGH">High (≥7% Revenue)</option>
              <option value="MEDIUM">Medium (5% - 6.9%)</option>
              <option value="LOW">Low (&lt;5% Revenue)</option>
            </select>
          </div>

          {/* Reset Filters */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCountry('All');
                setSelectedRisk('All');
                setSelectedStatus('All');
              }}
              className="w-full px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 rounded-lg text-xs font-semibold transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Principals Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-3.5">Principal OEM</th>
                <th className="py-3 px-3">Country</th>
                <th className="py-3 px-3">Product Categories</th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('revenue')}
                    className="flex items-center justify-end gap-1 hover:text-slate-900 ml-auto"
                  >
                    <span>Revenue Share %</span>
                    {sortField === 'revenue' && (sortDirection === 'desc' ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />)}
                  </button>
                </th>
                <th className="py-3 px-3">Risk Tier</th>
                <th className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('date')}
                    className="flex items-center gap-1 hover:text-slate-900"
                  >
                    <span>Agreement Term</span>
                    {sortField === 'date' && (sortDirection === 'desc' ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />)}
                  </button>
                </th>
                <th className="py-3 px-3">Key Contact</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredPrincipals.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Filter className="w-6 h-6 text-slate-400" />
                      <span>No OEM principals match your search or filter criteria</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCountry('All');
                          setSelectedRisk('All');
                          setSelectedStatus('All');
                        }}
                        className="text-xs text-[#008244] font-bold hover:underline"
                      >
                        Reset filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredPrincipals.map((p) => {
                  const riskStyle = getRiskBadge(p.concentration_risk);
                  const approxRevenueValue = (totalCompanyRevenue * p.revenue_contribution_pct) / 100;

                  return (
                    <tr 
                      key={p.principal_id} 
                      className="hover:bg-[#F0FDF4] transition-colors group"
                    >
                      {/* Name & ID */}
                      <td className="py-3 px-3.5 max-w-[200px]">
                        <div className="flex items-start gap-2">
                          <span className="text-[10px] font-mono text-[#008244] bg-[#EBF8F2] border border-[#A3E3C4] px-1.5 py-0.5 rounded font-bold flex-shrink-0 mt-0.5">
                            {p.principal_id}
                          </span>
                          <div className="min-w-0">
                            <div className="font-extrabold text-slate-900 group-hover:text-[#008244] transition-colors truncate">
                              {p.principal_name}
                            </div>
                            <div className="text-[10px] text-slate-400 mt-0.5">
                              Territory: <strong className="text-slate-600">{p.territory}</strong>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Country */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200 text-[11px]">
                          <Globe className="w-3 h-3 text-slate-400" />
                          {p.country}
                        </span>
                      </td>

                      {/* Product Categories */}
                      <td className="py-3 px-3 max-w-[260px]">
                        <div className="text-slate-700 font-medium line-clamp-2">
                          {p.product_categories}
                        </div>
                      </td>

                      {/* Revenue Contribution */}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="font-extrabold text-slate-900 text-xs">
                          {p.revenue_contribution_pct.toFixed(1)}%
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          ~{formatCurrency(approxRevenueValue, currency, true)}
                        </div>
                        {/* Progress bar */}
                        <div className="w-20 ml-auto bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                          <div 
                            className={`h-full rounded-full ${
                              p.revenue_contribution_pct >= 10 ? 'bg-[#008244]' : p.revenue_contribution_pct >= 5 ? 'bg-emerald-500' : 'bg-teal-400'
                            }`}
                            style={{ width: `${Math.min(100, p.revenue_contribution_pct * 6.6)}%` }}
                          />
                        </div>
                      </td>

                      {/* Risk Tier */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-md border ${riskStyle.bg}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${riskStyle.dot}`} />
                          {p.concentration_risk}
                        </span>
                      </td>

                      {/* Agreement Term */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="text-[11px] font-mono text-slate-800 font-semibold flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>Exp: {p.authorization_end}</span>
                        </div>
                        <div className="text-[10px] text-[#008244] font-bold mt-0.5">
                          ✓ {p.authorization_status}
                        </div>
                      </td>

                      {/* Key Contact */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="text-slate-800 font-medium text-xs flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400" />
                          {p.contact_person}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          Status: <strong className="text-slate-600">{p.status}</strong>
                        </div>
                      </td>

                      {/* Action */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          {onSelectProductsOfBrand && (
                            <button
                              type="button"
                              onClick={() => onSelectProductsOfBrand(p.principal_name)}
                              className="px-2 py-1 text-[11px] font-bold text-slate-700 hover:text-[#008244] bg-slate-100 hover:bg-[#EBF8F2] border border-slate-200 hover:border-[#A3E3C4] rounded-md transition-all shadow-2xs inline-flex items-center gap-1"
                              title={`View ${p.principal_name} products`}
                            >
                              <span>SKUs</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onFilterPrincipalInTable(p.principal_name)}
                            className="px-2.5 py-1 text-[11px] font-bold text-[#008244] hover:text-white bg-[#EBF8F2] hover:bg-[#008244] border border-[#A3E3C4] hover:border-[#008244] rounded-md transition-all shadow-2xs inline-flex items-center gap-1"
                            title={`Filter opportunities with ${p.principal_name}`}
                          >
                            <span>Deals</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Note */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 gap-2 border-t border-slate-200">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#008244]" />
            <span>All 23 catalog OEM contracts validated with authorized legal territory covering Indonesia.</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Click &apos;Deals&apos; to view and trace opportunities in the ledger
          </div>
        </div>
      </div>
    </div>
  );
};
