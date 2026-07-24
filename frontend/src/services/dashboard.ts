import api from './api'

export interface KPIData {
  revenue: { label: string; value: number; currency: string; subtitle: string }
  paidOrders: { label: string; value: number; subtitle: string }
  pendingOrders: { label: string; value: number; subtitle: string }
  averageOrderValue: { label: string; value: number; currency: string; subtitle: string }
  topCustomer: { label: string; value: string; totalSpent: number; currency: string; subtitle: string }
  monthlyGrowth: { label: string; value: string; raw: number; subtitle: string; breakdown: Record<string, number> }
}

export interface KPIResponse {
  success: boolean
  timestamp: string
  data: KPIData
}

export const dashboardService = {
  getKPIs() {
    return api.get<KPIResponse>('/dashboard/kpi')
  },
}
