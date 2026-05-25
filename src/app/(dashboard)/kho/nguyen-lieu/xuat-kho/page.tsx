import { createClient } from '@/lib/supabase/server'
import { MaterialIssueForm } from '@/components/kho/MaterialIssueForm'

export const metadata = { title: 'Xuất kho nguyên liệu — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: prodOrders }, { data: materials }, { data: units }] = await Promise.all([
    supabase
      .from('production_orders')
      .select('id, batch_number')
      .in('status', ['approved', 'in_production'])
      .order('batch_number'),
    supabase.from('materials').select('id, code, name').eq('is_active', true).order('name'),
    supabase.from('units').select('id, name').order('name'),
  ])

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Xuất kho nguyên liệu</h1>
        <p className="text-sm text-slate-500 mt-0.5">Tạo phiếu xuất kho nguyên liệu cho sản xuất</p>
      </div>
      <MaterialIssueForm prodOrders={prodOrders ?? []} materials={materials ?? []} units={units ?? []} />
    </div>
  )
}
