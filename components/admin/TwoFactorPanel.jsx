import { useState } from 'react'
import dynamic from 'next/dynamic'
import { ShieldCheck, ShieldOff } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { AdminAuthApi } from '../../lib/api/resources.js'

// Canvas-drawing, no SSR value - same reasoning as the eSIM QR on the
// checkout success page.
const QRCodeSVG = dynamic(() => import('qrcode.react').then((m) => m.QRCodeSVG), { ssr: false })

export default function TwoFactorPanel() {
  const { user, setUser } = useAuth()
  const [setup, setSetup] = useState(null) // { secret, otpauth_url }
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const enabled = !!user?.two_factor_enabled

  const startSetup = async () => {
    setError('')
    setInfo('')
    setSubmitting(true)
    try {
      const res = await AdminAuthApi.setup2fa()
      setSetup(res.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const confirmSetup = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await AdminAuthApi.confirm2fa(code)
      setSetup(null)
      setCode('')
      setInfo('Two-factor authentication is now enabled.')
      setUser?.((u) => (u ? { ...u, two_factor_enabled: true } : u))
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const disable = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await AdminAuthApi.disable2fa(password)
      setPassword('')
      setInfo('Two-factor authentication has been disabled.')
      setUser?.((u) => (u ? { ...u, two_factor_enabled: false } : u))
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card-base mt-6 p-5">
      <div className="flex items-center gap-3">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-full ${
            enabled ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-text-muted'
          }`}
        >
          {enabled ? <ShieldCheck size={19} /> : <ShieldOff size={19} />}
        </div>
        <div>
          <p className="font-semibold text-text-main">Two-factor authentication</p>
          <p className="text-xs text-text-muted">
            {enabled ? 'Enabled — a code is required on every admin login.' : 'Not enabled on your account yet.'}
          </p>
        </div>
      </div>

      {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
      {info && <p className="mt-3 text-xs text-green-400">{info}</p>}

      {!enabled && !setup && (
        <button onClick={startSetup} disabled={submitting} className="btn-primary mt-4 disabled:opacity-60">
          Set up 2FA
        </button>
      )}

      {!enabled && setup && (
        <form onSubmit={confirmSetup} className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="rounded-2xl bg-white p-3">
            <QRCodeSVG value={setup.otpauth_url} size={150} />
          </div>
          <div className="flex-1">
            <p className="text-xs text-amber-400">
              If you already have a FLYSIMER entry in your app from an earlier attempt, delete it first — this is a
              new code and re-clicking &quot;Set up 2FA&quot; always replaces the old one, so an unscanned old entry
              will never match again.
            </p>
            <p className="mt-2 text-xs text-text-muted">
              Scan with Google Authenticator, Authy, or 1Password. Can&apos;t scan? Enter this key manually:
            </p>
            <p className="mt-1 break-all rounded-lg bg-white/5 px-2.5 py-1.5 font-mono text-xs text-text-main">
              {setup.secret}
            </p>
            <input
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="input-base !rounded-2xl mt-3 max-w-[160px] text-center tracking-[0.4em]"
            />
            <button type="submit" disabled={submitting} className="btn-primary mt-3 block disabled:opacity-60">
              Confirm & enable
            </button>
          </div>
        </form>
      )}

      {enabled && (
        <form onSubmit={disable} className="mt-4 flex flex-wrap items-center gap-3">
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Confirm password to disable"
            className="input-base !rounded-2xl max-w-[260px]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full border border-red-400/40 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-400/10 disabled:opacity-60"
          >
            Disable 2FA
          </button>
        </form>
      )}
    </div>
  )
}
