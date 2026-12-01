export type Region = 'china' | 'usa' | 'japan' | 'india' | 'germany' | 'brazil' | 'uk'

// Single recommended item from backend
export interface RecommendedItem {
  item: string
  score: number
}

// Response from POST /recommend
export interface RecommendResponse {
  recommendations: RecommendedItem[]
  region: Region
  history_used: string[]
}

// Response from GET /explain
export interface ExplainResponse {
  item_names: string[]
  scores: number[]
  region: Region
  history_used: string[]
}

// ----- Metrics from backend (actual structure) -----
export interface ModelDetail {
  roc_auc: number
  pr_auc: number
  logloss: number
  per_region: {
    China: { roc_auc: number; count: number }
    USA: { roc_auc: number; count: number }
  }
}

export interface ClaimAnalysis {
  overall_3_percent_improvement_supported: boolean
  relative_improvement_percent: number
  cross_region_usa_improvement: number
  crct_beats_din_on_usa: boolean
  message: string
}

export interface MetricsResponse {
  DeepFM: ModelDetail;
  DIN: ModelDetail;
  CRCT: ModelDetail;
  CRCT_NoRegion?: ModelDetail;
  claim_analysis: { message: string };
}

// Helper types for charts (derived from MetricsResponse)
export interface ModelMetric {
  model_name: string
  auc: number
  logloss: number
}

export interface RegionalMetric {
  model_name: string
  china_auc: number
  usa_auc: number
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}