import { createClient } from '@/lib/supabase/server'
import { ProductionOrderForm } from '@/components/san-xuat/ProductionOrderForm'

export const metadata = { title: 'Tạo lệnh sản xuất — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: norms }, { data: products }, { data: orders }, { data: units }] = await Promise.all([
    supabase
      .from('production_norms')
      .select('id, products(code, name)')
      .eq('status', 'approved')
      .order('created_at', { ascending: false }),
    supabase.from('products').select('id, code, name').eq('is_active', true).order('name'),
    supabase.from('orders').select('id, code').in('status', ['confirmed', 'in_production']).order('code'),
    supabase.from('units').select('id, name').order('name'),
  ])

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Tạo lệnh sản xuất</h1>
        <p className="text-sm text-slate-500 mt-0.5">Điền thông tin lệnh sản xuất mới</p>
      </div>
      <ProductionOrderForm
        norms={norms ?? []}
        products={products ?? []}
        orders={orders ?? []}
        units={units ?? []}
      />
    </div>
  )
}
