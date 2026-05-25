import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardShell } from '@/components/layout/DashboardShell'
import type { UserRole } from '@/types'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const resolvedProfile = profile ?? {
    id: user.id,
    role: 'sales' as UserRole,
    full_name: user.email ?? 'User',
    email: user.email,
    is_active: true,
    created_at: '',
  }

  return (
    <DashboardShell profile={resolvedProfile}>
      {children}
    </DashboardShell>
  )
}
