import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata = { title: 'Thống kê sản xuất — NanoCare' }

const STATUS_LABELS: Record<string, string> = {
  draft: 'Nháp',
  approved: 'Đã duyệt',
  in_production: 'Đang sản xuất',
  completed: 'Hoàn thành',
  cancelled: 'Đã huỷ',
}

const STATUS_COLORS: Record<string, string> = {
  draft: 'text-slate-600',
  approved: 'text-blue-600',
  in_production: 'text-amber-600',
  completed: 'text-emerald-600',
  cancelled: 'text-red-600',
}

export default async function Page() {
  const supabase = await createClient()
  const { data: orders } = await supabase.from('production_orders').select('status')

  const counts: Record<string, number> = { draft: 0, approved: 0, in_production: 0, completed: 0, cancelled: 0 }
  for (const o of (orders ?? [])) {
    if (o.status in counts) counts[o.status]++
  }
  const total = Object.values(counts).reduce((s, n) => s + n, 0)

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <h1 className="text-xl font-bold text-slate-900 dark:text-white">Thống Kê Sản Xuất</h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {Object.entries(counts).map(([status, count]) => (
          <Card key={status}>
            <CardHeader className="pb-1">
              <CardTitle className="text-sm font-medium text-muted-foreground">{STATUS_LABELS[status]}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${STATUS_COLORS[status]}`}>{count}</p>
              {total > 0 && <p className="text-xs text-muted-foreground mt-1">{Math.round(count / total * 100)}%</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Tổng cộng</CardTitle></CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-slate-900 dark:text-white">{total}</p>
          <p className="text-sm text-muted-foreground mt-1">lệnh sản xuất</p>
        </CardContent>
      </Card>
    </div>
  )
}
