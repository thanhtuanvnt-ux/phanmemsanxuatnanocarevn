import Link from 'next/link'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { NormList } from '@/components/san-xuat/NormList'

export const metadata = { title: 'Định Mức Sản Xuất — NanoCare' }

interface PageProps {
  searchParams: Promise<{ q?: string; status?: string }>
}

export default async function Page({ searchParams }: PageProps) {
  const { q, status } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('production_norms')
    .select('id, status, notes, created_at, orders(order_number), products(code, name)')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)

  const { data: norms } = await query

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Định Mức Sản Xuất</h1>
          <p className="text-sm text-slate-500 mt-0.5">{(norms ?? []).length} định mức</p>
        </div>
        <Link
          href="/san-xuat/dinh-muc/new"
          className={cn(buttonVariants({ size: 'sm' }), 'gap-1.5')}
        >
          <Plus className="w-4 h-4" />
          Tạo định mức
        </Link>
      </div>

      <NormList norms={norms ?? []} />
    </div>
  )
}
