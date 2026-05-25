import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { EquipmentForm } from '@/components/thiet-bi/EquipmentForm'

export const metadata = { title: 'Cập nhật thiết bị — NanoCare' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: eq } = await supabase.from('equipment').select('*').eq('id', id).single()
  if (!eq) notFound()
  return <EquipmentForm item={eq} />
}
