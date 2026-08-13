import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Lock, User, Loader2 } from 'lucide-react'
import AuthCard from '../components/AuthCard'
import AuthLogo from '../components/AuthLogo'
import SocialButton from '../components/SocialButton'
import InputField from '../components/InputField'
import { useAuth } from '../hooks/useAuth'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [success, setSuccess] = useState(false)
  const { register, loading, error, setError } = useAuth()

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
      await register(form.name, form.email, form.password)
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
          Create your Axes account
        </h1>
        <p className="mt-1 text-[15px] text-axes-textSubtitle">
          AI Managed Escrow Payments
        </p>
      </div>

      {success && (
        <div className="mt-4 rounded-xl border border-axes-accent/20 bg-axes-accent/5 p-4 text-center">
          <p className="text-sm text-axes-accent">Account created! You can now sign in.</p>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-3">
        <SocialButton provider="apple" label="Sign up with Apple" onClick={() => {}} />
        <SocialButton provider="google" label="Sign up with Google" onClick={() => {}} />
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-3">
        <InputField
          icon={User}
          iconColor="text-axes-textSubtitle"
          label="Full Name"
          type="text"
          name="name"
          placeholder="enter your full name..."
          value={form.name}
          onChange={handleChange}
          error={error === 'Name is required' ? error : ''}
        />
        <InputField
          icon={Mail}
          iconColor="text-axes-accent"
          label="Email"
          type="email"
          name="email"
          placeholder="enter your email address..."
          value={form.email}
          onChange={handleChange}
          error={error === 'Email is required' ? error : ''}
        />
        <InputField
          icon={Lock}
          iconColor="text-axes-textSubtitle"
          label="Password"
          type="password"
          name="password"
          placeholder="create a password..."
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
          placeholder="confirm your password..."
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
            'Create account'
          )}
        </button>
      </form>

      <p className="mt-5 text-center text-[12px] text-axes-textMuted">
        or continue with SAML SSO
      </p>

      <div className="mt-5 flex items-center justify-center gap-1 text-[13px] text-axes-textMuted">
        <span>Already have an account?</span>
        <Link
          to="/login"
          className="font-medium text-axes-textPrimary hover:text-axes-accent transition-colors duration-200"
        >
          Sign in
        </Link>
      </div>
    </AuthCard>
  )
}
