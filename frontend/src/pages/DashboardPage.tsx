import { useEffect, useState } from 'react'
import { DollarSign, ShoppingCart, TrendingUp, User, Percent } from 'lucide-react'
import { dashboardService, type KPIData } from '@/services/dashboard'
import { KPICard } from '@/components/KPICard'
import { MonthlyChart } from '@/components/MonthlyChart'

export function DashboardPage() {
  const [data, setData] = useState<KPIData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    dashboardService.getKPIs()
      .then((res) => setData(res.data.data))
      .catch(() => setError('Failed to load dashboard data. Make sure the backend server is running.'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-8 w-8 text-primary-600" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-sm text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
            <ShoppingCart className="h-6 w-6 text-red-600" />
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">Connection Error</h2>
          <p className="text-sm text-gray-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!data) return null

  const fmt = (n: number) => `$${n.toLocaleString()}`
  const growthColor = data.monthlyGrowth.raw >= 0 ? 'text-green-600' : 'text-red-600'
  const growthIcon = data.monthlyGrowth.raw >= 0 ? '▲' : '▼'

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">K</span>
            </div>
            <span className="font-semibold text-gray-900">Karobar 365</span>
          </div>
          <p className="text-xs text-gray-400">Dashboard</p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Your business at a glance</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard
            label={data.revenue.label}
            value={fmt(data.revenue.value)}
            subtitle={data.revenue.subtitle}
            icon={DollarSign}
            color="text-green-600 bg-green-50"
          />
          <KPICard
            label={data.paidOrders.label}
            value={data.paidOrders.value.toString()}
            subtitle={data.paidOrders.subtitle}
            icon={ShoppingCart}
            color="text-blue-600 bg-blue-50"
          />
          <KPICard
            label={data.pendingOrders.label}
            value={data.pendingOrders.value.toString()}
            subtitle={data.pendingOrders.subtitle}
            icon={ShoppingCart}
            color="text-yellow-600 bg-yellow-50"
          />
          <KPICard
            label={data.averageOrderValue.label}
            value={fmt(data.averageOrderValue.value)}
            subtitle={data.averageOrderValue.subtitle}
            icon={TrendingUp}
            color="text-purple-600 bg-purple-50"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Top Customer</h3>
            <div className="flex items-center gap-4 mt-4">
              <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                <User className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{data.topCustomer.value}</p>
                <p className="text-sm text-gray-500">{fmt(data.topCustomer.totalSpent)} lifetime revenue</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Monthly Revenue Growth</h3>
            <div className="flex items-center gap-3 mt-4">
              <Percent className={`h-8 w-8 ${growthColor}`} />
              <div>
                <p className={`text-2xl font-bold ${growthColor}`}>
                  {growthIcon} {data.monthlyGrowth.value}
                </p>
                <p className="text-sm text-gray-500">{data.monthlyGrowth.subtitle}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Breakdown by Month</h3>
          <MonthlyChart data={data.monthlyGrowth.breakdown} />
        </div>
      </main>
    </div>
  )
}
