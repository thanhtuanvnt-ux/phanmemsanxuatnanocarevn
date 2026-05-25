import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { MaintenanceForm } from '@/components/thiet-bi/MaintenanceForm'

export const metadata = { title: 'Ghi nhật ký bảo dưỡng — NanoCare' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: eq } = await supabase.from('equipment').select('id, code, name, status').eq('id', id).single()
  if (!eq) notFound()
  return <MaintenanceForm equipment={eq} />
}
