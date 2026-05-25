'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ClipboardList, Plus, Search } from 'lucide-react'
import { formatDate } from '@/lib/helpers'

export const WO_STATUS: Record<string, { label: string; variant: 'default'|'secondary'|'destructive'|'outline' }> = {
  open:           { label: 'Mở',            variant: 'secondary' },
  in_progress:    { label: 'Đang xử lý',    variant: 'default'   },
  waiting_parts:  { label: 'Chờ phụ tùng',  variant: 'outline'   },
  completed:      { label: 'Hoàn thành',    variant: 'default'   },
  cancelled:      { label: 'Đã huỷ',        variant: 'secondary' },
}

export const WO_PRIORITY: Record<string, { label: string; color: string }> = {
  low:    { label: 'Thấp',    color: 'text-slate-500' },
  normal: { label: 'Bình thường', color: 'text-blue-600' },
  high:   { label: 'Cao',     color: 'text-orange-500' },
  urgent: { label: 'Khẩn cấp', color: 'text-red-600'  },
}

export const WO_TYPE_LABELS: Record<string, string> = {
  preventive:  'Bảo dưỡng định kỳ',
  corrective:  'Sửa chữa sự cố',
  inspection:  'Kiểm tra',
  calibration: 'Hiệu chuẩn',
}

interface Props { orders: any[]; filter?: string }

export function WorkOrderList({ orders, filter }: Props) {
  const [q, setQ] = useState('')

  const visible = orders.filter(o => {
    if (filter && filter !== 'all' && o.status !== filter) return false
    if (q) {
      const s = q.toLowerCase()
      return o.code?.toLowerCase().includes(s) || o.title?.toLowerCase().includes(s) ||
             o.equipment?.name?.toLowerCase().includes(s)
    }
    return true
  })

  const counts = orders.reduce<Record<string,number>>((a,o) => { a[o.status]=(a[o.status]??0)+1; return a }, {})
  const openUrgent = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled' && o.priority === 'urgent').length

  return (
    <div className="p-4 sm:p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Phiếu Công Việc</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {orders.length} tổng · {(counts['open']??0) + (counts['in_progress']??0)} đang mở
            {openUrgent > 0 && <span className="text-red-600 font-semibold"> · {openUrgent} khẩn cấp</span>}
          </p>
        </div>
        <Link href="/thiet-bi/phieu-cong-viec/new" className={buttonVariants({ size: 'sm' }) + ' gap-2'}>
          <Plus className="size-4" /> Tạo phiếu
        </Link>
      </div>

      {/* Status tabs */}
      <div className="flex gap-2 flex-wrap">
        {[['all','Tất cả'], ['open','Mở'], ['in_progress','Đang xử lý'], ['waiting_parts','Chờ phụ tùng'], ['completed','Hoàn thành']].map(([val, lbl]) => (
          <Link key={val} href={`/thiet-bi/phieu-cong-viec${val === 'all' ? '' : '?status='+val}`}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              (filter ?? 'all') === val
                ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-muted-foreground hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}>
            {lbl} {val !== 'all' && counts[val] ? `(${counts[val]})` : ''}
          </Link>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm mã phiếu, tên, thiết bị..." className="pl-8 h-9" />
      </div>

      {visible.length === 0 ? (
        <div className="text-center py-14 text-muted-foreground">
          <ClipboardList className="mx-auto size-10 mb-3 opacity-30" />
          <p>Không có phiếu công việc nào</p>
        </div>
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Mã phiếu / Tiêu đề</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Thiết bị</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Loại</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Ưu tiên</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Trạng thái</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Ngày</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {visible.map(o => (
                <tr key={o.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs text-muted-foreground">{o.code}</p>
                    <p className="font-medium mt-0.5">{o.title}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p>{o.equipment?.name ?? '—'}</p>
                    <p className="text-xs text-muted-foreground font-mono">{o.equipment?.code}</p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{WO_TYPE_LABELS[o.wo_type]}</td>
                  <td className={`px-4 py-3 text-xs font-semibold ${WO_PRIORITY[o.priority]?.color}`}>
                    {WO_PRIORITY[o.priority]?.label}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={WO_STATUS[o.status]?.variant}>{WO_STATUS[o.status]?.label}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">
                    {o.scheduled_date ? formatDate(o.scheduled_date) : formatDate(o.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/thiet-bi/phieu-cong-viec/${o.id}`} className={buttonVariants({ size: 'sm', variant: 'outline' })}>
                      Xem
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
