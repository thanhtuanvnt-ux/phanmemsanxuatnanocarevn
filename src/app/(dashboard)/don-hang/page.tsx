import Link from 'next/link'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { OrderFilters } from '@/components/don-hang/OrderFilters'
import { OrderList } from '@/components/don-hang/OrderList'

export const metadata = { title: 'Đơn Hàng — NanoCare' }

interface PageProps {
  searchParams: Promise<{ q?: string; status?: string }>
}

export default async function Page({ searchParams }: PageProps) {
  const { q, status } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('orders')
    .select('id, order_number, status, notes, delivery_date, created_at, customers(name)')
    .order('created_at', { ascending: false })

  if (q) query = query.ilike('order_number', `%${q}%`)
  if (status) query = query.eq('status', status)

  const { data: orders } = await query

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Đơn Hàng</h1>
          <p className="text-sm text-slate-500 mt-0.5">{(orders ?? []).length} đơn</p>
        </div>
        <Link
          href="/don-hang/new"
          className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5')}
        >
          <Plus className="w-4 h-4" />
          Tạo đơn hàng
        </Link>
      </div>

      <OrderFilters q={q} status={status} />

      <OrderList orders={orders ?? []} />
    </div>
  )
}
