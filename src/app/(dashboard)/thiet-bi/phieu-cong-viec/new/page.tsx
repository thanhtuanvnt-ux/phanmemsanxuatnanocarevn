import { createClient } from '@/lib/supabase/server'
import { WorkOrderForm } from '@/components/thiet-bi/WorkOrderForm'

export const metadata = { title: 'Tạo phiếu công việc — NanoCare' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ equipment?: string; schedule?: string }>
}) {
  const { equipment, schedule } = await searchParams
  const supabase = await createClient()
  const { data } = await supabase.from('equipment').select('id, code, name, location, status').order('code')
  return <WorkOrderForm equipment={data ?? []} defaultEquipmentId={equipment} defaultScheduleId={schedule} />
}
