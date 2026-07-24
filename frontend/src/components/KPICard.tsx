import { type LucideIcon } from 'lucide-react'

interface KPICardProps {
  label: string
  value: string
  subtitle: string
  icon: LucideIcon
  color: string
}

export function KPICard({ label, value, subtitle, icon: Icon, color }: KPICardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-400">{subtitle}</p>
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  )
}
