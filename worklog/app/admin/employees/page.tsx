import { createClient, createAdminClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import EmployeesClient from '@/components/admin/EmployeesClient'
import BottomNav from '@/components/ui/BottomNav'

export default async function EmployeesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard')

  const { data: employees } = await supabase
    .from('profiles')
    .select('id, full_name, role, is_active, created_at')
    .order('full_name')

  return (
    <div className="page-shell pb-24">
      <div className="hdr">
        <div>
          <p className="font-display text-2xl tracking-wide">STAFF ACCOUNTS</p>
          <p className="text-muted text-sm">Add & remove employee logins</p>
        </div>
      </div>
      <EmployeesClient employees={employees || []} />
      <BottomNav role="admin" />
    </div>
  )
}
