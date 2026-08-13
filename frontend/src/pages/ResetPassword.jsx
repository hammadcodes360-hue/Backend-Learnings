import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Lock, Loader2, CheckCircle } from 'lucide-react'
import AuthCard from '../components/AuthCard'
import AuthLogo from '../components/AuthLogo'
import InputField from '../components/InputField'
import { useAuth } from '../hooks/useAuth'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''

  const [form, setForm] = useState({ password: '', confirmPassword: '' })
  const [success, setSuccess] = useState(false)
  const { resetPassword, loading, error, setError } = useAuth()

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }
    try {
      await resetPassword(token, form.password)
      setSuccess(true)
    } catch {
      // error handled by hook
    }
  }

  return (
    <AuthCard>
      <AuthLogo />

      <div className="mt-5">
        <h1 className="text-[22px] font-semibold tracking-tight text-axes-textPrimary">
          Set new password
        </h1>
        <p className="mt-1 text-[15px] text-axes-textSubtitle">
          Enter your new password below
        </p>
      </div>

      {success ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-xl border border-axes-accent/20 bg-axes-accent/5 p-6 text-center">
            <CheckCircle className="mx-auto mb-3 text-axes-accent" size={32} />
            <p className="text-sm font-medium text-axes-accent">Password reset successful</p>
            <p className="mt-1 text-[13px] text-axes-textMuted">
              Your password has been updated. You can now sign in.
            </p>
          </div>
          <Link
            to="/login"
            className="flex items-center justify-center text-[13px] text-axes-textMuted hover:text-axes-accent transition-colors duration-200"
          >
            Back to sign in
          </Link>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="mt-6 space-y-3">
            <InputField
              icon={Lock}
              iconColor="text-axes-textSubtitle"
              label="New Password"
              type="password"
              name="password"
              placeholder="enter new password..."
              value={form.password}
              onChange={handleChange}
              error={error === 'Password is required' ? error : ''}
            />
            <InputField
              icon={Lock}
              iconColor="text-axes-textSubtitle"
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              placeholder="confirm new password..."
              value={form.confirmPassword}
              onChange={handleChange}
              error={error === 'Passwords do not match' ? error : ''}
            />

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center rounded-xl border border-axes-btnBorder bg-axes-btn text-[14px] font-medium text-axes-textPrimary transition-colors duration-200 hover:border-white/20 hover:bg-white/[0.06] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                'Reset password'
              )}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-1 text-[13px] text-axes-textMuted">
            <span>Remember your password?</span>
            <Link
              to="/login"
              className="font-medium text-axes-textPrimary hover:text-axes-accent transition-colors duration-200"
            >
              Sign in
            </Link>
          </div>
        </>
      )}
    </AuthCard>
  )
}
