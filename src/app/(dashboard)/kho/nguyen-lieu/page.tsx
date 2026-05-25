import { createClient } from '@/lib/supabase/server'
import { MaterialStockPage } from '@/components/kho/MaterialStockPage'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

export const metadata = { title: 'Kho Nguyên Liệu — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: stock }, { data: receipts }, { data: issues }] = await Promise.all([
    supabase.from('material_stock').select('id, quantity, materials(code, name, units(name))'),
    supabase
      .from('warehouse_receipts_material')
      .select('id, code, status, receipt_date, created_at, suppliers(name)')
      .order('created_at', { ascending: false })
      .limit(50),
    supabase
      .from('warehouse_issues_material')
      .select('id, code, status, issue_date, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Kho Nguyên Liệu</h1>
        <div className="flex gap-2">
          <Link href="/kho/nguyen-lieu/nhap-kho" className={buttonVariants({ size: 'sm', variant: 'outline' })}>
            + Nhập kho
          </Link>
          <Link href="/kho/nguyen-lieu/xuat-kho" className={buttonVariants({ size: 'sm', variant: 'outline' })}>
            + Xuất kho
          </Link>
        </div>
      </div>
      <MaterialStockPage stock={stock ?? []} receipts={receipts ?? []} issues={issues ?? []} />
    </div>
  )
}
