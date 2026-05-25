import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { EquipmentDetail } from '@/components/thiet-bi/EquipmentDetail'

export const metadata = { title: 'Chi tiết thiết bị — NanoCare' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: eq }, { data: logs }] = await Promise.all([
    supabase.from('equipment').select('*').eq('id', id).single(),
    supabase
      .from('equipment_logs')
      .select('*')
      .eq('equipment_id', id)
      .order('performed_date', { ascending: false }),
  ])

  if (!eq) notFound()

  return <EquipmentDetail equipment={eq} logs={logs ?? []} />
}
