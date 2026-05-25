import { createClient } from '@/lib/supabase/server'
import { ScheduleForm } from '@/components/thiet-bi/ScheduleForm'

export const metadata = { title: 'Tạo lịch bảo dưỡng — NanoCare' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ equipment?: string }>
}) {
  const { equipment } = await searchParams
  const supabase = await createClient()
  const { data } = await supabase.from('equipment').select('id, code, name, location').eq('is_active', true).order('code')
  return <ScheduleForm equipment={data ?? []} defaultEquipmentId={equipment} />
}
