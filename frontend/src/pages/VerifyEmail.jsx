import { useState, useRef, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Loader2, CheckCircle } from 'lucide-react'
import AuthCard from '../components/AuthCard'
import AuthLogo from '../components/AuthLogo'
import { useAuth } from '../hooks/useAuth'

export default function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email') || ''

  const [code, setCode] = useState(['', '', '', '', '', ''])
  const [success, setSuccess] = useState(false)
  const [resendTimer, setResendTimer] = useState(60)
  const inputRefs = useRef([])
  const { verifyEmail, resendVerification, loading, error, setError } = useAuth()

  useEffect(() => {
    if (resendTimer <= 0) return
    const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
    return () => clearTimeout(timer)
  }, [resendTimer])

  const handleCodeChange = (index, value) => {
    if (!/^\d*$/.test(value)) return
    const newCode = [...code]
    newCode[index] = value.slice(-1)
    setCode(newCode)
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
    if (error) setError('')
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const newCode = pasted.split('').concat(Array(6).fill('')).slice(0, 6)
    setCode(newCode)
    const nextEmpty = newCode.findIndex((c) => !c)
    inputRefs.current[nextEmpty === -1 ? 5 : nextEmpty]?.focus()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const codeStr = code.join('')
    if (codeStr.length !== 6) {
      setError('Please enter the full 6-digit code')
      return
    }
    try {
      await verifyEmail(email, codeStr)
      setSuccess(true)
    } catch {
      // error handled by hook
    }
  }

  const handleResend = async () => {
    try {
      await resendVerification(email)
      setResendTimer(60)
    } catch {
      // error handled by hook
    }
  }

  return (
    <AuthCard>
      <AuthLogo />

      <div className="mt-5">
        <h1 className="text-[22px] font-semibold tracking-tight text-axes-textPrimary">
          Verify your email
        </h1>
        <p className="mt-1 text-[15px] text-axes-textSubtitle">
          Enter the 6-digit code sent to{' '}
          {email ? (
            <span className="text-axes-textPrimary">{email}</span>
          ) : (
            'your email'
          )}
        </p>
      </div>

      {success ? (
        <div className="mt-6 space-y-5">
          <div className="rounded-xl border border-axes-accent/20 bg-axes-accent/5 p-6 text-center">
            <CheckCircle className="mx-auto mb-3 text-axes-accent" size={32} />
            <p className="text-sm font-medium text-axes-accent">Email verified</p>
            <p className="mt-1 text-[13px] text-axes-textMuted">
              Your email has been verified successfully.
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
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="flex justify-center gap-2.5">
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleCodeChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className="h-12 w-12 rounded-xl border border-axes-btnBorder bg-axes-btn text-center text-[18px] font-semibold text-axes-textPrimary outline-none transition-all duration-200 focus:border-axes-accent/40"
                  aria-label={`Digit ${index + 1}`}
                />
              ))}
            </div>

            {error && (
              <p className="text-center text-xs text-red-400">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center rounded-xl border border-axes-btnBorder bg-axes-btn text-[14px] font-medium text-axes-textPrimary transition-colors duration-200 hover:border-white/20 hover:bg-white/[0.06] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                'Verify'
              )}
            </button>
          </form>

          <div className="mt-4 text-center">
            {resendTimer > 0 ? (
              <p className="text-[13px] text-axes-textMuted">
                Resend code in {resendTimer}s
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="text-[13px] text-axes-accent hover:text-axes-accent/80 transition-colors duration-200"
              >
                Resend code
              </button>
            )}
          </div>

          <div className="mt-4 flex items-center justify-center gap-1 text-[13px] text-axes-textMuted">
            <span>Wrong email?</span>
            <Link
              to="/register"
              className="font-medium text-axes-textPrimary hover:text-axes-accent transition-colors duration-200"
            >
              Sign up again
            </Link>
          </div>
        </>
      )}
    </AuthCard>
  )
}
