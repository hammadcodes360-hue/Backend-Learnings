import { LogOut } from 'lucide-react'
import { useAuthContext } from '../context/AuthContext'

export default function Dashboard() {
  const { user, logout } = useAuthContext()

  return (
    <div className="w-full max-w-[440px] rounded-2xl border border-axes-border bg-axes-card p-8 sm:p-10">
      <h1 className="text-[22px] font-semibold tracking-tight text-axes-textPrimary">
        Welcome, {user?.name || 'User'}
      </h1>
      <p className="mt-1 text-[15px] text-axes-textSubtitle">
        You are logged in as {user?.email}
      </p>

      <div className="mt-6 rounded-xl border border-axes-btnBorder bg-axes-btn p-4">
        <p className="text-[13px] text-axes-textMuted">Access Token</p>
        <p className="mt-1 break-all text-[12px] text-axes-textPrimary font-mono">
          {localStorage.getItem('accessToken')?.slice(0, 50)}...
        </p>
      </div>

      <button
        onClick={logout}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-axes-btnBorder bg-axes-btn text-[14px] font-medium text-axes-textPrimary transition-colors duration-200 hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
      >
        <LogOut size={18} />
        Logout
      </button>
    </div>
  )
}
