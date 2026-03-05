import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ExportClient from '@/components/admin/ExportClient'
import BottomNav from '@/components/ui/BottomNav'

export default async function ExportPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard')

  const { data: employees } = await supabase.from('profiles').select('id, full_name').eq('role', 'employee').eq('is_active', true).order('full_name')

  return (
    <div className="page-shell pb-24">
      <div className="hdr">
        <div>
          <p className="font-display text-2xl tracking-wide">EXPORT</p>
          <p className="text-muted text-sm">Download timesheets for payroll</p>
        </div>
      </div>
      <ExportClient employees={employees || []} />
      <BottomNav role="admin" />
    </div>
  )
}
