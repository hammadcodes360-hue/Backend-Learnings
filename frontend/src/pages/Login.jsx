import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Lock, Loader2, ArrowLeft } from 'lucide-react'
import AuthCard from '../components/AuthCard'
import AuthLogo from '../components/AuthLogo'
import SocialButton from '../components/SocialButton'
import InputField from '../components/InputField'
import { useAuth } from '../hooks/useAuth'
import { useAuthContext } from '../context/AuthContext'

export default function Login() {
  const [step, setStep] = useState('email') // 'email' | 'password'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { login: authLogin, loading, error, setError } = useAuth()
  const { login: contextLogin } = useAuthContext()

  const handleEmailSubmit = (e) => {
    e.preventDefault()
    if (!email) {
      setError('Email is required')
      return
    }
    setError('')
    setStep('password')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!password) {
      setError('Password is required')
      return
    }
    try {
      const data = await authLogin(email, password)
      if (data.token) {
        contextLogin(data.token)
      }
    } catch {
      // error handled by hook
    }
  }

  return (
    <AuthCard>
      <AuthLogo />

      <div className="mt-5">
        <h1 className="text-[22px] font-semibold tracking-tight text-axes-textPrimary">
          Welcome to Axes
        </h1>
        <p className="mt-1 text-[15px] text-axes-textSubtitle">
          AI Managed Escrow Payments
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        <SocialButton provider="apple" label="Login with Apple" onClick={() => {}} />
        <SocialButton provider="google" label="Login with Google" onClick={() => {}} />
      </div>

      {step === 'email' ? (
        <form onSubmit={handleEmailSubmit} className="mt-5 space-y-3">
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
            className="flex h-12 w-full items-center justify-center rounded-xl border border-axes-btnBorder bg-axes-btn text-[14px] font-medium text-axes-textPrimary transition-colors duration-200 hover:border-white/20 hover:bg-white/[0.06]"
          >
            Login with email
          </button>
        </form>
      ) : (
        <>
          {/* Email summary + back */}
          <div className="mt-5 flex items-center justify-between">
            <p className="text-[13px] text-axes-textSubtitle truncate">{email}</p>
            <button
              type="button"
              onClick={() => setStep('email')}
              className="flex shrink-0 items-center gap-1 text-[13px] text-axes-textMuted hover:text-axes-accent transition-colors duration-200"
            >
              <ArrowLeft size={14} />
              Change
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-3 space-y-3">
            <InputField
              icon={Lock}
              iconColor="text-axes-textSubtitle"
              label="Password"
              type="password"
              name="password"
              placeholder="enter your password..."
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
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
                'Sign in'
              )}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-center gap-1 text-[13px] text-axes-textMuted">
            <span>Forgot password?</span>
            <Link
              to="/forgot"
              className="font-medium text-axes-textPrimary hover:text-axes-accent transition-colors duration-200"
            >
              Reset it
            </Link>
          </div>
        </>
      )}

      <p className="mt-5 text-center text-[12px] text-axes-textMuted">
        or continue with SAML SSO
      </p>

      <div className="mt-5 flex items-center justify-center gap-1 text-[13px] text-axes-textMuted">
        <span>Don&apos;t have an account?</span>
        <Link
          to="/register"
          className="font-medium text-axes-textPrimary hover:text-axes-accent transition-colors duration-200"
        >
          Sign up
        </Link>
      </div>
    </AuthCard>
  )
}