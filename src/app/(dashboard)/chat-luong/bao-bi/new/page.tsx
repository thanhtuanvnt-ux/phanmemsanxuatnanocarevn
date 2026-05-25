import { createClient } from '@/lib/supabase/server'
import { PackagingInspectionForm } from '@/components/chat-luong/PackagingInspectionForm'

export const metadata = { title: 'Tạo phiếu kiểm tra bao bì — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: packagings }, { data: receipts }] = await Promise.all([
    supabase.from('packaging_materials').select('id, code, name').eq('is_active', true).order('name'),
    supabase.from('warehouse_receipts_material').select('id, code').order('created_at', { ascending: false }).limit(50),
  ])

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Tạo phiếu kiểm tra bao bì</h1>
        <p className="text-sm text-slate-500 mt-0.5">Kiểm tra chất lượng bao bì đầu vào</p>
      </div>
      <PackagingInspectionForm packagings={packagings ?? []} receipts={receipts ?? []} />
    </div>
  )
}
