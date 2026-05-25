import { createClient } from '@/lib/supabase/server'
import { MaterialReceiptForm } from '@/components/kho/MaterialReceiptForm'

export const metadata = { title: 'Nhập kho nguyên liệu — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: suppliers }, { data: materials }, { data: units }] = await Promise.all([
    supabase.from('suppliers').select('id, name').eq('is_active', true).order('name'),
    supabase.from('materials').select('id, code, name').eq('is_active', true).order('name'),
    supabase.from('units').select('id, name').order('name'),
  ])

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Nhập kho nguyên liệu</h1>
        <p className="text-sm text-slate-500 mt-0.5">Tạo phiếu nhập kho nguyên liệu mới</p>
      </div>
      <MaterialReceiptForm suppliers={suppliers ?? []} materials={materials ?? []} units={units ?? []} />
    </div>
  )
}
