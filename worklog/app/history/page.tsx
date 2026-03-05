import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BottomNav from '@/components/ui/BottomNav'

function weekStart(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00')
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d.toISOString().split('T')[0]
}

function fmtDate(d: string) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' })
}

export default async function HistoryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('full_name, role').eq('id', user.id).single()
  if (profile?.role === 'admin') redirect('/admin')

  const { data: shifts } = await supabase
    .from('shifts')
    .select('*')
    .eq('user_id', user.id)
    .order('date', { ascending: false })

  // Group by week
  const byWeek: Record<string, { work: number; heavy: number; days: Record<string, unknown>[] }> = {}
  for (const s of (shifts || [])) {
    const w = weekStart(s.date)
    if (!byWeek[w]) byWeek[w] = { work: 0, heavy: 0, days: [] }
    byWeek[w].work  += s.hours_worked || 0
    byWeek[w].heavy += s.heavy_lifts || 0
    byWeek[w].days.push(s)
  }
  const weeks = Object.entries(byWeek).sort((a, b) => b[0].localeCompare(a[0]))

  // This week stats
  const thisWeek = weekStart(new Date().toISOString().split('T')[0])
  const tw = byWeek[thisWeek]

  return (
    <div className="page-shell pb-24">
      <div className="hdr">
        <div>
          <p className="font-display text-2xl tracking-wide">MY HOURS</p>
          <p className="text-muted text-sm">Weekly summary</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-orange flex items-center justify-center font-extrabold text-sm text-white">
          {profile?.full_name?.split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
        </div>
      </div>

      {/* This week summary */}
      {tw && (
        <div className="mx-5 mb-5 card border-orange/30">
          <p className="text-muted text-xs font-bold uppercase tracking-wider mb-3">This Week</p>
          <div className="flex gap-3">
            <div className="stat-card"><div className="stat-num">{(tw.work + tw.heavy).toFixed(1)}</div><div className="stat-lbl">Total Paid</div></div>
            <div className="stat-card"><div className="stat-num">{tw.work.toFixed(1)}</div><div className="stat-lbl">Worked</div></div>
            <div className="stat-card"><div className="stat-num">{tw.heavy}</div><div className="stat-lbl">Heavy Lifts</div></div>
          </div>
        </div>
      )}

      <p className="sec-title">All Weeks</p>

      {weeks.length === 0 && (
        <p className="text-center text-muted text-sm py-10">No shifts logged yet.</p>
      )}

      <div className="px-5 flex flex-col gap-3">
        {weeks.map(([week, data]) => (
          <div key={week} className="card">
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-sm">Week of {fmtDate(week)}</span>
              <span className="font-display text-2xl text-orange leading-none">{(data.work + data.heavy).toFixed(1)} hrs</span>
            </div>
            <div className="flex gap-3 text-xs text-muted mb-3">
              <span>⏱ {data.work.toFixed(1)} worked</span>
              <span>🏋️ {data.heavy} heavy lifts (+{data.heavy} hrs)</span>
            </div>
            <div className="flex flex-col gap-1">
              {(data.days as Record<string, unknown>[])
                .sort((a, b) => (a.date as string).localeCompare(b.date as string))
                .map((s: Record<string, unknown>) => (
                  <div key={s.id as string} className="flex items-center justify-between py-1.5 border-t border-border/50">
                    <span className="text-muted text-xs">{fmtDate(s.date as string)}</span>
                    <span className="text-muted text-xs">{s.start_time as string}–{s.finish_time as string}</span>
                    <span className="font-bold text-orange text-sm">{((s.hours_worked as number || 0) + (s.heavy_lifts as number || 0)).toFixed(1)}h</span>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>

      <BottomNav role={profile?.role || 'employee'} />
    </div>
  )
}
