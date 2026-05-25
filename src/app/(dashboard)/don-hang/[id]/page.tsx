import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { OrderDetail } from '@/components/don-hang/OrderDetail'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function Page({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: order }, { data: items }, { data: history }] = await Promise.all([
    supabase
      .from('orders')
      .select('*, customers(name, phone, address)')
      .eq('id', id)
      .single(),
    supabase
      .from('order_items')
      .select('*, products(code, name), units(name)')
      .eq('order_id', id),
    supabase
      .from('order_history')
      .select('*, profiles(full_name)')
      .eq('order_id', id)
      .order('created_at'),
  ])

  if (!order) notFound()

  return (
    <OrderDetail
      order={order}
      items={items ?? []}
      history={history ?? []}
    />
  )
}
