import { createClient } from '@/lib/supabase/server'
import { QualityList } from '@/components/chat-luong/QualityList'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'

export const metadata = { title: 'Kiểm Tra Nguyên Liệu — NanoCare' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('quality_inspections_material')
    .select('id, code, status, inspection_date, created_at, materials(code, name)')
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)
  const { data: inspections } = await query

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Kiểm Tra Nguyên Liệu</h1>
          <p className="text-sm text-slate-500 mt-0.5">{(inspections ?? []).length} phiếu</p>
        </div>
        <Link href="/chat-luong/nguyen-lieu/new" className={buttonVariants({ size: 'sm' })}>
          + Tạo phiếu kiểm tra
        </Link>
      </div>
      <QualityList inspections={inspections ?? []} basePath="/chat-luong/nguyen-lieu" />
    </div>
  )
}
