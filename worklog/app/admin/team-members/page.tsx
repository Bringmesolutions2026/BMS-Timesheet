import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TeamMembersClient from '@/components/admin/TeamMembersClient'
import BottomNav from '@/components/ui/BottomNav'

export default async function TeamMembersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/dashboard')

  const { data: members } = await supabase
    .from('team_members')
    .select('*')
    .order('name')

  return (
    <div className="page-shell pb-24">
      <div className="hdr">
        <div>
          <p className="font-display text-2xl tracking-wide">TEAM MEMBERS</p>
          <p className="text-muted text-sm">Manage shift form dropdown</p>
        </div>
      </div>
      <TeamMembersClient members={members || []} />
      <BottomNav role="admin" />
    </div>
  )
}
