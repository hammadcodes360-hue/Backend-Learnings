import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Loader2, CheckCircle } from 'lucide-react'
import AuthCard from '../components/AuthCard'
import AuthLogo from '../components/AuthLogo'
import InputField from '../components/InputField'
import { useAuth } from '../hooks/useAuth'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const { forgotPassword, loading, error, setError } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await forgotPassword(email)
      setSent(true)
    } catch {
      // error handled by hook
    }
  }

  return (
    <AuthCard>
      <AuthLogo />

      <div className="mt-5">
        <h1 className="text-[22px] font-semibold tracking-tight text-axes-textPrimary">
          Reset your password
        </h1>
        <p className="mt-1 text-[15px] text-axes-textSubtitle">
          Enter your email to receive a reset link
        </p>
      </div>

      {sent ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-xl border border-axes-accent/20 bg-axes-accent/5 p-6 text-center">
            <CheckCircle className="mx-auto mb-3 text-axes-accent" size={32} />
            <p className="text-sm font-medium text-axes-accent">Check your inbox</p>
            <p className="mt-1 text-[13px] text-axes-textMuted">
              We sent a password reset link to<br />
              <span className="text-axes-textPrimary">{email}</span>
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
              icon={Mail}
              iconColor="text-axes-accent"
              label="Email"
              type="email"
              name="email"
              placeholder="enter your email address..."
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError('')
              }}
              error={error}
            />

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center rounded-xl border border-axes-btnBorder bg-axes-btn text-[14px] font-medium text-axes-textPrimary transition-colors duration-200 hover:border-white/20 hover:bg-white/[0.06] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                'Send reset link'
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
