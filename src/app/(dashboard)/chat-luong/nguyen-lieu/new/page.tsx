import { createClient } from '@/lib/supabase/server'
import { MaterialInspectionForm } from '@/components/chat-luong/MaterialInspectionForm'

export const metadata = { title: 'Tạo phiếu kiểm tra nguyên liệu — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: materials }, { data: receipts }] = await Promise.all([
    supabase.from('materials').select('id, code, name').eq('is_active', true).order('name'),
    supabase.from('warehouse_receipts_material').select('id, code').order('created_at', { ascending: false }).limit(50),
  ])

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Tạo phiếu kiểm tra nguyên liệu</h1>
        <p className="text-sm text-slate-500 mt-0.5">Kiểm tra chất lượng nguyên liệu đầu vào</p>
      </div>
      <MaterialInspectionForm materials={materials ?? []} receipts={receipts ?? []} />
    </div>
  )
}
