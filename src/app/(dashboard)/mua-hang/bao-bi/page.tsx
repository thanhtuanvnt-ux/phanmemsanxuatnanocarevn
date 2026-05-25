import { createClient } from '@/lib/supabase/server'
import { PurchasePackagingList } from '@/components/mua-hang/PurchasePackagingList'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

export const metadata = { title: 'Mua Hàng - Bao Bì — NanoCare' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('purchase_requests_packaging')
    .select('id, code, status, purchase_date, buyer_name, created_at, suppliers(name)')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)
  const { data: requests } = await query

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Mua Hàng - Bao Bì</h1>
          <p className="text-sm text-slate-500 mt-0.5">{(requests ?? []).length} phiếu</p>
        </div>
        <Link href="/mua-hang/bao-bi/new" className={buttonVariants({ size: 'sm' })}>
          + Tạo phiếu mua hàng
        </Link>
      </div>
      <PurchasePackagingList requests={requests ?? []} />
    </div>
  )
}
