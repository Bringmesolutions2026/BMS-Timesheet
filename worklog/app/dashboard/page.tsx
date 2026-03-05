import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ShiftForm from '@/components/forms/ShiftForm'
import BottomNav from '@/components/ui/BottomNav'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single()

  if (!profile?.role || !profile.is_active === false) redirect('/login')
  if (profile.role === 'admin') redirect('/admin')

  const { data: teamMembers } = await supabase
    .from('team_members')
    .select('id, name')
    .eq('is_active', true)
    .order('name')

  // Check for today's existing shift
  const today = new Date().toISOString().split('T')[0]
  const { data: todayShift } = await supabase
    .from('shifts')
    .select('*')
    .eq('user_id', user.id)
    .eq('date', today)
    .single()

  return (
    <div className="page-shell pb-24">
      <div className="hdr">
        <div>
          <p className="text-lg font-extrabold">Hey, {profile.full_name?.split(' ')[0]} 👋</p>
          <p className="text-muted text-sm mt-0.5">
            {new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div className="w-10 h-10 rounded-full bg-orange flex items-center justify-center font-extrabold text-sm text-white">
          {profile.full_name?.split(' ').map((w: string) => w[0]).join('').slice(0, 2)}
        </div>
      </div>

      <div className="px-5">
        {todayShift ? (
          <div className="badge-success mb-4 text-center w-full py-2 text-sm">
            ✓ Shift logged today — scroll down to edit
          </div>
        ) : null}

        <ShiftForm
          userId={user.id}
          employeeName={profile.full_name}
          teamMembers={teamMembers || []}
          existingShift={todayShift || null}
        />
      </div>
      <BottomNav role={profile.role} />
    </div>
  )
}
