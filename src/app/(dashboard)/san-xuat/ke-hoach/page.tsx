import { createClient } from '@/lib/supabase/server'
import { ProductionOrderList } from '@/components/san-xuat/ProductionOrderList'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

export const metadata = { title: 'Kế Hoạch Sản Xuất — NanoCare' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('production_orders')
    .select('id, batch_number, status, production_date, expiry_date, batch_size, created_at, products(code, name)')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)
  const { data: orders } = await query

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Kế Hoạch Sản Xuất</h1>
          <p className="text-sm text-slate-500 mt-0.5">{(orders ?? []).length} lệnh sản xuất</p>
        </div>
        <Link href="/san-xuat/ke-hoach/new" className={buttonVariants({ size: 'sm' })}>
          + Tạo lệnh sản xuất
        </Link>
      </div>
      <ProductionOrderList orders={orders ?? []} />
    </div>
  )
}
