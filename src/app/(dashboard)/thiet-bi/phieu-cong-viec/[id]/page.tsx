import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { WorkOrderDetail } from '@/components/thiet-bi/WorkOrderDetail'

export const metadata = { title: 'Chi tiết phiếu công việc — NanoCare' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: wo }, { data: usedParts }, { data: spareParts }] = await Promise.all([
    supabase.from('equipment_work_orders').select('*, equipment(id, code, name, status)').eq('id', id).single(),
    supabase.from('wo_parts_used').select('*, spare_parts(id, code, name, unit)').eq('wo_id', id),
    supabase.from('spare_parts').select('id, code, name, unit, stock').order('code'),
  ])

  if (!wo) notFound()

  return <WorkOrderDetail wo={wo} spareParts={spareParts ?? []} usedParts={usedParts ?? []} />
}
