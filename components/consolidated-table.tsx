'use client';

import React, { useState, useMemo } from 'react';
import { 
  Table as TableIcon, 
  Search, 
  Filter, 
  Download, 
  ArrowUpDown, 
  ChevronLeft, 
  ChevronRight,
  ExternalLink,
  Layers
} from 'lucide-react';
import { Opportunity, CustomerType, DealStage, Sector, ProductStream, CurrencyMode } from '@/types/crm';
import { formatCurrency, getStageColor, getCustomerTypeBadge } from '@/lib/utils';

export const PRINCIPAL_TO_CATEGORY: Record<string, string> = {
  'Sapcon': 'Level & Fuel Monitoring',
  'UWT Group': 'Level Measurement',
  'Jayashree': 'Automation & Motion Control',
  'Petal Enviro-tech': 'Automation & Motion Control',
  'LOGIKA Technologies': 'Industrial Process Camera',
  'RGI': 'Quality & Radiation Measurement',
  'LYNcIs': 'Quality Measurement',
  'IPA': 'Weighing & Dosing',
  'FBTec': 'Water & Waste Management',
  'Servomex': 'Gas Analyzer',
  'Global Belt': 'Conveyors',
  'Phoenix Mining': 'Crushers & Vibrating Screen',
  'AMPCO Minerals': 'Crushers & Vibrating Screen',
  'Yantai Jinpeng': 'Mineral Processing & EPC',
  'Panat Mining': 'Slurry Pumps & Hydrocyclones',
  'Darling Pumps': 'Pumps & Dewatering',
  'RAYS Valve': 'Industrial Valves',
  'Yangquan Valve': 'High Pressure Valves',
  'Allsen Valve': 'Severe Slurry Valves',
  'Erize': 'Detection & Separation',
  'Sinex': 'Vibratory Material Handling',
  'CNTE': 'Solar Energy Solutions',
  'Chongqing Chuanyi': 'Pressure Transmitter',
};

export function getOpportunityCategory(item: Opportunity): string {
  if (item.category) return item.category;
  if (item.principal && PRINCIPAL_TO_CATEGORY[item.principal]) {
    return PRINCIPAL_TO_CATEGORY[item.principal];
  }
  if (item.stream === 'Valves & Instrumentation') return 'Valves & Instrumentation';
  if (item.stream === 'Rotating Equipment') return 'Rotating Equipment';
  if (item.stream === 'Aftermarket & Spares') return 'Aftermarket & Spares';
  if (item.stream === 'EPC Turnkey Packages') return 'EPC Turnkey Packages';
  if (item.stream === 'Field Services & Overhaul') return 'Field Services';
  return 'General Industrial Equipment';
}

interface ConsolidatedTableProps {
  opportunities: Opportunity[];
  currency: CurrencyMode;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedStageFilter: DealStage | 'All';
  setSelectedStageFilter: (s: DealStage | 'All') => void;
  selectedSectorFilter: Sector | 'All';
  setSelectedSectorFilter: (s: Sector | 'All') => void;
  selectedStreamFilter: ProductStream | 'All';
  setSelectedStreamFilter: (st: ProductStream | 'All') => void;
  selectedCustomerTypeFilter: CustomerType | 'All';
  setSelectedCustomerTypeFilter: (t: CustomerType | 'All') => void;
  selectedCategoryFilter?: string;
  setSelectedCategoryFilter?: (cat: string) => void;
  onSelectDeal: (deal: Opportunity) => void;
}

export const ConsolidatedTable: React.FC<ConsolidatedTableProps> = ({
  opportunities,
  currency,
  searchQuery,
  setSearchQuery,
  selectedStageFilter,
  setSelectedStageFilter,
  selectedSectorFilter,
  setSelectedSectorFilter,
  selectedStreamFilter,
  setSelectedStreamFilter,
  selectedCustomerTypeFilter,
  setSelectedCustomerTypeFilter,
  selectedCategoryFilter,
  setSelectedCategoryFilter,
  onSelectDeal,
}) => {
  // Internal fallback state if selectedCategoryFilter is not passed from parent
  const [internalCategoryFilter, setInternalCategoryFilter] = useState<string>('All');
  const currentCategoryFilter = selectedCategoryFilter !== undefined ? selectedCategoryFilter : internalCategoryFilter;
  const handleCategoryChange = (cat: string) => {
    if (setSelectedCategoryFilter) {
      setSelectedCategoryFilter(cat);
    } else {
      setInternalCategoryFilter(cat);
    }
  };

  // Sort state
  const [sortField, setSortField] = useState<'value' | 'weightedValue' | 'probability' | 'closeDate'>('value');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 8;

  // Available unique categories
  const availableCategories = useMemo(() => {
    const set = new Set<string>();
    opportunities.forEach(opp => {
      set.add(getOpportunityCategory(opp));
    });
    return ['All', ...Array.from(set).sort()];
  }, [opportunities]);

  // Filtered and sorted data
  const filteredData = useMemo(() => {
    return opportunities.filter((item) => {
      // Search
      const matchesSearch = 
        !searchQuery ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.principal.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.code.toLowerCase().includes(searchQuery.toLowerCase());

      // Stage
      const matchesStage = selectedStageFilter === 'All' || item.stage === selectedStageFilter;

      // Sector
      const matchesSector = selectedSectorFilter === 'All' || item.sector === selectedSectorFilter;

      // Stream
      const matchesStream = selectedStreamFilter === 'All' || item.stream === selectedStreamFilter;

      // Customer Type
      const matchesType = selectedCustomerTypeFilter === 'All' || item.customerType === selectedCustomerTypeFilter;

      // Category
      const itemCategory = getOpportunityCategory(item);
      const matchesCategory = currentCategoryFilter === 'All' || itemCategory === currentCategoryFilter;

      return matchesSearch && matchesStage && matchesSector && matchesStream && matchesType && matchesCategory;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortField === 'value') {
        comparison = a.value - b.value;
      } else if (sortField === 'weightedValue') {
        comparison = a.weightedValue - b.weightedValue;
      } else if (sortField === 'probability') {
        comparison = a.probability - b.probability;
      } else if (sortField === 'closeDate') {
        comparison = a.expectedCloseDate.localeCompare(b.expectedCloseDate);
      }
      return sortDirection === 'desc' ? -comparison : comparison;
    });
  }, [
    opportunities, 
    searchQuery, 
    selectedStageFilter, 
    selectedSectorFilter, 
    selectedStreamFilter, 
    selectedCustomerTypeFilter,
    currentCategoryFilter, 
    sortField, 
    sortDirection
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleExportCSV = () => {
    const headers = [
      'Opportunity Code',
      'Title',
      'Customer',
      'Customer Type',
      'Sector',
      'Product Stream',
      'Category',
      'Principal OEM',
      'Stage',
      'Value (USD)',
      'Probability (%)',
      'Weighted Value (USD)',
      'Expected Close Date',
      'Sales Owner',
      'Next Step'
    ];

    const rows = filteredData.map(d => [
      `"${d.code}"`,
      `"${d.title.replace(/"/g, '""')}"`,
      `"${d.customerName.replace(/"/g, '""')}"`,
      `"${d.customerType}"`,
      `"${d.sector}"`,
      `"${d.stream}"`,
      `"${getOpportunityCategory(d)}"`,
      `"${d.principal}"`,
      `"${d.stage}"`,
      d.value,
      d.probability,
      d.weightedValue,
      `"${d.expectedCloseDate}"`,
      `"${d.owner}"`,
      `"${d.nextStep.replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ITA_CRM_Opportunities_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalFilteredValue = filteredData.reduce((sum, d) => sum + d.value, 0);
  const totalFilteredWeighted = filteredData.reduce((sum, d) => sum + d.weightedValue, 0);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
      {/* Title & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
              <TableIcon className="w-3.5 h-3.5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Consolidated Pipeline & Project Ledger
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Full audit log of active engineering tenders, MRO contracts, and EPC equipment packages
          </p>
        </div>

        {/* Export & Summary metrics */}
        <div className="flex items-center gap-3">
          <div className="text-xs text-slate-700 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200 flex items-center gap-2">
            <span>Filtered ({filteredData.length} Deals):</span>
            <strong className="text-slate-900 font-bold">{formatCurrency(totalFilteredValue, currency)}</strong>
            <span className="text-slate-300">|</span>
            <span className="text-purple-700 font-bold">Weighted: {formatCurrency(totalFilteredWeighted, currency)}</span>
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#008244] hover:bg-[#006836] text-white rounded-lg text-xs font-bold transition-colors shadow-xs"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar - 6 Column Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {/* Customer Type Filter */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Customer Type
          </label>
          <select
            value={selectedCustomerTypeFilter}
            onChange={(e) => {
              setSelectedCustomerTypeFilter(e.target.value as any);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none font-medium"
          >
            <option value="All">All Accounts (End User + EPC)</option>
            <option value="End User">End User (Plant Operator)</option>
            <option value="EPC">EPC (Engineering Contractor)</option>
          </select>
        </div>

        {/* Stage Filter */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Deal Stage
          </label>
          <select
            value={selectedStageFilter}
            onChange={(e) => {
              setSelectedStageFilter(e.target.value as any);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none font-medium"
          >
            <option value="All">All Stages</option>
            <option value="Qualification">Qualification & Lead</option>
            <option value="Technical Evaluation">Technical Evaluation & FEED</option>
            <option value="Proposal">Commercial Bid / Quote</option>
            <option value="Negotiation">Negotiation & BAFO</option>
            <option value="Won">Won / PO Booked</option>
          </select>
        </div>

        {/* Sector Filter */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Industry Sector
          </label>
          <select
            value={selectedSectorFilter}
            onChange={(e) => {
              setSelectedSectorFilter(e.target.value as any);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none font-medium"
          >
            <option value="All">All Sectors</option>
            <option value="Oil & Gas">Oil & Gas</option>
            <option value="Petrochemical">Petrochemical</option>
            <option value="Mining & Minerals">Mining & Minerals</option>
            <option value="Power & Utilities">Power & Utilities</option>
            <option value="Pulp & Paper">Pulp & Paper</option>
          </select>
        </div>

        {/* Stream Filter */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
            Product Stream
          </label>
          <select
            value={selectedStreamFilter}
            onChange={(e) => {
              setSelectedStreamFilter(e.target.value as any);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none font-medium"
          >
            <option value="All">All Streams</option>
            <option value="Rotating Equipment">Rotating Equipment</option>
            <option value="Valves & Instrumentation">Valves & Instrumentation</option>
            <option value="Aftermarket & Spares">Aftermarket & Spares</option>
            <option value="EPC Turnkey Packages">EPC Turnkey Packages</option>
            <option value="Field Services & Overhaul">Field Services & Overhaul</option>
          </select>
        </div>

        {/* Category Filter */}
        <div>
          <label className="block text-[10px] font-bold uppercase tracking-wider text-[#008244] mb-1 flex items-center gap-1">
            <Layers className="w-3 h-3" />
            <span>Product Category</span>
          </label>
          <select
            value={currentCategoryFilter}
            onChange={(e) => {
              handleCategoryChange(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-[#F0FDF4] border border-[#A3E3C4] text-slate-900 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none font-semibold"
          >
            {availableCategories.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Product Categories' : c}
              </option>
            ))}
          </select>
        </div>

        {/* Reset Filters */}
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCustomerTypeFilter('All');
              setSelectedStageFilter('All');
              setSelectedSectorFilter('All');
              setSelectedStreamFilter('All');
              handleCategoryChange('All');
              setCurrentPage(1);
            }}
            className="w-full px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 rounded-lg text-xs font-semibold transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-lg border border-slate-200">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold tracking-wider uppercase text-[10px]">
              <th className="py-3 px-3.5">Opportunity</th>
              <th className="py-3 px-3">Customer & Type</th>
              <th className="py-3 px-3">Sector & Category</th>
              <th className="py-3 px-3">Principal OEM</th>
              <th className="py-3 px-3">
                <button
                  type="button"
                  onClick={() => handleSort('probability')}
                  className="flex items-center gap-1 hover:text-slate-900"
                >
                  <span>Stage / Probability</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-3 px-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('value')}
                  className="flex items-center justify-end gap-1 hover:text-slate-900 ml-auto"
                >
                  <span>Contract Value</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-3 px-3 text-right">
                <button
                  type="button"
                  onClick={() => handleSort('weightedValue')}
                  className="flex items-center justify-end gap-1 hover:text-slate-900 ml-auto"
                >
                  <span>Weighted</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-3 px-3">
                <button
                  type="button"
                  onClick={() => handleSort('closeDate')}
                  className="flex items-center gap-1 hover:text-slate-900"
                >
                  <span>Close / Owner</span>
                  <ArrowUpDown className="w-3 h-3" />
                </button>
              </th>
              <th className="py-3 px-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Filter className="w-6 h-6 text-slate-400" />
                    <span>No opportunities match the selected filter criteria</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCustomerTypeFilter('All');
                        setSelectedStageFilter('All');
                        setSelectedSectorFilter('All');
                        setSelectedStreamFilter('All');
                        handleCategoryChange('All');
                      }}
                      className="text-xs text-[#008244] font-bold hover:underline"
                    >
                      Clear all filters
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedData.map((deal) => {
                const stageStyle = getStageColor(deal.stage);
                const custBadge = getCustomerTypeBadge(deal.customerType);
                const categoryName = getOpportunityCategory(deal);

                return (
                  <tr
                    key={deal.id}
                    onClick={() => onSelectDeal(deal)}
                    className="hover:bg-[#F0FDF4] cursor-pointer transition-colors group"
                  >
                    {/* Opportunity */}
                    <td className="py-3 px-3.5 max-w-[240px]">
                      <div className="font-bold text-slate-900 group-hover:text-[#008244] transition-colors truncate">
                        {deal.title}
                      </div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        {deal.code}
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="py-3 px-3 max-w-[180px]">
                      <div className="font-semibold text-slate-800 truncate">
                        {deal.customerName}
                      </div>
                      <div className="mt-0.5">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${custBadge.bg} ${custBadge.text}`}>
                          {deal.customerType}
                        </span>
                      </div>
                    </td>

                    {/* Sector & Category */}
                    <td className="py-3 px-3 max-w-[190px]">
                      <div className="text-slate-800 font-medium">
                        {deal.sector}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {deal.stream}
                      </div>
                      <div className="mt-1">
                        <span className="inline-block text-[9px] font-semibold text-[#008244] bg-[#EBF8F2] border border-[#A3E3C4] px-1.5 py-0.5 rounded truncate max-w-[160px]">
                          {categoryName}
                        </span>
                      </div>
                    </td>

                    {/* Principal OEM */}
                    <td className="py-3 px-3">
                      <span className="text-xs text-[#008244] font-bold">
                        {deal.principal}
                      </span>
                      <div className="text-[10px] text-slate-400">
                        {deal.leadSource}
                      </div>
                    </td>

                    {/* Stage & Probability */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${stageStyle.dot}`} />
                        <span className="font-bold text-slate-800 text-xs">
                          {deal.stage}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 font-medium">
                        Probability: <strong className="text-slate-900">{deal.probability}%</strong>
                      </div>
                    </td>

                    {/* Contract Value */}
                    <td className="py-3 px-3 text-right">
                      <div className="font-extrabold text-slate-900 font-mono">
                        {formatCurrency(deal.value, currency, false)}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {currency === 'USD' 
                          ? formatCurrency(deal.value, 'IDR', true) 
                          : formatCurrency(deal.value, 'USD', true)}
                      </div>
                    </td>

                    {/* Weighted Value */}
                    <td className="py-3 px-3 text-right">
                      <div className="font-bold text-purple-700 font-mono">
                        {formatCurrency(deal.weightedValue, currency, true)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {deal.probability}% factor
                      </div>
                    </td>

                    {/* Close Date & Owner */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="font-medium text-slate-800 font-mono text-[11px]">
                        {deal.expectedCloseDate}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {deal.owner}
                      </div>
                    </td>

                    {/* Action */}
                    <td className="py-3 px-3 text-center whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectDeal(deal);
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold text-[#008244] hover:text-white bg-[#EBF8F2] hover:bg-[#008244] border border-[#A3E3C4] hover:border-[#008244] rounded-md transition-all shadow-2xs inline-flex items-center gap-1"
                      >
                        <span>Details</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-slate-500">
        <div>
          Showing <span className="font-bold text-slate-800">{filteredData.length > 0 ? (currentPage - 1) * pageSize + 1 : 0}</span> to{' '}
          <span className="font-bold text-slate-800">
            {Math.min(currentPage * pageSize, filteredData.length)}
          </span>{' '}
          of <span className="font-bold text-slate-800">{filteredData.length}</span> filtered opportunities
          {filteredData.length < opportunities.length && (
            <span className="text-slate-400 ml-1">({opportunities.length} total in system)</span>
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="w-4 h-4 text-slate-600" />
            </button>

            <span className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-slate-600" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
