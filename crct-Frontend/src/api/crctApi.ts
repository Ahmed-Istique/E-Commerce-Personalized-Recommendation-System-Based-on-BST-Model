import axios from 'axios'
import type { RecommendResponse, ExplainResponse, MetricsResponse } from '../types'

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' }
})

// POST /recommend
export const getRecommendations = (
  history: string[],
  region: string,
  top_n: number = 10
): Promise<RecommendResponse> =>
  api.post('/recommend', { history, region, top_n }).then(r => r.data)

// GET /explain
export const getExplain = (
  history: string[],
  region: string
): Promise<ExplainResponse> =>
  api.get('/explain', {
    params: {
      history: history.join(','),
      region
    }
  }).then(r => r.data)

// GET /metrics
export const getMetrics = (): Promise<MetricsResponse> =>
  api.get('/metrics').then(r => r.data)

// GET /health
export const getHealth = () =>
  api.get('/health').then(r => r.data)

// GET /items – fetch product names from backend
export const getItems = (region?: string, limit: number = 100) =>
  api.get('/items', { params: { region, limit } }).then(r => r.data)

export default api