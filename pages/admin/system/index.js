import { useEffect, useState } from 'react'
import { Wallet, RefreshCw, Globe2, Compass } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import TwoFactorPanel from '../../../components/admin/TwoFactorPanel.jsx'
import { AdminApi } from '../../../lib/api/resources.js'
import { toDollars } from '../../../lib/api/client.js'

const THRESHOLD_CENTS = 5000

function SyncButton({ icon: Icon, label, description, onRun }) {
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleClick = async () => {
    setRunning(true)
    setError('')
    setResult(null)
    try {
      const res = await onRun()
      setResult(res.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="card-base p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple/10 text-purple-bright">
          <Icon size={18} />
        </div>
        <div>
          <p className="font-semibold text-text-main">{label}</p>
          <p className="text-xs text-text-muted">{description}</p>
        </div>
      </div>
      <button
        onClick={handleClick}
        disabled={running}
        className="btn-primary mt-4 w-full justify-center disabled:opacity-60"
      >
        <RefreshCw size={15} className={running ? 'animate-spin' : ''} />
        {running ? 'Running...' : 'Run Now'}
      </button>
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
      {result && (
        <p className="mt-2 text-xs text-green-400">{JSON.stringify(result)}</p>
      )}
    </div>
  )
}

export default function AdminSystem() {
  const [wallet, setWallet] = useState(null)
  const [error, setError] = useState('')

  const loadWallet = () => {
    AdminApi.walletGet()
      .then((res) => setWallet(res.data))
      .catch((err) => setError(err.message))
  }

  useEffect(loadWallet, [])

  const low = wallet?.balance_cents != null && wallet.balance_cents < THRESHOLD_CENTS

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-text-main">System</h1>
      <p className="mt-1 text-sm text-text-muted">TripoSim provider wallet and manual catalog sync.</p>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="card-base mt-6 flex items-center gap-4 p-5">
        <div className={`flex h-11 w-11 items-center justify-center rounded-full ${low ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
          <Wallet size={19} />
        </div>
        <div>
          <p className="text-xs text-text-muted">TripoSim Wallet Balance</p>
          <p className="mt-0.5 text-xl font-bold text-text-main">
            {wallet?.balance_cents != null ? `$${toDollars(wallet.balance_cents)}` : '—'}
          </p>
          {wallet?.last_synced_at && (
            <p className="mt-0.5 text-xs text-text-muted">
              Last checked {new Date(wallet.last_synced_at).toLocaleString()}
            </p>
          )}
        </div>
        {low && (
          <span className="ml-auto rounded-full bg-red-500/10 px-3 py-1 text-xs font-medium text-red-400">
            Low balance
          </span>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SyncButton
          icon={RefreshCw}
          label="Sync Packages"
          description="Refresh local-country packages from TripoSim (daily at 3am)."
          onRun={AdminApi.syncPackages}
        />
        <SyncButton
          icon={Globe2}
          label="Sync Regional/Global"
          description="Refresh regional and global multi-country packages."
          onRun={AdminApi.syncRegionalPackages}
        />
        <SyncButton
          icon={Compass}
          label="Discover Countries"
          description="Probe TripoSim for newly-supported countries."
          onRun={AdminApi.discoverCountries}
        />
      </div>

      <div className="mt-4">
        <button
          onClick={async () => {
            await AdminApi.checkWallet()
            loadWallet()
          }}
          className="text-sm font-medium text-purple-bright hover:text-white"
        >
          Refresh wallet balance now
        </button>
      </div>

      <TwoFactorPanel />
    </AdminLayout>
  )
}
