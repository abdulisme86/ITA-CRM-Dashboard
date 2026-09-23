export type CustomerType = 'End User' | 'EPC';

export type DealStage = 
  | 'Qualification'
  | 'Technical Evaluation'
  | 'Proposal'
  | 'Negotiation'
  | 'Won'
  | 'Lost';

export type ProductStream = 
  | 'Rotating Equipment'
  | 'Valves & Instrumentation'
  | 'Aftermarket & Spares'
  | 'EPC Turnkey Packages'
  | 'Field Services & Overhaul';

export type Sector = 
  | 'Oil & Gas'
  | 'Petrochemical'
  | 'Mining & Minerals'
  | 'Power & Utilities'
  | 'Pulp & Paper'
  | 'Renewable & Geothermal';

export interface Principal {
  principal_id: string;
  principal_name: string;
  country: string;
  product_categories: string;
  authorization_status: 'ACTIVE' | 'EXPIRED' | 'PENDING' | string;
  authorization_start: string;
  authorization_end: string;
  territory: string;
  revenue_contribution_pct: number;
  concentration_risk: 'LOW' | 'MEDIUM' | 'HIGH' | string;
  contact_person: string;
  status: 'KATALOG' | 'OTHERS' | string;
  notes?: string;
}

export interface Product {
  product_id: string;
  product_name: string;
  category: string;
  sub_category: string;
  brand: string;
  principal_id: string;
  country_of_origin: string;
  product_type: 'PRODUCT' | 'SOLUTION' | string;
  unit: string;
  standard_price: number; // in IDR as base catalog currency
  standard_margin: number; // percentage, e.g. 25
  lead_time_days: number;
  status: 'ACTIVE' | 'INACTIVE' | 'DISCONTINUED' | string;
}

export interface KPIData {
  revenue: {
    actual: number;
    target: number;
    currency: string;
    achievementRate: number;
    yoyGrowth: number;
    q1: number;
    q2: number;
    q3: number;
    q4Target: number;
  };
  purchaseOrders: {
    bookedValue: number;
    count: number;
    targetValue: number;
    yoyGrowth: number;
    avgDealSize: number;
  };
  pipeline: {
    totalValue: number;
    dealsCount: number;
    coverageRatio: number;
    qualifiedCount: number;
  };
  forecast: {
    weightedValue: number;
    bestCaseValue: number;
    commitValue: number;
    confidenceScore: number;
  };
  winRate: {
    rate: number;
    dealsWon: number;
    dealsClosed: number;
    yoyGrowth: number;
    avgCycleDays: number;
  };
  aftermarket: {
    revenue: number;
    shareOfTotal: number;
    targetShare: number;
    marginRate: number;
    growthYoy: number;
  };
  epc: {
    revenue: number;
    shareOfTotal: number;
    activeContracts: number;
    majorProjectsCount: number;
    growthYoy: number;
  };
  productMix: {
    topStream: string;
    topStreamShare: number;
    streams: { name: ProductStream; share: number; revenue: number }[];
  };
  principalConcentration: {
    topPrincipal: string;
    topPrincipalShare: number;
    status: 'Healthy' | 'Moderate' | 'High Risk';
    principals: { name: string; share: number; country: string }[];
  };
  installedBase: {
    totalUnits: number;
    activeSites: number;
    serviceableUnits: number;
    serviceContractCoverage: number;
  };
}

export interface FunnelStage {
  stage: DealStage;
  name: string;
  dealsCount: number;
  totalValue: number;
  conversionRate: number; // % to next stage
  avgDaysInStage: number;
  weightedValue?: number;
}

export interface MonthlyRevenue {
  month: string;
  shortMonth: string;
  actual: number;
  target: number;
  epcRevenue: number;
  endUserRevenue: number;
  variance: number;
}

export interface StreamRevenue {
  stream: ProductStream;
  revenue: number;
  percentage: number;
  color: string;
  growth: number;
  margin: number;
}

export interface SectorRevenue {
  sector: Sector;
  revenue: number;
  percentage: number;
  epcShare: number;
  endUserShare: number;
  activeOpportunities: number;
}

export interface Customer {
  id: string;
  name: string;
  code: string;
  type: CustomerType;
  sector: Sector;
  location: string;
  totalSpendYTD: number;
  targetSpend: number;
  activeProjectsCount: number;
  relationshipStatus: 'Strategic' | 'Key Account' | 'Growing' | 'New';
  keyContact: string;
  contactRole: string;
  keyPrincipal: string;
  installedUnits: number;
  growthYoY: number;
}

export interface Opportunity {
  id: string;
  code: string;
  title: string;
  customerName: string;
  customerType: CustomerType;
  sector: Sector;
  stream: ProductStream;
  category?: string;
  principal: string;
  stage: DealStage;
  value: number;
  probability: number;
  weightedValue: number;
  expectedCloseDate: string;
  owner: string;
  leadSource: 'EPC Tender' | 'End User MRO' | 'Direct Principal' | 'Expansion Capex';
  description: string;
  nextStep: string;
  riskLevel: 'Low' | 'Medium' | 'High';
}

export interface DashboardData {
  company: {
    name: string;
    tagline: string;
    fiscalYear: string;
    period: string;
    lastUpdated: string;
  };
  kpis: KPIData;
  funnel: FunnelStage[];
  monthlyRevenue: MonthlyRevenue[];
  revenueByStream: StreamRevenue[];
  revenueBySector: SectorRevenue[];
  topCustomers: Customer[];
  topOpportunities: Opportunity[];
  allOpportunities: Opportunity[];
  customersList: Customer[];
  principals: Principal[];
  products: Product[];
}

export type CurrencyMode = 'USD' | 'IDR';
