import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ProductionOrderDetail } from '@/components/san-xuat/ProductionOrderDetail'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: po }, { data: consumables }] = await Promise.all([
    supabase
      .from('production_orders')
      .select('*, products(code, name), orders(code), profiles!created_by(full_name)')
      .eq('id', id)
      .single(),
    supabase
      .from('production_order_consumables')
      .select('*, units(name)')
      .eq('prod_order_id', id),
  ])

  if (!po) notFound()

  return <ProductionOrderDetail po={po} consumables={consumables ?? []} />
}
