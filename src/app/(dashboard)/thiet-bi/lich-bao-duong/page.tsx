import { createClient } from '@/lib/supabase/server'
import { ScheduleList } from '@/components/thiet-bi/ScheduleList'

export const metadata = { title: 'Lịch bảo dưỡng — NanoCare' }

export default async function Page() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('maintenance_schedules')
    .select('*, equipment(id, code, name, location)')
    .order('next_due_date', { ascending: true, nullsFirst: false })
  return <ScheduleList schedules={data ?? []} />
}
