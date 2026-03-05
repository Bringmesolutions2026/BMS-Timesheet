import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminDashboardClient from '@/components/admin/AdminDashboardClient'
import BottomNav from '@/components/ui/BottomNav'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('role, full_name').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard')

  const { data: shifts } = await supabase
    .from('shifts')
    .select('*')
    .order('date', { ascending: false })
    .order('submitted_at', { ascending: false })

  const { data: employees } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('role', 'employee')
    .eq('is_active', true)
    .order('full_name')

  return (
    <div className="page-shell pb-24">
      <div className="hdr">
        <div>
          <p className="font-display text-2xl tracking-wide">ADMIN</p>
          <p className="text-muted text-sm">All staff submissions</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center font-extrabold text-sm text-white">AD</div>
      </div>
      <AdminDashboardClient shifts={shifts || []} employees={employees || []} />
      <BottomNav role="admin" />
    </div>
  )
}
