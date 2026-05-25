import { createClient } from '@/lib/supabase/server'
import { WorkOrderList } from '@/components/thiet-bi/WorkOrderList'

export const metadata = { title: 'Phiếu công việc — NanoCare' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  const supabase = await createClient()
  const { data } = await supabase
    .from('equipment_work_orders')
    .select('*, equipment(id, code, name)')
    .order('created_at', { ascending: false })
  return <WorkOrderList orders={data ?? []} filter={status ?? 'all'} />
}
