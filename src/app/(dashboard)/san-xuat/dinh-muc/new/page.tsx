import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { NormForm } from '@/components/san-xuat/NormForm'

export const metadata = { title: 'Tạo Định Mức — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: orders }, { data: products }, { data: materials }, { data: packagings }, { data: units }] =
    await Promise.all([
      supabase.from('orders').select('id, order_number').in('status', ['approved', 'in_production']).order('order_number'),
      supabase.from('products').select('id, code, name').eq('is_active', true).order('name'),
      supabase.from('materials').select('id, code, name').eq('is_active', true).order('name'),
      supabase.from('packaging_materials').select('id, code, name').eq('is_active', true).order('name'),
      supabase.from('units').select('id, name').order('name'),
    ])

  return (
    <div className="p-4 sm:p-6 max-w-3xl">
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/san-xuat/dinh-muc"
          className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Tạo định mức</h1>
          <p className="text-sm text-slate-500 mt-0.5">Điền thông tin để tạo định mức sản xuất mới</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border p-6">
        <NormForm
          orders={orders ?? []}
          products={products ?? []}
          materials={materials ?? []}
          packagings={packagings ?? []}
          units={units ?? []}
        />
      </div>
    </div>
  )
}
