import { createClient } from '@/lib/supabase/server'
import { ProductInspectionForm } from '@/components/chat-luong/ProductInspectionForm'

export const metadata = { title: 'Tạo phiếu kiểm tra thành phẩm — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: products }, { data: prodOrders }] = await Promise.all([
    supabase.from('products').select('id, code, name').eq('is_active', true).order('name'),
    supabase.from('production_orders').select('id, batch_number').order('created_at', { ascending: false }).limit(50),
  ])

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Tạo phiếu kiểm tra thành phẩm</h1>
        <p className="text-sm text-slate-500 mt-0.5">Kiểm tra chất lượng thành phẩm sau sản xuất</p>
      </div>
      <ProductInspectionForm products={products ?? []} prodOrders={prodOrders ?? []} />
    </div>
  )
}
