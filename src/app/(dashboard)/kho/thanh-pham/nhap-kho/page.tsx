import { createClient } from '@/lib/supabase/server'
import { ProductReceiptForm } from '@/components/kho/ProductReceiptForm'

export const metadata = { title: 'Nhập kho thành phẩm — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: prodOrders }, { data: products }, { data: units }] = await Promise.all([
    supabase
      .from('production_orders')
      .select('id, batch_number')
      .in('status', ['in_production', 'completed'])
      .order('batch_number'),
    supabase.from('products').select('id, code, name').eq('is_active', true).order('name'),
    supabase.from('units').select('id, name').order('name'),
  ])

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Nhập kho thành phẩm</h1>
        <p className="text-sm text-slate-500 mt-0.5">Tạo phiếu nhập kho thành phẩm sau sản xuất</p>
      </div>
      <ProductReceiptForm prodOrders={prodOrders ?? []} products={products ?? []} units={units ?? []} />
    </div>
  )
}
