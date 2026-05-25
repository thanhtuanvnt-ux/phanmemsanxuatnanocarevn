'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { CalendarClock, Plus, AlertTriangle, CheckCircle2, Clock, Pause } from 'lucide-react'
import { toast } from 'sonner'
import { deleteSchedule } from '@/app/actions/equipment'
import { formatDate } from '@/lib/helpers'

const FREQ_LABELS: Record<string, string> = {
  daily: 'Hàng ngày', weekly: 'Hàng tuần',
  monthly: 'Hàng tháng', quarterly: 'Hàng quý', yearly: 'Hàng năm',
}

function getDueStatus(nextDue: string | null) {
  if (!nextDue) return { label: 'Chưa đặt', color: 'text-slate-400', icon: Pause }
  const today = new Date(); today.setHours(0,0,0,0)
  const due   = new Date(nextDue)
  const diff  = Math.ceil((due.getTime() - today.getTime()) / 86400000)
  if (diff < 0)  return { label: `Quá hạn ${Math.abs(diff)} ngày`, color: 'text-red-600',   icon: AlertTriangle }
  if (diff === 0) return { label: 'Hôm nay',                       color: 'text-orange-500', icon: AlertTriangle }
  if (diff <= 7)  return { label: `Còn ${diff} ngày`,              color: 'text-amber-500',  icon: Clock }
  return           { label: `Còn ${diff} ngày`,                    color: 'text-emerald-600', icon: CheckCircle2 }
}

interface Props { schedules: any[] }

export function ScheduleList({ schedules }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const overdue  = schedules.filter(s => s.is_active && s.next_due_date && new Date(s.next_due_date) < new Date())
  const upcoming = schedules.filter(s => {
    if (!s.is_active || !s.next_due_date) return false
    const diff = Math.ceil((new Date(s.next_due_date).getTime() - Date.now()) / 86400000)
    return diff >= 0 && diff <= 30
  })

  function handleDelete(id: string, name: string) {
    if (!confirm(`Xoá lịch bảo dưỡng "${name}"?`)) return
    startTransition(async () => {
      const r = await deleteSchedule(id)
      if (r?.error) toast.error(r.error)
      else router.refresh()
    })
  }

  return (
    <div className="p-4 sm:p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Lịch Bảo Dưỡng Định Kỳ</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{schedules.length} lịch · {overdue.length} quá hạn · {upcoming.length} sắp tới (30 ngày)</p>
        </div>
        <Link href="/thiet-bi/lich-bao-duong/new" className={buttonVariants({ size: 'sm' }) + ' gap-2'}>
          <Plus className="size-4" /> Thêm lịch
        </Link>
      </div>

      {/* Alert banner */}
      {overdue.length > 0 && (
        <div className="flex items-center gap-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-400">
          <AlertTriangle className="size-4 shrink-0" />
          <span><strong>{overdue.length} lịch bảo dưỡng</strong> đã quá hạn — cần xử lý ngay</span>
        </div>
      )}

      {schedules.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <CalendarClock className="mx-auto size-10 mb-3 opacity-30" />
          <p className="font-medium">Chưa có lịch bảo dưỡng nào</p>
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Tên lịch</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Thiết bị</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Chu kỳ</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Lần cuối</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Ngày tới</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {schedules.map(s => {
                const due = getDueStatus(s.next_due_date)
                const DueIcon = due.icon
                return (
                  <tr key={s.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <p className="font-medium">{s.name}</p>
                      {s.assigned_to && <p className="text-xs text-muted-foreground">{s.assigned_to}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/thiet-bi/${s.equipment?.id}`} className="hover:underline text-blue-600 dark:text-blue-400">
                        {s.equipment?.name ?? '—'}
                      </Link>
                      <p className="text-xs text-muted-foreground font-mono">{s.equipment?.code}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      Mỗi {s.frequency_value > 1 ? s.frequency_value + ' ' : ''}{FREQ_LABELS[s.frequency_type]?.toLowerCase()}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {s.last_done_date ? formatDate(s.last_done_date) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {s.is_active ? (
                        <span className={`flex items-center gap-1.5 font-medium ${due.color}`}>
                          <DueIcon className="size-3.5" />
                          {s.next_due_date ? formatDate(s.next_due_date) : '—'}
                        </span>
                      ) : (
                        <Badge variant="secondary">Tạm dừng</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/thiet-bi/phieu-cong-viec/new?schedule=${s.id}&equipment=${s.equipment?.id}`}
                          className={buttonVariants({ size: 'sm', variant: 'outline' })}>
                          Tạo phiếu
                        </Link>
                        <button onClick={() => handleDelete(s.id, s.name)} disabled={isPending}
                          className="px-2 py-1 rounded text-xs text-destructive hover:bg-destructive/10">Xoá</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
