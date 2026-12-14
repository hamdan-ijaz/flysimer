import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import Seo from '../components/Seo.jsx'
import { Mail, Lock, User, ArrowRight, ShieldCheck } from 'lucide-react'
import Logo from '../components/Logo.jsx'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { AuthApi } from '../lib/api/resources.js'

export default function Login() {
  const router = useRouter()
  const [mode, setMode] = useState('login') // login | signup | verify

  // router.query is empty on the initial render (not yet parsed from the URL),
  // so the ?mode=signup deep link has to be applied once the router is ready.
  useEffect(() => {
    if (router.isReady && router.query.mode === 'signup') setMode('signup')
  }, [router.isReady, router.query.mode])
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [otp, setOtp] = useState('')
  const [pendingEmail, setPendingEmail] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { login } = useAuth()
  const redirectTo = typeof router.query.from === 'string' ? router.query.from : '/'

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleGoogleCredential = async (credential) => {
    setError('')
    setSubmitting(true)
    try {
      const res = await AuthApi.google(credential)
      login(res.data.token, res.data.user)
      router.push(redirectTo)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await AuthApi.login({ email: form.email, password: form.password })
      login(res.data.token, res.data.user)
      router.push(redirectTo)
    } catch (err) {
      if (err.body?.code === 'email_not_verified') {
        setPendingEmail(form.email)
        setMode('verify')
        setInfo('Please verify your email — enter the code we sent you.')
      } else {
        setError(err.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.password_confirmation) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      const res = await AuthApi.register(form)
      setPendingEmail(res.data.email)
      setMode('verify')
      setInfo('Account created — enter the 6-digit code we sent to your email to verify it.')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await AuthApi.verifyOtp({ email: pendingEmail, otp })
      login(res.data.token, res.data.user)
      router.push(redirectTo)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const resendOtp = async () => {
    setError('')
    setInfo('')
    try {
      await AuthApi.resendOtp({ email: pendingEmail })
      setInfo('A new code has been sent.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="relative flex min-h-[calc(100vh-77px)] items-center justify-center overflow-hidden py-16">
      <Seo title="Login" path="/login" />
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-gradient-radial opacity-25 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-purple/10 blur-3xl" />

      <div className="relative w-full max-w-md px-5">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="card-base p-7 md:p-9">
          {mode !== 'verify' && (
            <div className="mb-7 flex rounded-full border border-border bg-white/5 p-1">
              <button
                onClick={() => { setMode('login'); setError('') }}
                className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition-all duration-300 ${
                  mode === 'login' ? 'bg-brand-gradient text-white' : 'text-text-secondary'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => { setMode('signup'); setError('') }}
                className={`flex-1 rounded-full py-2.5 text-sm font-semibold transition-all duration-300 ${
                  mode === 'signup' ? 'bg-brand-gradient text-white' : 'text-text-secondary'
                }`}
              >
                Sign Up
              </button>
            </div>
          )}

          {mode === 'verify' ? (
            <>
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-purple/10 text-purple-bright">
                <ShieldCheck size={20} />
              </div>
              <h1 className="text-xl font-bold text-text-main">Verify your email</h1>
              <p className="mt-1.5 text-sm text-text-muted">
                Enter the 6-digit code sent to <span className="text-text-secondary">{pendingEmail}</span>.
              </p>

              <form onSubmit={handleVerify} className="mt-6 flex flex-col gap-4">
                <input
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="input-base !rounded-2xl !pl-4 text-center text-lg tracking-[0.5em]"
                />
                {info && <p className="text-xs text-purple-bright">{info}</p>}
                {error && <p className="text-xs text-red-400">{error}</p>}
                <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full disabled:opacity-60">
                  {submitting ? 'Verifying...' : 'Verify & Continue'} <ArrowRight size={15} />
                </button>
                <button type="button" onClick={resendOtp} className="text-xs font-medium text-purple-bright hover:text-white">
                  Resend code
                </button>
              </form>
            </>
          ) : (
            <>
              <h1 className="text-xl font-bold text-text-main">
                {mode === 'login' ? 'Welcome back' : 'Create your account'}
              </h1>
              <p className="mt-1.5 text-sm text-text-muted">
                {mode === 'login' ? 'Log in to manage your eSIM plans.' : 'Sign up to start staying connected worldwide.'}
              </p>

              <div className="mt-6">
                <GoogleSignInButton onCredential={handleGoogleCredential} />
              </div>

              <div className="my-6 flex items-center gap-3">
                <div className="h-px flex-1 bg-border" />
                <span className="text-[11px] text-text-muted">OR</span>
                <div className="h-px flex-1 bg-border" />
              </div>

              <form onSubmit={mode === 'login' ? handleLogin : handleSignup} className="flex flex-col gap-4">
                {mode === 'signup' && (
                  <div className="relative">
                    <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      required
                      value={form.name}
                      onChange={update('name')}
                      placeholder="Full name"
                      className="input-base !rounded-2xl !pl-11"
                    />
                  </div>
                )}
                <div className="relative">
                  <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={update('email')}
                    placeholder="Email address"
                    className="input-base !rounded-2xl !pl-11"
                  />
                </div>
                <div className="relative">
                  <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={form.password}
                    onChange={update('password')}
                    placeholder="Password"
                    className="input-base !rounded-2xl !pl-11"
                  />
                </div>
                {mode === 'signup' && (
                  <div className="relative">
                    <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={form.password_confirmation}
                      onChange={update('password_confirmation')}
                      placeholder="Confirm password"
                      className="input-base !rounded-2xl !pl-11"
                    />
                  </div>
                )}

                {error && <p className="text-xs text-red-400">{error}</p>}

                <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full disabled:opacity-60">
                  {submitting ? 'Please wait...' : mode === 'login' ? 'Login' : 'Create Account'} <ArrowRight size={15} />
                </button>
              </form>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-text-muted">
          By continuing you agree to Flysimer&apos;s{' '}
          <Link href="/faq" className="text-text-secondary underline underline-offset-2 hover:text-text-main">
            Terms &amp; Privacy Policy
          </Link>
          .
        </p>
      </div>
    </section>
  )
}
