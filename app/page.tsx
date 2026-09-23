'use client';

import React, { useState, useMemo } from 'react';
import { Sidebar } from '@/components/sidebar';
import { Topbar } from '@/components/topbar';
import { KPICards } from '@/components/kpi-cards';
import { PipelineFunnel } from '@/components/pipeline-funnel';
import { RevenueTargetChart } from '@/components/revenue-target-chart';
import { RevenueByStreamChart } from '@/components/revenue-by-stream-chart';
import { RevenueBySectorChart } from '@/components/revenue-by-sector-chart';
import { TopCustomersOpportunities } from '@/components/top-customers-opportunities';
import { ConsolidatedTable } from '@/components/consolidated-table';
import { DealModal } from '@/components/deal-modal';
import { JsonUploadModal } from '@/components/json-upload-modal';
import { InstalledBaseView } from '@/components/installed-base-view';
import { PrincipalsView } from '@/components/principals-view';
import { ProductsView } from '@/components/products-view';
import { PipelineFunnelView } from '@/components/pipeline-funnel-view';

import defaultDataJson from '@/data/ita-crm-data.json';
import productsDataJson from '@/data/products.json';
import { computeFunnelFromOpportunities } from '@/lib/utils';
import { 
  DashboardData, 
  CurrencyMode, 
  DealStage, 
  Sector, 
  ProductStream, 
  CustomerType, 
  Opportunity,
  Product 
} from '@/types/crm';

export default function DashboardPage() {
  // Master data state initialized lazily
  const [data, setData] = useState<DashboardData>(() => {
    const baseDefault = {
      ...(defaultDataJson as unknown as DashboardData),
      products: productsDataJson as Product[]
    };

    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('ita_custom_crm_data');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.kpis && parsed.funnel) {
            return {
              ...baseDefault,
              ...parsed,
              principals: parsed.principals || (defaultDataJson as any).principals,
              products: parsed.products || (productsDataJson as Product[])
            };
          }
        }
      } catch {
        // fallback
      }
    }
    return baseDefault;
  });

  const [isCustomDataLoaded, setIsCustomDataLoaded] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('ita_custom_crm_data');
        if (saved) {
          const parsed = JSON.parse(saved);
          return !!(parsed.kpis && parsed.funnel);
        }
      } catch {
        // fallback
      }
    }
    return false;
  });

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<string>('overview');

  // Currency & period
  const [currency, setCurrency] = useState<CurrencyMode>('USD');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('YTD');

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedStageFilter, setSelectedStageFilter] = useState<DealStage | 'All'>('All');
  const [selectedSectorFilter, setSelectedSectorFilter] = useState<Sector | 'All'>('All');
  const [selectedStreamFilter, setSelectedStreamFilter] = useState<ProductStream | 'All'>('All');
  const [selectedCustomerTypeFilter, setSelectedCustomerTypeFilter] = useState<CustomerType | 'All'>('All');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');

  // Modal states
  const [selectedDeal, setSelectedDeal] = useState<Opportunity | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);

  const handleApplyCustomJson = (customData: DashboardData) => {
    const mergedData = {
      ...(defaultDataJson as unknown as DashboardData),
      ...customData,
      principals: customData.principals || (defaultDataJson as any).principals,
      products: customData.products || (productsDataJson as Product[])
    };
    setData(mergedData);
    setIsCustomDataLoaded(true);
    try {
      localStorage.setItem('ita_custom_crm_data', JSON.stringify(mergedData));
    } catch {
      // ignore
    }
  };

  const handleResetDefaultData = () => {
    const baseDefault = {
      ...(defaultDataJson as unknown as DashboardData),
      products: productsDataJson as Product[]
    };
    setData(baseDefault);
    setIsCustomDataLoaded(false);
    try {
      localStorage.removeItem('ita_custom_crm_data');
    } catch {
      // ignore
    }
  };

  const handleExportJson = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `ITA_CRM_Data_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Stage update handler for modal
  const handleUpdateDealStage = (dealId: string, newStage: DealStage) => {
    setData(prev => {
      const updatedDeals = prev.allOpportunities.map(d => {
        if (d.id === dealId) {
          const prob = newStage === 'Won' ? 100 : newStage === 'Negotiation' ? 85 : newStage === 'Proposal' ? 60 : newStage === 'Technical Evaluation' ? 70 : 35;
          return {
            ...d,
            stage: newStage,
            probability: prob,
            weightedValue: Math.round((d.value * prob) / 100)
          };
        }
        return d;
      });

      const updatedFunnel = computeFunnelFromOpportunities(updatedDeals, prev.funnel);
      const activeDeals = updatedDeals.filter(d => d.stage !== 'Lost');
      const activeValue = activeDeals.reduce((sum, d) => sum + d.value, 0);
      const weightedValue = activeDeals.reduce((sum, d) => sum + d.weightedValue, 0);
      const wonDeals = updatedDeals.filter(d => d.stage === 'Won');

      return {
        ...prev,
        funnel: updatedFunnel,
        allOpportunities: updatedDeals,
        topOpportunities: updatedDeals.slice(0, 5),
        kpis: {
          ...prev.kpis,
          pipeline: {
            ...prev.kpis.pipeline,
            activeValue,
            weightedValue,
          },
          forecast: {
            ...prev.kpis.forecast,
            weightedValue,
          },
          winRate: {
            ...prev.kpis.winRate,
            dealsWon: wonDeals.length
          }
        }
      };
    });

    if (selectedDeal && selectedDeal.id === dealId) {
      const prob = newStage === 'Won' ? 100 : newStage === 'Negotiation' ? 85 : newStage === 'Proposal' ? 60 : newStage === 'Technical Evaluation' ? 70 : 35;
      setSelectedDeal(prev => prev ? { 
        ...prev, 
        stage: newStage,
        probability: prob,
        weightedValue: Math.round((prev.value * prob) / 100)
      } : null);
    }
  };

  const handleFilterCustomer = (customerName: string) => {
    setSearchQuery(customerName);
    const tableEl = document.getElementById('consolidated-table-section');
    if (tableEl) {
      tableEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleFilterPrincipalInTable = (principalName: string) => {
    setSearchQuery(principalName);
    const tableEl = document.getElementById('consolidated-table-section');
    if (tableEl) {
      tableEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Dynamic Topbar Titles based on active tab
  const { topbarTitle, topbarSubtitle } = useMemo(() => {
    switch (activeTab) {
      case 'principals':
        return {
          topbarTitle: 'Principals & OEM Portfolio',
          topbarSubtitle: 'PT Inovasi Teknik Asia · Authorized Dealerships & Industrial Manufacturer Agreements (Indonesia)'
        };
      case 'products':
        return {
          topbarTitle: 'Products & Solutions Catalog',
          topbarSubtitle: 'PT Inovasi Teknik Asia · Technical Specifications, Standard Pricing & Commercial Margins'
        };
      case 'funnel':
        return {
          topbarTitle: 'Pipeline & Funnel Analytics',
          topbarSubtitle: 'PT Inovasi Teknik Asia · Deal Stages, Stage Durations & Conversion Probabilities'
        };
      case 'revenue':
        return {
          topbarTitle: 'Revenue & Target Breakdown',
          topbarSubtitle: 'PT Inovasi Teknik Asia · Monthly Variance, Streams & Sector Performance'
        };
      case 'customers':
        return {
          topbarTitle: 'Strategic Customers & EPC Accounts',
          topbarSubtitle: 'PT Inovasi Teknik Asia · Key Client Spend, EPC Contractors & Project Footprints'
        };
      case 'installed-base':
        return {
          topbarTitle: 'Installed Base & MRO Asset Fleet',
          topbarSubtitle: 'PT Inovasi Teknik Asia · Operating Sites, Service Contract Coverage & Rotating Machinery'
        };
      case 'opportunities':
        return {
          topbarTitle: 'Deals & Projects Ledger',
          topbarSubtitle: 'PT Inovasi Teknik Asia · Comprehensive Opportunity Pipeline & Stage Tracking'
        };
      default:
        return {
          topbarTitle: 'Executive Overview',
          topbarSubtitle: 'PT Inovasi Teknik Asia · Commercial & Engineering Operations Dashboard'
        };
    }
  }, [activeTab]);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-[#008244] selection:text-white">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currency={currency}
        setCurrency={setCurrency}
        onOpenUpload={() => setIsUploadModalOpen(true)}
        onResetData={handleResetDefaultData}
        onExportData={handleExportJson}
        isCustomDataLoaded={isCustomDataLoaded}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Topbar Header */}
        <Topbar
          title={topbarTitle}
          subtitle={topbarSubtitle}
          selectedPeriod={selectedPeriod}
          setSelectedPeriod={setSelectedPeriod}
          currency={currency}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onOpenUpload={() => setIsUploadModalOpen(true)}
          isCustomDataLoaded={isCustomDataLoaded}
        />

        {/* Dynamic Body Content */}
        <main className="p-6 space-y-6 max-w-[1680px] w-full mx-auto">
          
          {/* TAB: EXECUTIVE OVERVIEW */}
          {(activeTab === 'overview' || activeTab === 'revenue') && (
            <>
              {/* 1. 10 KPI CARDS */}
              <section id="kpi-scorecard-section">
                <KPICards 
                  kpis={data.kpis} 
                  currency={currency} 
                  onSelectPrincipalsTab={() => setActiveTab('principals')}
                  onSelectInstalledBaseTab={() => setActiveTab('installed-base')}
                />
              </section>

              {/* 2 & 3. PIPELINE FUNNEL & REVENUE VS TARGET */}
              <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-5">
                  <PipelineFunnel
                    funnel={data.funnel}
                    opportunities={data.allOpportunities}
                    currency={currency}
                    selectedStageFilter={selectedStageFilter}
                    onSelectStage={(stage) => {
                      setSelectedStageFilter(stage);
                      const tableEl = document.getElementById('consolidated-table-section');
                      if (tableEl) tableEl.scrollIntoView({ behavior: 'smooth' });
                    }}
                    onSelectDeal={(deal) => setSelectedDeal(deal)}
                  />
                </div>

                <div className="xl:col-span-7">
                  <RevenueTargetChart
                    monthlyData={data.monthlyRevenue}
                    currency={currency}
                  />
                </div>
              </section>

              {/* 4 & 5. REVENUE BY STREAM & REVENUE BY SECTOR */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5">
                  <RevenueByStreamChart
                    streamData={data.revenueByStream}
                    currency={currency}
                    selectedStreamFilter={selectedStreamFilter}
                    onSelectStream={(stream) => {
                      setSelectedStreamFilter(stream);
                      const tableEl = document.getElementById('consolidated-table-section');
                      if (tableEl) tableEl.scrollIntoView({ behavior: 'smooth' });
                    }}
                  />
                </div>

                <div className="lg:col-span-7">
                  <RevenueBySectorChart
                    sectorData={data.revenueBySector}
                    currency={currency}
                    selectedSectorFilter={selectedSectorFilter}
                    onSelectSector={(sector) => {
                      setSelectedSectorFilter(sector);
                      const tableEl = document.getElementById('consolidated-table-section');
                      if (tableEl) tableEl.scrollIntoView({ behavior: 'smooth' });
                    }}
                  />
                </div>
              </section>

              {/* 6. TOP 5 CUSTOMERS + TOP 5 OPPORTUNITIES */}
              <section id="top-accounts-section">
                <TopCustomersOpportunities
                  customers={data.topCustomers}
                  opportunities={data.topOpportunities}
                  currency={currency}
                  onSelectDeal={(deal) => setSelectedDeal(deal)}
                  onFilterCustomer={handleFilterCustomer}
                />
              </section>
            </>
          )}

          {/* TAB: PRINCIPALS & OEMS */}
          {activeTab === 'principals' && (
            <PrincipalsView
              principals={data.principals || []}
              currency={currency}
              totalCompanyRevenue={data.kpis.revenue.actual}
              onFilterPrincipalInTable={handleFilterPrincipalInTable}
              onSelectProductsOfBrand={() => {
                setActiveTab('products');
              }}
            />
          )}

          {/* TAB: PRODUCTS & SOLUTIONS */}
          {activeTab === 'products' && (
            <ProductsView
              products={data.products || productsDataJson}
              currency={currency}
              onFilterBrandInTable={handleFilterPrincipalInTable}
            />
          )}

          {/* TAB: PIPELINE & FUNNEL SPECIAL FOCUS */}
          {activeTab === 'funnel' && (
            <PipelineFunnelView
              funnel={data.funnel}
              opportunities={data.allOpportunities}
              kpis={data.kpis}
              currency={currency}
              onSelectDeal={(deal) => setSelectedDeal(deal)}
              onUpdateStage={handleUpdateDealStage}
            />
          )}

          {/* TAB: CUSTOMERS & EPC SPECIAL FOCUS */}
          {activeTab === 'customers' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                  <span className="text-xs text-slate-500 uppercase font-bold">Total Strategic Accounts</span>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{data.customersList.length} Accounts</div>
                  <span className="text-xs text-[#008244] font-bold">+18.2% Total YTD Spend</span>
                </div>
                <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                  <span className="text-xs text-slate-500 uppercase font-bold">EPC Partner Revenue</span>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{data.kpis.epc.shareOfTotal}% Share</div>
                  <span className="text-xs text-indigo-700 font-semibold">14 Active Construction Packages</span>
                </div>
                <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
                  <span className="text-xs text-slate-500 uppercase font-bold">End User MRO Plants</span>
                  <div className="text-2xl font-extrabold text-slate-900 mt-1">{100 - data.kpis.epc.shareOfTotal}% Share</div>
                  <span className="text-xs text-[#008244] font-bold">62 Operating Production Facilities</span>
                </div>
              </div>
              <TopCustomersOpportunities
                customers={data.customersList}
                opportunities={data.topOpportunities}
                currency={currency}
                onSelectDeal={(deal) => setSelectedDeal(deal)}
                onFilterCustomer={handleFilterCustomer}
              />
            </div>
          )}

          {/* TAB: INSTALLED BASE & MRO */}
          {activeTab === 'installed-base' && (
            <InstalledBaseView
              kpis={data.kpis}
              customers={data.customersList}
              currency={currency}
            />
          )}

          {/* 7. CONSOLIDATED TABLE (ALWAYS ACCESSIBLE OR MAIN SECTION) */}
          <section id="consolidated-table-section">
            <ConsolidatedTable
              opportunities={data.allOpportunities}
              currency={currency}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedStageFilter={selectedStageFilter}
              setSelectedStageFilter={setSelectedStageFilter}
              selectedSectorFilter={selectedSectorFilter}
              setSelectedSectorFilter={setSelectedSectorFilter}
              selectedStreamFilter={selectedStreamFilter}
              setSelectedStreamFilter={setSelectedStreamFilter}
              selectedCustomerTypeFilter={selectedCustomerTypeFilter}
              setSelectedCustomerTypeFilter={setSelectedCustomerTypeFilter}
              selectedCategoryFilter={selectedCategoryFilter}
              setSelectedCategoryFilter={setSelectedCategoryFilter}
              onSelectDeal={(deal) => setSelectedDeal(deal)}
            />
          </section>

        </main>
      </div>

      {/* Deal Details Modal */}
      <DealModal
        deal={selectedDeal}
        currency={currency}
        onClose={() => setSelectedDeal(null)}
        onUpdateStage={handleUpdateDealStage}
      />

      {/* JSON Upload Modal */}
      <JsonUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onApplyJson={handleApplyCustomJson}
        onResetDefault={handleResetDefaultData}
        defaultData={data}
      />
    </div>
  );
}
