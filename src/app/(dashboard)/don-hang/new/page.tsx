import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { OrderForm } from '@/components/don-hang/OrderForm'

export const metadata = { title: 'Tạo đơn hàng — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: customers }, { data: products }, { data: units }] = await Promise.all([
    supabase.from('customers').select('id, name').eq('is_active', true).order('name'),
    supabase.from('products').select('id, code, name').eq('is_active', true).order('name'),
    supabase.from('units').select('id, name').order('name'),
  ])

  return (
    <div className="p-4 sm:p-6 max-w-3xl">
      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/don-hang"
          className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Tạo đơn hàng</h1>
          <p className="text-sm text-slate-500 mt-0.5">Điền thông tin để tạo đơn hàng mới</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border p-6">
        <OrderForm
          customers={customers ?? []}
          products={products ?? []}
          units={units ?? []}
        />
      </div>
    </div>
  )
}
