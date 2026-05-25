import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { QualityInspectionDetail } from '@/components/chat-luong/QualityInspectionDetail'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: insp }, { data: items }] = await Promise.all([
    supabase
      .from('quality_inspections_packaging')
      .select('*, packaging_materials(code, name), profiles!created_by(full_name)')
      .eq('id', id)
      .single(),
    supabase.from('quality_inspection_packaging_items').select('*').eq('inspection_id', id),
  ])

  if (!insp) notFound()

  return (
    <QualityInspectionDetail
      insp={insp}
      items={items ?? []}
      backPath="/chat-luong/bao-bi"
      inspectionType="packaging"
    />
  )
}
