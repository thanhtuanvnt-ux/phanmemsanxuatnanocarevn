import { createClient } from '@/lib/supabase/server'
import { ProductIssueForm } from '@/components/kho/ProductIssueForm'

export const metadata = { title: 'Xuất kho thành phẩm — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: customers }, { data: orders }, { data: products }, { data: units }] = await Promise.all([
    supabase.from('customers').select('id, name').eq('is_active', true).order('name'),
    supabase.from('orders').select('id, code').in('status', ['confirmed', 'in_production', 'completed']).order('code'),
    supabase.from('products').select('id, code, name').eq('is_active', true).order('name'),
    supabase.from('units').select('id, name').order('name'),
  ])

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Xuất kho thành phẩm</h1>
        <p className="text-sm text-slate-500 mt-0.5">Tạo phiếu xuất kho thành phẩm cho khách hàng</p>
      </div>
      <ProductIssueForm customers={customers ?? []} orders={orders ?? []} products={products ?? []} units={units ?? []} />
    </div>
  )
}
