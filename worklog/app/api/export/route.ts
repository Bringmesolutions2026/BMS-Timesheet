import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { stringify } from 'csv-stringify/sync'

function weekStart(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00'), day = d.getDay()
  d.setDate(d.getDate() + (day === 0 ? -6 : 1 - day))
  return d.toISOString().split('T')[0]
}

export async function GET(req: Request) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const url      = new URL(req.url)
    const type     = url.searchParams.get('type') || 'full'
    const from     = url.searchParams.get('from')
    const to       = url.searchParams.get('to')
    const employee = url.searchParams.get('employee')

    let query = supabase.from('shifts').select('*').order('date', { ascending: false })
    if (from)     query = query.gte('date', from)
    if (to)       query = query.lte('date', to)
    if (employee) query = query.eq('employee_name', employee)

    const { data: shifts, error } = await query
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })

    let csv: string

    if (type === 'summary') {
      const byKey: Record<string, { employee: string; week: string; shifts: number; work: number; heavy: number; total: number }> = {}
      for (const s of (shifts || [])) {
        const week = weekStart(s.date)
        const key  = `${s.employee_name}__${week}`
        if (!byKey[key]) byKey[key] = { employee: s.employee_name, week, shifts: 0, work: 0, heavy: 0, total: 0 }
        byKey[key].shifts++
        byKey[key].work  += s.hours_worked || 0
        byKey[key].heavy += s.heavy_lifts  || 0
        byKey[key].total += s.total_paid_hours || 0
      }
      const rows = Object.values(byKey).sort((a, b) => b.week.localeCompare(a.week))
      csv = stringify(rows.map(r => ({
        'Employee Name':       r.employee,
        'Week Commencing':     r.week,
        'Total Shifts':        r.shifts,
        'Total Hours Worked':  r.work.toFixed(2),
        'Total Heavy Lifts':   r.heavy,
        'Total Heavy Lift Hrs':r.heavy.toFixed(2),
        'Total Paid Hours':    r.total.toFixed(2),
      })), { header: true })
    } else {
      csv = stringify((shifts || []).map(s => ({
        'Employee Name':    s.employee_name,
        'Date':             s.date,
        'Team Member':      s.team_member,
        'Start Time':       s.start_time,
        'Finish Time':      s.finish_time,
        'Hours Worked':     (s.hours_worked || 0).toFixed(2),
        'Heavy Lifts':      s.heavy_lifts || 0,
        'Heavy Lift Hours': (s.heavy_lift_hours || 0).toFixed(2),
        'Total Paid Hours': (s.total_paid_hours || 0).toFixed(2),
        'Notes':            s.notes || '',
        'Photo URL':        s.photo_url || '',
        'Submitted At':     s.submitted_at || '',
      })), { header: true })
    }

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="worklog-${type}-${new Date().toISOString().split('T')[0]}.csv"`,
      }
    })
  } catch (e: unknown) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}
