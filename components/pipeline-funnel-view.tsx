'use client';

import React, { useState, useMemo } from 'react';
import { 
  GitFork, 
  Clock, 
  TrendingUp, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  ArrowLeft,
  Kanban, 
  BarChart3, 
  Filter, 
  Search, 
  DollarSign, 
  Layers, 
  ShieldCheck, 
  Eye, 
  Sparkles,
  ArrowUpRight,
  UserCheck,
  Calendar,
  Building,
  Activity,
  ChevronDown,
  ChevronUp,
  ExternalLink
} from 'lucide-react';
import { 
  FunnelStage, 
  Opportunity, 
  CurrencyMode, 
  DealStage, 
  Sector, 
  ProductStream, 
  CustomerType,
  KPIData
} from '@/types/crm';
import { 
  formatCurrency, 
  getStageColor, 
  getCustomerTypeBadge, 
  computeFunnelFromOpportunities,
  ORDERED_STAGES
} from '@/lib/utils';

interface PipelineFunnelViewProps {
  funnel: FunnelStage[];
  opportunities: Opportunity[];
  kpis: KPIData;
  currency: CurrencyMode;
  onSelectDeal: (deal: Opportunity) => void;
  onUpdateStage: (dealId: string, newStage: DealStage) => void;
}

const STAGES: DealStage[] = ORDERED_STAGES;

const STAGE_DESCRIPTIONS: Record<DealStage, string> = {
  'Qualification': 'Client requirements capture, OEM alignment & budgetary sizing',
  'Technical Evaluation': 'Engineering data sheet verification, FEED alignment & factory clearance',
  'Proposal': 'Formal commercial tender submission, pricing validation & terms review',
  'Negotiation': 'Commercial clarification, final BAFO submission & executive review',
  'Won': 'Firm Purchase Order booked, project handover to engineering execution',
  'Lost': 'Opportunity dropped or awarded to competitor'
};

export const PipelineFunnelView: React.FC<PipelineFunnelViewProps> = ({
  funnel,
  opportunities,
  kpis,
  currency,
  onSelectDeal,
  onUpdateStage,
}) => {
  // View mode: 'flow' (visual funnel & conversion) | 'kanban' (stage board) | 'velocity' (bottlenecks & aging)
  const [viewMode, setViewMode] = useState<'flow' | 'kanban' | 'velocity'>('kanban');

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sectorFilter, setSectorFilter] = useState<Sector | 'All'>('All');
  const [streamFilter, setStreamFilter] = useState<ProductStream | 'All'>('All');
  const [customerTypeFilter, setCustomerTypeFilter] = useState<CustomerType | 'All'>('All');
  const [activeStageFilter, setActiveStageFilter] = useState<DealStage | 'All'>('All');

  // Expanded funnel stage in Flow view (default to Technical Evaluation to show connected data immediately)
  const [expandedFlowStage, setExpandedFlowStage] = useState<DealStage | null>('Technical Evaluation');

  // Calculate live dynamic funnel derived strictly from current opportunities
  const dynamicFunnel = useMemo(() => {
    return computeFunnelFromOpportunities(opportunities, funnel);
  }, [opportunities, funnel]);

  // Calculate live pipeline metrics from opportunities
  const totalPipelineValue = useMemo(() => {
    return opportunities.reduce((sum, d) => sum + d.value, 0);
  }, [opportunities]);

  const totalWeightedValue = useMemo(() => {
    return opportunities.reduce((sum, d) => sum + d.weightedValue, 0);
  }, [opportunities]);

  const wonDealsValue = useMemo(() => {
    return opportunities.filter(d => d.stage === 'Won').reduce((sum, d) => sum + d.value, 0);
  }, [opportunities]);

  const wonDealsCount = useMemo(() => {
    return opportunities.filter(d => d.stage === 'Won').length;
  }, [opportunities]);

  const averageProbability = useMemo(() => {
    if (opportunities.length === 0) return 0;
    return Math.round(opportunities.reduce((sum, d) => sum + d.probability, 0) / opportunities.length);
  }, [opportunities]);

  // Filtered opportunities based on toolbar
  const filteredDeals = useMemo(() => {
    return opportunities.filter(deal => {
      const matchesSearch = 
        !searchQuery ||
        deal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.principal.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        deal.owner.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesSector = sectorFilter === 'All' || deal.sector === sectorFilter;
      const matchesStream = streamFilter === 'All' || deal.stream === streamFilter;
      const matchesType = customerTypeFilter === 'All' || deal.customerType === customerTypeFilter;
      const matchesStage = activeStageFilter === 'All' || deal.stage === activeStageFilter;

      return matchesSearch && matchesSector && matchesStream && matchesType && matchesStage;
    });
  }, [opportunities, searchQuery, sectorFilter, streamFilter, customerTypeFilter, activeStageFilter]);

  // Group filtered deals by stage
  const dealsByStage = useMemo(() => {
    const map: Record<DealStage, Opportunity[]> = {
      'Qualification': [],
      'Technical Evaluation': [],
      'Proposal': [],
      'Negotiation': [],
      'Won': [],
      'Lost': []
    };

    filteredDeals.forEach(deal => {
      if (map[deal.stage]) {
        map[deal.stage].push(deal);
      }
    });

    return map;
  }, [filteredDeals]);

  // Helper to advance stage
  const handleAdvanceStage = (e: React.MouseEvent, deal: Opportunity, direction: 'prev' | 'next') => {
    e.stopPropagation();
    const currentIndex = STAGES.indexOf(deal.stage);
    if (currentIndex === -1) return;

    if (direction === 'next' && currentIndex < STAGES.length - 1) {
      onUpdateStage(deal.id, STAGES[currentIndex + 1]);
    } else if (direction === 'prev' && currentIndex > 0) {
      onUpdateStage(deal.id, STAGES[currentIndex - 1]);
    }
  };

  // High-risk or attention deals (value > 500k in qualification or technical eval)
  const highAttentionDeals = useMemo(() => {
    return opportunities.filter(
      d => d.value >= 500000 && (d.stage === 'Technical Evaluation' || d.stage === 'Proposal')
    ).slice(0, 4);
  }, [opportunities]);

  // Stream breakdown dynamically from opportunities
  const streamBreakdown = useMemo(() => {
    const map: Record<string, { count: number; total: number }> = {};
    opportunities.forEach(d => {
      if (!map[d.stream]) {
        map[d.stream] = { count: 0, total: 0 };
      }
      map[d.stream].count += 1;
      map[d.stream].total += d.value;
    });

    const streams = Object.keys(map).map(stream => ({
      name: stream,
      count: map[stream].count,
      value: map[stream].total,
      share: totalPipelineValue > 0 ? Math.round((map[stream].total / totalPipelineValue) * 100) : 0,
      color: stream.includes('Rotating') ? 'bg-[#008244]' : stream.includes('Valves') ? 'bg-emerald-500' : stream.includes('Aftermarket') ? 'bg-blue-600' : 'bg-indigo-600'
    }));

    return streams.sort((a, b) => b.value - a.value);
  }, [opportunities, totalPipelineValue]);

  return (
    <div className="space-y-6">
      {/* 1. TOP EXECUTIVE SCORECARD BANNER */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Pipeline */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Live Active Pipeline</span>
            <div className="w-7 h-7 rounded-lg bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">
            {formatCurrency(totalPipelineValue, currency, true)}
          </div>
          <div className="flex items-center justify-between text-xs mt-1 text-slate-500">
            <span>{opportunities.length} Connected Deals</span>
            <span className="font-bold text-[#008244]">2.58x Coverage</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#008244]" />
        </div>

        {/* Weighted Pipeline */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Weighted Forecast</span>
            <div className="w-7 h-7 rounded-lg bg-purple-50 flex items-center justify-center text-purple-700">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-purple-900 mt-2 font-mono">
            {formatCurrency(totalWeightedValue, currency, true)}
          </div>
          <div className="flex items-center justify-between text-xs mt-1 text-slate-500">
            <span>Risk-Adjusted Backlog</span>
            <span className="font-bold text-purple-700">Avg {averageProbability}% Prob</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-purple-600" />
        </div>

        {/* Sales Cycle Velocity */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Avg Cycle Time</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center text-amber-700">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2">
            {kpis.winRate.avgCycleDays} <span className="text-sm font-semibold text-slate-500">Days</span>
          </div>
          <div className="flex items-center justify-between text-xs mt-1 text-slate-500">
            <span>Lead to PO issuance</span>
            <span className="font-semibold text-emerald-700">-6 Days vs 2025</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-500" />
        </div>

        {/* Win Rate */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Tender Win Rate</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center text-blue-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 mt-2 font-mono">
            {kpis.winRate.rate}%
          </div>
          <div className="flex items-center justify-between text-xs mt-1 text-slate-500">
            <span>{kpis.winRate.dealsWon} Won / {kpis.winRate.dealsClosed} Closed</span>
            <span className="font-bold text-blue-700">+{kpis.winRate.yoyGrowth}% YoY</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600" />
        </div>

        {/* POs Booked */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Firm Orders Won</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-[#008244]">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#008244] mt-2 font-mono">
            {formatCurrency(wonDealsValue || kpis.purchaseOrders.bookedValue, currency, true)}
          </div>
          <div className="flex items-center justify-between text-xs mt-1 text-slate-500">
            <span>{wonDealsCount || kpis.purchaseOrders.count} Orders Finalized</span>
            <span className="font-bold text-[#008244]">+{kpis.purchaseOrders.yoyGrowth}% YoY</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-600" />
        </div>
      </div>

      {/* 2. TOOLBAR & VIEW CONTROLS */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* View Mode Toggle Buttons */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 self-start">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                viewMode === 'kanban'
                  ? 'bg-white text-[#008244] shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Kanban Stage Board</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('flow')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                viewMode === 'flow'
                  ? 'bg-white text-[#008244] shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GitFork className="w-3.5 h-3.5" />
              <span>Funnel & Conversion Flow</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('velocity')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                viewMode === 'velocity'
                  ? 'bg-white text-[#008244] shadow-xs border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Velocity & Bottlenecks</span>
            </button>
          </div>

          {/* Quick Metrics & Total Count */}
          <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap">
            <span className="bg-[#EBF8F2] border border-[#A3E3C4] text-[#008244] font-bold px-2 py-0.5 rounded-full text-[10px]">
              DATA CONNECTED
            </span>
            <span className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
              Showing <strong className="text-slate-900">{filteredDeals.length}</strong> of{' '}
              <strong className="text-slate-900">{opportunities.length}</strong> opportunities
            </span>
            <span className="bg-[#EBF8F2] border border-[#A3E3C4] text-[#008244] px-3 py-1.5 rounded-lg font-bold">
              Subtotal: {formatCurrency(filteredDeals.reduce((sum, d) => sum + d.value, 0), currency)}
            </span>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5 pt-2 border-t border-slate-100">
          {/* Live Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search opportunity, customer, OEM, owner..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 pl-8 pr-3 py-1.5 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#008244] focus:ring-1 focus:ring-[#008244]"
            />
          </div>

          {/* Sector Filter */}
          <div>
            <select
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none"
            >
              <option value="All">All Sectors</option>
              <option value="Mining & Minerals">Mining & Minerals</option>
              <option value="Oil & Gas">Oil & Gas</option>
              <option value="Petrochemical">Petrochemical</option>
              <option value="Power & Utilities">Power & Utilities</option>
              <option value="Pulp & Paper">Pulp & Paper</option>
            </select>
          </div>

          {/* Stream Filter */}
          <div>
            <select
              value={streamFilter}
              onChange={(e) => setStreamFilter(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none"
            >
              <option value="All">All Product Streams</option>
              <option value="Rotating Equipment">Rotating Equipment</option>
              <option value="Valves & Instrumentation">Valves & Instrumentation</option>
              <option value="Aftermarket & Spares">Aftermarket & Spares</option>
              <option value="EPC Turnkey Packages">EPC Turnkey Packages</option>
              <option value="Field Services & Overhaul">Field Services & Overhaul</option>
            </select>
          </div>

          {/* Customer Type Filter */}
          <div>
            <select
              value={customerTypeFilter}
              onChange={(e) => setCustomerTypeFilter(e.target.value as any)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none"
            >
              <option value="All">All Customer Types</option>
              <option value="End User">End User (Plant Operator)</option>
              <option value="EPC">EPC Contractor</option>
            </select>
          </div>

          {/* Reset button */}
          <div>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSectorFilter('All');
                setStreamFilter('All');
                setCustomerTypeFilter('All');
                setActiveStageFilter('All');
              }}
              className="w-full px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors border border-slate-200"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* 3. VIEW MODE CONTENT */}

      {/* MODE A: KANBAN STAGE BOARD */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 items-start">
          {STAGES.map((stage, sIdx) => {
            const stageDeals = dealsByStage[stage];
            const stageTotal = stageDeals.reduce((sum, d) => sum + d.value, 0);
            const stageWeighted = stageDeals.reduce((sum, d) => sum + d.weightedValue, 0);
            const stageColor = getStageColor(stage);
            const stageConfig = dynamicFunnel.find(f => f.stage === stage);

            return (
              <div 
                key={stage}
                className="bg-slate-100/90 border border-slate-200 rounded-xl p-3 flex flex-col min-h-[580px]"
              >
                {/* Stage Header */}
                <div className="pb-3 border-b border-slate-200/80 mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${stageColor.dot}`} />
                      <h4 className="text-xs font-black text-slate-900 tracking-tight uppercase">
                        {stage}
                      </h4>
                    </div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-700 border border-slate-200 shadow-2xs">
                      {stageDeals.length}
                    </span>
                  </div>

                  <div className="text-xs font-black text-slate-900 font-mono">
                    {formatCurrency(stageTotal, currency)}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-500 mt-0.5">
                    <span>Weighted: <strong className="text-purple-700 font-bold">{formatCurrency(stageWeighted, currency, true)}</strong></span>
                    {stageConfig && (
                      <span className="text-slate-400">Avg {stageConfig.avgDaysInStage}d</span>
                    )}
                  </div>
                </div>

                {/* Cards Container */}
                <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[750px] pr-1">
                  {stageDeals.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 text-xs italic bg-white/50 rounded-lg border border-dashed border-slate-200">
                      No opportunities in this stage
                    </div>
                  ) : (
                    stageDeals.map((deal) => {
                      const typeBadge = getCustomerTypeBadge(deal.customerType);

                      return (
                        <div
                          key={deal.id}
                          onClick={() => onSelectDeal(deal)}
                          className="bg-white border border-slate-200 hover:border-[#008244] hover:shadow-md rounded-xl p-3.5 cursor-pointer transition-all duration-150 group relative"
                        >
                          {/* Code & Customer Type */}
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] font-mono font-bold text-slate-500">
                              {deal.code}
                            </span>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${typeBadge.bg} ${typeBadge.text}`}>
                              {deal.customerType}
                            </span>
                          </div>

                          {/* Title */}
                          <h5 className="text-xs font-bold text-slate-900 group-hover:text-[#008244] line-clamp-2 transition-colors mb-1">
                            {deal.title}
                          </h5>

                          {/* Customer Name */}
                          <div className="text-[11px] text-slate-600 font-semibold truncate flex items-center gap-1 mb-2">
                            <Building className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{deal.customerName}</span>
                          </div>

                          {/* Principal OEM & Sector tags */}
                          <div className="flex flex-wrap gap-1 mb-2.5">
                            <span className="text-[9px] bg-[#EBF8F2] text-[#008244] font-bold px-1.5 py-0.5 rounded border border-[#A3E3C4]">
                              {deal.principal}
                            </span>
                            <span className="text-[9px] bg-slate-100 text-slate-600 font-medium px-1.5 py-0.5 rounded border border-slate-200">
                              {deal.sector}
                            </span>
                          </div>

                          {/* Contract Value & Probability */}
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                            <div>
                              <div className="text-xs font-black text-slate-900 font-mono">
                                {formatCurrency(deal.value, currency)}
                              </div>
                              <div className="text-[10px] text-purple-700 font-semibold font-mono">
                                W: {formatCurrency(deal.weightedValue, currency, true)}
                              </div>
                            </div>

                            <div className="text-right">
                              <span className="text-xs font-bold text-slate-800">
                                {deal.probability}%
                              </span>
                              <div className="w-12 bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
                                <div 
                                  className="h-full bg-[#008244] rounded-full"
                                  style={{ width: `${deal.probability}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Expected Close & Owner */}
                          <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-slate-50">
                            <span className="flex items-center gap-1 font-mono">
                              <Calendar className="w-3 h-3" />
                              {deal.expectedCloseDate}
                            </span>
                            <span className="truncate max-w-[85px] text-right font-medium text-slate-600">
                              {deal.owner}
                            </span>
                          </div>

                          {/* Quick Stage Transition Buttons */}
                          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between opacity-80 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              title="Move to Previous Stage"
                              disabled={sIdx === 0}
                              onClick={(e) => handleAdvanceStage(e, deal, 'prev')}
                              className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-20 disabled:pointer-events-none transition-colors"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" />
                            </button>

                            <span className="text-[9px] text-[#008244] font-bold hover:underline">
                              Inspect Details
                            </span>

                            <button
                              type="button"
                              title="Advance to Next Stage"
                              disabled={sIdx === STAGES.length - 1}
                              onClick={(e) => handleAdvanceStage(e, deal, 'next')}
                              className="p-1 rounded text-[#008244] hover:text-white hover:bg-[#008244] disabled:opacity-20 disabled:pointer-events-none transition-colors border border-transparent hover:border-[#008244]"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODE B: FUNNEL & CONVERSION FLOW (WITH DIRECT EXPANDABLE CONNECTED OPPORTUNITIES) */}
      {viewMode === 'flow' && (
        <div className="space-y-6">
          {/* Main Visual Funnel Structure */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <GitFork className="w-4 h-4 text-[#008244]" />
                  <span>Pipeline Stage Throughput & Connected Opportunities</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Click any stage below to inspect the connected engineering deals and transition stages
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <span className="px-3 py-1 bg-[#EBF8F2] border border-[#A3E3C4] text-[#008244] rounded-md font-bold">
                  Active In-Funnel: {formatCurrency(totalPipelineValue, currency)}
                </span>
              </div>
            </div>

            {/* Visual Step Down Container */}
            <div className="mt-6 space-y-3">
              {dynamicFunnel.map((item, idx) => {
                const stageDeals = opportunities.filter(d => d.stage === item.stage);
                const stageValue = stageDeals.reduce((sum, d) => sum + d.value, 0);
                const percentOfPipeline = totalPipelineValue > 0 ? Math.round((stageValue / totalPipelineValue) * 100) : 0;
                const widths = ['w-full', 'w-[94%]', 'w-[86%]', 'w-[76%]', 'w-[64%]'];
                const isExpanded = expandedFlowStage === item.stage;

                return (
                  <div key={item.stage} className="flex flex-col items-center">
                    <div 
                      className={`${widths[idx]} bg-slate-50 border ${
                        isExpanded ? 'border-[#008244] ring-2 ring-[#008244]/20 bg-[#F0FDF4]' : 'border-slate-200 hover:border-[#008244]'
                      } rounded-xl p-4 transition-all duration-150 shadow-xs cursor-pointer`}
                      onClick={() => setExpandedFlowStage(isExpanded ? null : item.stage)}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        {/* Stage Info */}
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg bg-[#008244] text-white flex items-center justify-center text-sm font-extrabold shadow-xs">
                            0{idx + 1}
                          </span>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-slate-900">
                                {item.name}
                              </h4>
                              <span className="text-[10px] bg-slate-200 text-slate-800 px-2 py-0.5 rounded-full font-bold">
                                {stageDeals.length} Connected Deals
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5 text-[#008244]" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                              )}
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {STAGE_DESCRIPTIONS[item.stage]}
                            </p>
                          </div>
                        </div>

                        {/* Stage Value & Timing */}
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <div className="text-base font-black text-slate-900 font-mono">
                              {formatCurrency(stageValue, currency)}
                            </div>
                            <div className="text-xs text-slate-500 font-semibold">
                              {percentOfPipeline}% of pipeline
                            </div>
                          </div>

                          <div className="min-w-[105px] text-right pl-4 border-l border-slate-200">
                            <div className="flex items-center justify-end gap-1 text-xs font-bold text-slate-700">
                              <Clock className="w-3.5 h-3.5 text-slate-400" />
                              <span>{item.avgDaysInStage} Days</span>
                            </div>
                            <span className="text-[10px] text-slate-400">Avg Dwell</span>
                          </div>

                          <div className="min-w-[110px] text-right pl-4 border-l border-slate-200">
                            <div className="text-xs font-black text-[#008244]">
                              {item.conversionRate}% Pass
                            </div>
                            <span className="text-[10px] text-slate-400">Progression</span>
                          </div>
                        </div>
                      </div>

                      {/* Conversion Progress Bar */}
                      <div className="mt-3 w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-[#008244] h-full rounded-full transition-all duration-300"
                          style={{ width: `${item.conversionRate}%` }}
                        />
                      </div>

                      {/* CONNECTED OPPORTUNITIES DRAWER INSIDE FUNNEL STAGE */}
                      {isExpanded && (
                        <div 
                          className="mt-4 pt-3.5 border-t border-[#A3E3C4] space-y-2.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-800 flex items-center gap-1.5">
                              <Layers className="w-3.5 h-3.5 text-[#008244]" />
                              Connected Opportunities in {item.stage} ({stageDeals.length}):
                            </span>
                            <span className="text-[11px] text-slate-500">
                              Weighted: <strong className="text-purple-700 font-mono">{formatCurrency(item.weightedValue || 0, currency, true)}</strong>
                            </span>
                          </div>

                          {stageDeals.length === 0 ? (
                            <div className="text-center py-4 text-xs text-slate-400 italic bg-white rounded-lg border border-dashed border-slate-200">
                              No deals currently in this stage.
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
                              {stageDeals.map((deal) => {
                                const typeBadge = getCustomerTypeBadge(deal.customerType);

                                return (
                                  <div
                                    key={deal.id}
                                    onClick={() => onSelectDeal(deal)}
                                    className="bg-white border border-slate-200 hover:border-[#008244] hover:shadow-xs rounded-lg p-3 transition-all cursor-pointer flex flex-col justify-between group"
                                  >
                                    <div>
                                      <div className="flex items-center justify-between mb-1">
                                        <span className="text-[10px] font-mono font-bold text-slate-500">
                                          {deal.code}
                                        </span>
                                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${typeBadge.bg} ${typeBadge.text}`}>
                                          {deal.customerType}
                                        </span>
                                      </div>

                                      <h5 className="text-xs font-bold text-slate-900 group-hover:text-[#008244] line-clamp-1 transition-colors">
                                        {deal.title}
                                      </h5>

                                      <div className="text-[11px] text-slate-600 font-semibold truncate flex items-center gap-1 mt-0.5">
                                        <Building className="w-3 h-3 text-slate-400 shrink-0" />
                                        <span className="truncate">{deal.customerName}</span>
                                      </div>

                                      <div className="flex items-center gap-1.5 mt-1.5">
                                        <span className="text-[9px] bg-[#EBF8F2] text-[#008244] font-bold px-1.5 py-0.5 rounded border border-[#A3E3C4]">
                                          {deal.principal}
                                        </span>
                                        <span className="text-[9px] text-slate-500">
                                          Owner: <strong>{deal.owner}</strong>
                                        </span>
                                      </div>
                                    </div>

                                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
                                      <div>
                                        <div className="text-xs font-black text-slate-900 font-mono">
                                          {formatCurrency(deal.value, currency)}
                                        </div>
                                        <div className="text-[10px] text-purple-700 font-mono font-semibold">
                                          W: {formatCurrency(deal.weightedValue, currency, true)} ({deal.probability}%)
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-1">
                                        <button
                                          type="button"
                                          title="Previous Stage"
                                          disabled={idx === 0}
                                          onClick={(e) => handleAdvanceStage(e, deal, 'prev')}
                                          className="p-1 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-100 disabled:opacity-20 transition-colors"
                                        >
                                          <ArrowLeft className="w-3 h-3" />
                                        </button>
                                        <button
                                          type="button"
                                          title="Next Stage"
                                          disabled={idx === STAGES.length - 1}
                                          onClick={(e) => handleAdvanceStage(e, deal, 'next')}
                                          className="p-1 rounded text-[#008244] hover:bg-[#008244] hover:text-white disabled:opacity-20 transition-colors"
                                        >
                                          <ArrowRight className="w-3 h-3" />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Step Connector */}
                    {idx < dynamicFunnel.length - 1 && (
                      <div className="h-3 flex items-center justify-center my-0.5">
                        <span className="w-0.5 h-3 bg-slate-300" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Strategic High-Value Opportunities Requiring Action */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <h4 className="text-sm font-bold text-slate-900">
                  Critical High-Value Proposals Requiring Commercial Action
                </h4>
              </div>
              <span className="text-xs text-slate-500">Deals &gt; $500k in Evaluation / Proposal</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {highAttentionDeals.map(deal => (
                <div 
                  key={deal.id}
                  onClick={() => onSelectDeal(deal)}
                  className="p-3 bg-amber-50/50 border border-amber-200 rounded-lg flex items-center justify-between hover:bg-amber-100/60 cursor-pointer transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-600">{deal.code}</span>
                      <span className="text-xs font-bold text-slate-900">{deal.title}</span>
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      Client: <strong>{deal.customerName}</strong> · OEM: <strong className="text-[#008244]">{deal.principal}</strong>
                    </div>
                    <div className="text-[11px] text-amber-800 font-semibold mt-1">
                      Action Needed: {deal.nextStep}
                    </div>
                  </div>

                  <div className="text-right pl-3">
                    <div className="text-sm font-black text-slate-900 font-mono">
                      {formatCurrency(deal.value, currency)}
                    </div>
                    <span className="text-[10px] bg-amber-200 text-amber-900 font-bold px-1.5 py-0.5 rounded">
                      {deal.stage}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODE C: VELOCITY & BOTTLENECK DIAGNOSTICS */}
      {viewMode === 'velocity' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Stage Dwell Time & Bottlenecks */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <Clock className="w-4 h-4 text-[#008244]" />
                <h4 className="text-sm font-bold text-slate-900">
                  Stage Dwell Time & Velocity Benchmark
                </h4>
              </div>

              <div className="space-y-3">
                {dynamicFunnel.map(f => {
                  const isBottleneck = f.avgDaysInStage >= 30;

                  return (
                    <div key={f.stage} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-800">{f.name}</span>
                        <div className="flex items-center gap-2">
                          <span className={`font-mono font-bold ${isBottleneck ? 'text-amber-700' : 'text-slate-900'}`}>
                            {f.avgDaysInStage} Days
                          </span>
                          {isBottleneck && (
                            <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-bold">
                              Bottleneck
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${isBottleneck ? 'bg-amber-500' : 'bg-[#008244]'}`}
                          style={{ width: `${Math.min(100, (f.avgDaysInStage / 45) * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
                <strong>Diagnosis:</strong> Technical Evaluation & FEED represents the primary velocity hurdle at <strong>34 days</strong>, primarily driven by multi-stakeholder OEM drawing approvals and factory clearance.
              </div>
            </div>

            {/* Pipeline Distribution by Product Stream dynamically from opportunities */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <Layers className="w-4 h-4 text-purple-700" />
                <h4 className="text-sm font-bold text-slate-900">
                  Pipeline Value by Product Stream ({streamBreakdown.length} Streams)
                </h4>
              </div>

              <div className="space-y-3">
                {streamBreakdown.map(stream => (
                  <div key={stream.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">{stream.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">
                          {formatCurrency(stream.value, currency)}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          ({stream.share}%)
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${stream.color}`}
                        style={{ width: `${stream.share}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
                <strong>Stream Strategy:</strong> Rotating Equipment and Heavy Duty Conveyor Belting account for the largest active tender backlog, with highest margin upside in Aftermarket MRO Spares.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
