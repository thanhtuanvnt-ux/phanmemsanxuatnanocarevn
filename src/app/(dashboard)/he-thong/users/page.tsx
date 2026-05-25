import { createClient } from '@/lib/supabase/server'
import { UserManagementPage } from '@/components/he-thong/UserManagementPage'

export const metadata = { title: 'Quản Lý Người Dùng — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, is_active')
    .order('full_name')

  return <UserManagementPage profiles={profiles ?? []} />
}
