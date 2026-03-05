'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import BottomNav from '@/components/ui/BottomNav'

export default function AccountPage() {
  const [password, setPassword]   = useState('')
  const [confirm,  setConfirm]    = useState('')
  const [error,    setError]      = useState('')
  const [success,  setSuccess]    = useState('')
  const [loading,  setLoading]    = useState(false)

  async function handleChange(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setSuccess('')
    if (password.length < 8)    return setError('Password must be at least 8 characters.')
    if (password !== confirm)   return setError("Passwords don't match.")
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password })
    if (error) { setError(error.message); setLoading(false); return }
    setSuccess('Password updated successfully!')
    setPassword(''); setConfirm('')
    setLoading(false)
  }

  return (
    <div className="page-shell pb-24">
      <div className="hdr">
        <div>
          <p className="font-display text-2xl tracking-wide">ACCOUNT</p>
          <p className="text-muted text-sm">Manage your account</p>
        </div>
      </div>

      <div className="px-5">
        <div className="card mb-4">
          <p className="text-muted text-xs font-bold uppercase tracking-wider mb-4">Change Password</p>
          <form onSubmit={handleChange} className="flex flex-col gap-4">
            <div>
              <label className="lbl">New Password</label>
              <input type="password" className="inp" placeholder="Min. 8 characters"
                value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
            </div>
            <div>
              <label className="lbl">Confirm New Password</label>
              <input type="password" className="inp" placeholder="Repeat password"
                value={confirm} onChange={e => setConfirm(e.target.value)} required />
            </div>
            {error   && <div className="bg-danger/10 border border-danger/30 text-danger rounded-xl px-4 py-3 text-sm">{error}</div>}
            {success && <div className="bg-success/10 border border-success/30 text-success rounded-xl px-4 py-3 text-sm">{success}</div>}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Updating…' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      <BottomNav role="employee" />
    </div>
  )
}
