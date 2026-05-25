import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { PurchaseDetail } from '@/components/mua-hang/PurchaseDetail'

export const metadata = { title: 'Chi tiết phiếu mua nguyên liệu — NanoCare' }

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: request } = await supabase
    .from('purchase_requests_material')
    .select('*, suppliers(name)')
    .eq('id', id)
    .single()

  if (!request) notFound()

  const { data: items } = await supabase
    .from('purchase_request_material_items')
    .select('*, materials(name, code), units(name)')
    .eq('request_id', id)
    .order('created_at')

  return (
    <PurchaseDetail
      request={request}
      items={items ?? []}
      type="material"
      backHref="/mua-hang/nguyen-lieu"
    />
  )
}
