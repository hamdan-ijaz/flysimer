import { useState } from 'react'
import { useRouter } from 'next/router'
import { Mail, Lock, ShieldCheck, ArrowRight } from 'lucide-react'
import Logo from '../../components/Logo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { AdminAuthApi } from '../../lib/api/resources.js'

export default function AdminLogin() {
  const router = useRouter()
  const { login } = useAuth()
  const redirectTo = typeof router.query.from === 'string' ? router.query.from : '/admin'

  const [step, setStep] = useState('credentials') // credentials | totp
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [challenge, setChallenge] = useState(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleCredentials = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await AdminAuthApi.login({ email, password })
      if (res.data.requires_2fa) {
        setChallenge(res.data.challenge)
        setStep('totp')
      } else {
        login(res.data.token, res.data.user)
        router.push(redirectTo)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleTotp = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await AdminAuthApi.verify2fa({ challenge, code })
      login(res.data.token, res.data.user)
      router.push(redirectTo)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg-primary px-5">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="card-base p-7 md:p-9">
          {step === 'credentials' ? (
            <>
              <h1 className="text-xl font-bold text-text-main">Admin sign in</h1>
              <p className="mt-1.5 text-sm text-text-muted">Restricted area — authorized administrators only.</p>

              <form onSubmit={handleCredentials} className="mt-6 flex flex-col gap-4">
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="input-base !rounded-2xl !pl-11"
                  />
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="input-base !rounded-2xl !pl-11"
                  />
                </div>

                {error && <p className="text-xs text-red-400">{error}</p>}

                <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full disabled:opacity-60">
                  {submitting ? 'Please wait...' : 'Continue'} <ArrowRight size={15} />
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-purple/10 text-purple-bright">
                <ShieldCheck size={20} />
              </div>
              <h1 className="text-xl font-bold text-text-main">Two-factor code</h1>
              <p className="mt-1.5 text-sm text-text-muted">Enter the 6-digit code from your authenticator app.</p>

              <form onSubmit={handleTotp} className="mt-6 flex flex-col gap-4">
                <input
                  required
                  autoFocus
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="input-base !rounded-2xl !pl-4 text-center text-lg tracking-[0.5em]"
                />
                {error && <p className="text-xs text-red-400">{error}</p>}
                <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full disabled:opacity-60">
                  {submitting ? 'Verifying...' : 'Verify & Continue'} <ArrowRight size={15} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
