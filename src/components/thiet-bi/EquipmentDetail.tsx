'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MapPin, Tag, Calendar, Building2, Plus, ArrowLeft, Wrench } from 'lucide-react'
import { toast } from 'sonner'
import { deleteEquipment } from '@/app/actions/equipment'
import { STATUS_LABELS, STATUS_VARIANTS } from './EquipmentList'
import { formatDate } from '@/lib/helpers'

const LOG_TYPE_LABELS: Record<string, string> = {
  maintenance:  'Bảo dưỡng',
  repair:       'Sửa chữa',
  inspection:   'Kiểm tra',
  calibration:  'Hiệu chuẩn',
}
const LOG_TYPE_COLORS: Record<string, string> = {
  maintenance:  'text-blue-600 bg-blue-50 dark:bg-blue-950',
  repair:       'text-amber-600 bg-amber-50 dark:bg-amber-950',
  inspection:   'text-emerald-600 bg-emerald-50 dark:bg-emerald-950',
  calibration:  'text-purple-600 bg-purple-50 dark:bg-purple-950',
}
const RESULT_LABELS: Record<string, string> = {
  ok:           'Tốt',
  needs_repair: 'Cần sửa',
  completed:    'Hoàn thành',
  failed:       'Thất bại',
}
const RESULT_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  ok:           'default',
  needs_repair: 'destructive',
  completed:    'default',
  failed:       'destructive',
}

interface Props { equipment: any; logs: any[] }

export function EquipmentDetail({ equipment: eq, logs }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!confirm(`Xoá thiết bị "${eq.name}"? Tất cả nhật ký sẽ bị xoá.`)) return
    startTransition(async () => {
      const r = await deleteEquipment(eq.id)
      if (r?.error) toast.error(r.error)
      else { toast.success('Đã xoá thiết bị'); router.push('/thiet-bi') }
    })
  }

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {/* Back + actions */}
      <div className="flex items-center justify-between gap-2">
        <Link href="/thiet-bi" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Danh sách thiết bị
        </Link>
        <div className="flex gap-2">
          <Link href={`/thiet-bi/${eq.id}/edit`} className={buttonVariants({ size: 'sm', variant: 'outline' })}>
            Chỉnh sửa
          </Link>
          <Button size="sm" variant="destructive" onClick={handleDelete} disabled={isPending}>Xoá</Button>
        </div>
      </div>

      {/* Equipment info card */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-sm text-muted-foreground">{eq.code}</span>
                <Badge variant={STATUS_VARIANTS[eq.status]}>{STATUS_LABELS[eq.status]}</Badge>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{eq.name}</h2>
              {(eq.manufacturer || eq.model) && (
                <p className="text-sm text-muted-foreground mt-1">
                  {[eq.manufacturer, eq.model].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
            <Link
              href={`/thiet-bi/${eq.id}/bao-duong/new`}
              className={buttonVariants({ size: 'sm' }) + ' gap-2 shrink-0'}
            >
              <Plus className="size-4" /> Ghi nhật ký
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-4 border-t text-sm">
            {eq.location && (
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="size-3" /> Vị trí</p>
                <p className="font-medium mt-0.5">{eq.location}</p>
              </div>
            )}
            {eq.serial_number && (
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1"><Tag className="size-3" /> Số serial</p>
                <p className="font-medium mt-0.5 font-mono">{eq.serial_number}</p>
              </div>
            )}
            {eq.purchase_date && (
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="size-3" /> Ngày mua</p>
                <p className="font-medium mt-0.5">{formatDate(eq.purchase_date)}</p>
              </div>
            )}
            {eq.manufacturer && (
              <div>
                <p className="text-xs text-muted-foreground flex items-center gap-1"><Building2 className="size-3" /> Hãng SX</p>
                <p className="font-medium mt-0.5">{eq.manufacturer}</p>
              </div>
            )}
          </div>

          {eq.notes && (
            <div className="mt-4 pt-4 border-t">
              <p className="text-xs text-muted-foreground mb-1">Ghi chú</p>
              <p className="text-sm">{eq.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Maintenance logs */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Wrench className="size-4" /> Nhật ký bảo dưỡng / sửa chữa
          </CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Chưa có nhật ký nào —
              <Link href={`/thiet-bi/${eq.id}/bao-duong/new`} className="underline ml-1 hover:text-foreground">
                Ghi nhật ký đầu tiên
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map(log => (
                <div key={log.id} className="rounded-lg border p-4">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${LOG_TYPE_COLORS[log.log_type]}`}>
                        {LOG_TYPE_LABELS[log.log_type]}
                      </span>
                      {log.result && (
                        <Badge variant={RESULT_VARIANTS[log.result]} className="text-xs">
                          {RESULT_LABELS[log.result]}
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDate(log.performed_date)}</span>
                  </div>
                  <p className="text-sm font-medium mt-2">{log.description}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-muted-foreground">
                    {log.performed_by && <span>Thực hiện: <span className="font-medium text-foreground">{log.performed_by}</span></span>}
                    {log.cost != null && <span>Chi phí: <span className="font-medium text-foreground">{log.cost.toLocaleString('vi-VN')}đ</span></span>}
                    {log.downtime_hours != null && <span>Dừng máy: <span className="font-medium text-foreground">{log.downtime_hours}h</span></span>}
                    {log.next_date && <span>Lần sau: <span className="font-medium text-foreground">{formatDate(log.next_date)}</span></span>}
                  </div>
                  {log.notes && <p className="text-xs text-muted-foreground mt-1 italic">{log.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
