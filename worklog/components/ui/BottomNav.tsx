'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function BottomNav({ role }: { role: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function logout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const employeeLinks = [
    { href: '/dashboard', label: 'Log Shift', icon: '＋' },
    { href: '/history',   label: 'My Week',   icon: '📊' },
    { href: '/account',   label: 'Account',   icon: '⚙️' },
  ]

  const adminLinks = [
    { href: '/admin',              label: 'Dashboard', icon: '📋' },
    { href: '/admin/employees',    label: 'Staff',     icon: '👤' },
    { href: '/admin/team-members', label: 'Team',      icon: '🏷' },
    { href: '/admin/export',       label: 'Export',    icon: '⬇️' },
  ]

  const links = role === 'admin' ? adminLinks : employeeLinks

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50 max-w-md mx-auto">
      <div className="flex">
        {links.map(l => (
          <Link key={l.href} href={l.href}
            className={`flex-1 flex flex-col items-center py-3 text-xs font-semibold transition-colors gap-1
              ${pathname === l.href ? 'text-orange' : 'text-muted hover:text-[#E2E8F0]'}`}>
            <span className="text-lg leading-none">{l.icon}</span>
            <span>{l.label}</span>
          </Link>
        ))}
        <button onClick={logout}
          className="flex-1 flex flex-col items-center py-3 text-xs font-semibold text-muted hover:text-danger transition-colors gap-1">
          <span className="text-lg leading-none">🚪</span>
          <span>Sign Out</span>
        </button>
      </div>
    </nav>
  )
}
