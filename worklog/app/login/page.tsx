'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)
  const router = useRouter()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false); return }
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-6"
      style={{ background: 'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(249,115,22,.2) 0%, transparent 70%)' }}>
      <div className="w-full max-w-sm">
        <div className="text-center mb-10">
          <div className="font-display text-7xl text-orange leading-none">⏱</div>
          <div className="font-display text-5xl tracking-widest mt-1">WORKLOG</div>
          <p className="text-muted text-sm mt-2">Delivery Driver Timesheets</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="lbl">Email</label>
            <input type="email" className="inp" placeholder="you@example.com"
              value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div>
            <label className="lbl">Password</label>
            <input type="password" className="inp" placeholder="••••••••"
              value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>

          {error && (
            <div className="bg-danger/10 border border-danger/30 text-danger rounded-xl px-4 py-3 text-sm font-medium">
              {error}
            </div>
          )}

          <button type="submit" className="btn-primary mt-2" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-muted text-xs mt-8">
          Contact your admin to get an account
        </p>
      </div>
    </div>
  )
}
