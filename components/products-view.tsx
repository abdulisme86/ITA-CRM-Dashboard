'use client';

import React, { useState, useMemo } from 'react';
import { 
  Package, 
  Search, 
  Filter, 
  Layers, 
  Clock, 
  Percent, 
  DollarSign, 
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Globe,
  Tag,
  CheckCircle2,
  Box,
  Cpu,
  Flame
} from 'lucide-react';
import { Product, CurrencyMode } from '@/types/crm';
import { formatProductPrice } from '@/lib/utils';

interface ProductsViewProps {
  products: Product[];
  currency: CurrencyMode;
  onFilterBrandInTable: (brandName: string) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  products = [],
  currency,
  onFilterBrandInTable
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedBrand, setSelectedBrand] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [selectedLeadTime, setSelectedLeadTime] = useState<string>('All');
  const [sortField, setSortField] = useState<'price' | 'margin' | 'leadTime' | 'name'>('price');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');

  // Categories list
  const categories = useMemo(() => {
    const list = Array.from(new Set(products.map(p => p.category))).filter(Boolean);
    return ['All', ...list.sort()];
  }, [products]);

  // Brands list
  const brands = useMemo(() => {
    const list = Array.from(new Set(products.map(p => p.brand))).filter(Boolean);
    return ['All', ...list.sort()];
  }, [products]);

  // KPI calculations
  const totalItems = products.length;
  const solutionsCount = products.filter(p => p.product_type === 'SOLUTION').length;
  const productsCount = totalItems - solutionsCount;
  
  const avgMargin = useMemo(() => {
    if (!products.length) return 0;
    const sum = products.reduce((acc, p) => acc + (p.standard_margin || 0), 0);
    return (sum / products.length).toFixed(1);
  }, [products]);

  const avgLeadTime = useMemo(() => {
    if (!products.length) return 0;
    const sum = products.reduce((acc, p) => acc + (p.lead_time_days || 0), 0);
    return Math.round(sum / products.length);
  }, [products]);

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = 
        !searchQuery ||
        p.product_name.toLowerCase().includes(q) ||
        p.product_id.toLowerCase().includes(q) ||
        p.sub_category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);

      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesBrand = selectedBrand === 'All' || p.brand === selectedBrand;
      const matchesType = selectedType === 'All' || p.product_type === selectedType;
      
      let matchesLeadTime = true;
      if (selectedLeadTime === 'FAST') {
        matchesLeadTime = p.lead_time_days <= 30;
      } else if (selectedLeadTime === 'MEDIUM') {
        matchesLeadTime = p.lead_time_days > 30 && p.lead_time_days <= 60;
      } else if (selectedLeadTime === 'LONG') {
        matchesLeadTime = p.lead_time_days > 60;
      }

      return matchesSearch && matchesCategory && matchesBrand && matchesType && matchesLeadTime;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortField === 'price') {
        comparison = a.standard_price - b.standard_price;
      } else if (sortField === 'margin') {
        comparison = a.standard_margin - b.standard_margin;
      } else if (sortField === 'leadTime') {
        comparison = a.lead_time_days - b.lead_time_days;
      } else if (sortField === 'name') {
        comparison = a.product_name.localeCompare(b.product_name);
      }
      return sortDirection === 'desc' ? -comparison : comparison;
    });
  }, [products, searchQuery, selectedCategory, selectedBrand, selectedType, selectedLeadTime, sortField, sortDirection]);

  const handleSort = (field: 'price' | 'margin' | 'leadTime' | 'name') => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  return (
    <div className="space-y-5">
      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Catalog Items */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Total Catalog Offerings</span>
            <div className="w-8 h-8 rounded-lg bg-[#EBF8F2] flex items-center justify-center text-[#008244] border border-[#A3E3C4]">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {totalItems} <span className="text-xs font-semibold text-slate-500">SKUs</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-1.5">
            <span className="font-bold text-[#008244]">{productsCount} Products</span>
            <span>·</span>
            <span className="font-bold text-purple-700">{solutionsCount} Engineered Systems</span>
          </div>
        </div>

        {/* Card 2: Standard Margin */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Standard Gross Margin</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-200">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {avgMargin}% <span className="text-xs font-semibold text-[#008244]">Average</span>
          </div>
          <div className="mt-2 text-[11px] text-[#008244] font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Target Profitability Range: 20% – 35%</span>
          </div>
        </div>

        {/* Card 3: Average Lead Time */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Average Ex-Factory Delivery</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-200">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {avgLeadTime} <span className="text-xs font-medium text-slate-500">Days</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500">
            Fast-track spares: 30d · Custom engineered: 120d+
          </div>
        </div>

        {/* Card 4: OEM Brand Spread */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Supported OEM Brands</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 border border-indigo-200">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">
            {brands.length - 1} <span className="text-xs font-medium text-slate-500">OEM Manufacturers</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 truncate">
            Sapcon, UWT, RGI, Global Belt, IPA, Servomex...
          </div>
        </div>
      </div>

      {/* Main Products Catalog Card */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        {/* Title and Action bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200 gap-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-[#EBF8F2] flex items-center justify-center text-[#008244]">
                <Package className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">
                Products & Engineered Solutions Directory
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Standard commercial pricelist, lead times, margins, and OEM manufacturer specifications
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 font-semibold">
              Showing {filteredProducts.length} of {products.length} Items
            </span>
          </div>
        </div>

        {/* Multi-Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {/* Search Input */}
          <div className="lg:col-span-2 relative">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Search Product, Model, or SKU
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search level switch, conveyor belt, analyzer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#008244] focus:ring-1 focus:ring-[#008244] font-medium"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Product Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none font-medium"
            >
              {categories.map(c => (
                <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
              ))}
            </select>
          </div>

          {/* Brand Filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              OEM Brand
            </label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none font-medium"
            >
              {brands.map(b => (
                <option key={b} value={b}>{b === 'All' ? 'All Brands' : b}</option>
              ))}
            </select>
          </div>

          {/* Product Type Filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Classification
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none font-medium"
            >
              <option value="All">All Types</option>
              <option value="PRODUCT">Standalone Product</option>
              <option value="SOLUTION">Engineered Solution</option>
            </select>
          </div>

          {/* Lead Time Filter */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Lead Time Cycle
            </label>
            <select
              value={selectedLeadTime}
              onChange={(e) => setSelectedLeadTime(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg px-2.5 py-1.5 focus:border-[#008244] focus:ring-1 focus:ring-[#008244] focus:outline-none font-medium"
            >
              <option value="All">All Lead Times</option>
              <option value="FAST">Fast-Track (≤30 Days)</option>
              <option value="MEDIUM">Standard (31–60 Days)</option>
              <option value="LONG">Engineered (&gt;60 Days)</option>
            </select>
          </div>
        </div>

        {/* Products Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-3.5">Product & Model</th>
                <th className="py-3 px-3">Category & Sub-Category</th>
                <th className="py-3 px-3">OEM Brand & Origin</th>
                <th className="py-3 px-3 text-center">Type</th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('price')}
                    className="flex items-center justify-end gap-1 hover:text-slate-900 ml-auto"
                  >
                    <span>Std. Price ({currency})</span>
                    {sortField === 'price' && (sortDirection === 'desc' ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />)}
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('margin')}
                    className="flex items-center justify-end gap-1 hover:text-slate-900 ml-auto"
                  >
                    <span>Std. Margin</span>
                    {sortField === 'margin' && (sortDirection === 'desc' ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />)}
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('leadTime')}
                    className="flex items-center justify-end gap-1 hover:text-slate-900 ml-auto"
                  >
                    <span>Lead Time</span>
                    {sortField === 'leadTime' && (sortDirection === 'desc' ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />)}
                  </button>
                </th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Filter className="w-6 h-6 text-slate-400" />
                      <span>No products match the selected filters</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('All');
                          setSelectedBrand('All');
                          setSelectedType('All');
                          setSelectedLeadTime('All');
                        }}
                        className="text-xs text-[#008244] font-bold hover:underline"
                      >
                        Reset all filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const isSolution = p.product_type === 'SOLUTION';
                  return (
                    <tr 
                      key={p.product_id}
                      className="hover:bg-[#F0FDF4] transition-colors group"
                    >
                      {/* Name & ID */}
                      <td className="py-3 px-3.5 max-w-[220px]">
                        <div className="flex items-start gap-2">
                          <span className="text-[10px] font-mono text-[#008244] bg-[#EBF8F2] border border-[#A3E3C4] px-1.5 py-0.5 rounded font-bold flex-shrink-0 mt-0.5">
                            {p.product_id}
                          </span>
                          <div className="min-w-0">
                            <div className="font-extrabold text-slate-900 group-hover:text-[#008244] transition-colors truncate">
                              {p.product_name}
                            </div>
                            <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                              <span>Unit:</span>
                              <strong className="text-slate-600 uppercase font-mono">{p.unit}</strong>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category & Sub */}
                      <td className="py-3 px-3 max-w-[200px]">
                        <div className="text-slate-900 font-semibold truncate">
                          {p.category}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          {p.sub_category}
                        </div>
                      </td>

                      {/* Brand & Origin */}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <span>{p.brand}</span>
                          <span className="text-[10px] font-mono text-slate-400">({p.principal_id})</span>
                        </div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Globe className="w-3 h-3 text-slate-400" />
                          <span>{p.country_of_origin}</span>
                        </div>
                      </td>

                      {/* Type Badge */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                          isSolution 
                            ? 'bg-purple-50 text-purple-700 border-purple-200' 
                            : 'bg-[#EBF8F2] text-[#008244] border-[#A3E3C4]'
                        }`}>
                          {isSolution ? <Cpu className="w-3 h-3" /> : <Box className="w-3 h-3" />}
                          {p.product_type}
                        </span>
                      </td>

                      {/* Standard Price */}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="font-extrabold text-slate-900 text-xs font-mono">
                          {formatProductPrice(p.standard_price, currency, false)}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {currency === 'IDR' 
                            ? formatProductPrice(p.standard_price, 'USD', true) + ' eqv' 
                            : formatProductPrice(p.standard_price, 'IDR', true)}
                        </div>
                      </td>

                      {/* Margin % */}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className="inline-flex items-center text-[11px] font-extrabold text-[#008244] bg-[#EBF8F2] px-2 py-0.5 rounded border border-[#A3E3C4]">
                          {p.standard_margin}% GM
                        </span>
                      </td>

                      {/* Lead Time */}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="font-mono text-xs font-bold text-slate-800 flex items-center justify-end gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          <span>{p.lead_time_days} Days</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {p.lead_time_days <= 30 ? 'Fast Delivery' : p.lead_time_days <= 60 ? 'Standard' : 'Engineered'}
                        </div>
                      </td>

                      {/* Trace Deals */}
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onFilterBrandInTable(p.brand)}
                          className="px-2.5 py-1 text-[11px] font-bold text-[#008244] hover:text-white bg-[#EBF8F2] hover:bg-[#008244] border border-[#A3E3C4] hover:border-[#008244] rounded-md transition-all shadow-2xs inline-flex items-center gap-1"
                          title={`Find pipeline deals with ${p.brand}`}
                        >
                          <span>Deals</span>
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

        {/* Footer info note */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-500 gap-2 border-t border-slate-200">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#008244]" />
            <span>Prices are ex-works / FOB based on standard factory configuration. Margins calibrated for Indonesian tender bidding.</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Click &apos;Deals&apos; to view related pipeline proposals in the ledger
          </div>
        </div>
      </div>
    </div>
  );
};
