'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, ArrowLeft, Plus, X, CheckCircle2, PlayCircle } from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { updateWorkOrderStatus, completeWorkOrder, addPartsToWorkOrder } from '@/app/actions/equipment'
import { WO_STATUS, WO_PRIORITY, WO_TYPE_LABELS } from './WorkOrderList'
import { STATUS_LABELS } from './EquipmentList'
import { formatDate } from '@/lib/helpers'

const sel = 'w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring'

interface PartRow { key: number; spare_part_id: string; quantity: number; unit_cost: string; notes: string }
let _key = 0

interface Props { wo: any; spareParts: any[]; usedParts: any[] }

export function WorkOrderDetail({ wo, spareParts, usedParts }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [showComplete, setShowComplete] = useState(false)
  const [showAddParts, setShowAddParts] = useState(false)
  const [partRows, setPartRows] = useState<PartRow[]>([{ key: ++_key, spare_part_id: '', quantity: 1, unit_cost: '', notes: '' }])

  const canStart    = wo.status === 'open'
  const canWaitPart = wo.status === 'in_progress'
  const canComplete = wo.status === 'in_progress' || wo.status === 'waiting_parts'
  const isActive    = wo.status !== 'completed' && wo.status !== 'cancelled'

  function changeStatus(status: string) {
    startTransition(async () => {
      const r = await updateWorkOrderStatus(wo.id, status)
      if (r?.error) toast.error(r.error)
      else { toast.success('Đã cập nhật trạng thái'); router.refresh() }
    })
  }

  function handleComplete(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    fd.append('equipment_id', wo.equipment_id)
    fd.append('schedule_id', wo.schedule_id ?? '')
    startTransition(async () => {
      const r = await completeWorkOrder(wo.id, fd)
      if (r?.error) { toast.error(r.error); return }
      toast.success('Phiếu đã hoàn thành')
      setShowComplete(false)
      router.refresh()
    })
  }

  function handleAddParts(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const valid = partRows.filter(r => r.spare_part_id && r.quantity > 0)
    if (!valid.length) { toast.error('Chọn ít nhất 1 phụ tùng'); return }
    startTransition(async () => {
      const r = await addPartsToWorkOrder(wo.id, valid.map(p => ({
        spare_part_id: p.spare_part_id,
        quantity: p.quantity,
        unit_cost: p.unit_cost ? Number(p.unit_cost) : null,
        notes: p.notes || undefined,
      })))
      if (r?.error) { toast.error(r.error); return }
      toast.success('Đã ghi phụ tùng sử dụng')
      setShowAddParts(false)
      setPartRows([{ key: ++_key, spare_part_id: '', quantity: 1, unit_cost: '', notes: '' }])
      router.refresh()
    })
  }

  function updateRow(key: number, field: keyof Omit<PartRow,'key'>, val: string | number) {
    setPartRows(prev => prev.map(r => r.key === key ? { ...r, [field]: val } : r))
  }

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {/* Back + status actions */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <Link href="/thiet-bi/phieu-cong-viec" className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Phiếu công việc
        </Link>
        <div className="flex gap-2 flex-wrap">
          {canStart    && <Button size="sm" variant="outline" className="gap-1.5" onClick={() => changeStatus('in_progress')} disabled={pending}><PlayCircle className="size-4"/>Bắt đầu</Button>}
          {canWaitPart && <Button size="sm" variant="outline" onClick={() => changeStatus('waiting_parts')} disabled={pending}>Chờ phụ tùng</Button>}
          {isActive    && <Button size="sm" variant="outline" className="text-destructive" onClick={() => changeStatus('cancelled')} disabled={pending}>Huỷ</Button>}
          {canComplete && <Button size="sm" className="gap-1.5" onClick={() => setShowComplete(true)}><CheckCircle2 className="size-4"/>Hoàn thành</Button>}
        </div>
      </div>

      {/* WO header card */}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="font-mono text-xs text-muted-foreground">{wo.code}</span>
                <Badge variant={WO_STATUS[wo.status]?.variant}>{WO_STATUS[wo.status]?.label}</Badge>
                <span className={`text-xs font-semibold ${WO_PRIORITY[wo.priority]?.color}`}>
                  {WO_PRIORITY[wo.priority]?.label}
                </span>
              </div>
              <h2 className="text-xl font-bold">{wo.title}</h2>
              <p className="text-sm text-muted-foreground mt-0.5">{WO_TYPE_LABELS[wo.wo_type]}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-4 border-t text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Thiết bị</p>
              <Link href={`/thiet-bi/${wo.equipment?.id}`} className="font-medium hover:underline text-blue-600 dark:text-blue-400">
                {wo.equipment?.name ?? '—'}
              </Link>
              <p className="text-xs text-muted-foreground font-mono">{wo.equipment?.code}</p>
            </div>
            {wo.assigned_to && <div><p className="text-xs text-muted-foreground">Phụ trách</p><p className="font-medium">{wo.assigned_to}</p></div>}
            {wo.reported_by && <div><p className="text-xs text-muted-foreground">Người báo cáo</p><p className="font-medium">{wo.reported_by}</p></div>}
            {wo.scheduled_date && <div><p className="text-xs text-muted-foreground">Ngày dự kiến</p><p className="font-medium">{formatDate(wo.scheduled_date)}</p></div>}
            {wo.started_at   && <div><p className="text-xs text-muted-foreground">Bắt đầu</p><p className="font-medium">{formatDate(wo.started_at)}</p></div>}
            {wo.completed_at && <div><p className="text-xs text-muted-foreground">Hoàn thành</p><p className="font-medium">{formatDate(wo.completed_at)}</p></div>}
            {wo.downtime_hours != null && <div><p className="text-xs text-muted-foreground">Dừng máy</p><p className="font-medium">{wo.downtime_hours}h</p></div>}
            {wo.total_cost != null && <div><p className="text-xs text-muted-foreground">Chi phí</p><p className="font-medium">{wo.total_cost.toLocaleString('vi-VN')}đ</p></div>}
          </div>

          {wo.description && <div className="mt-4 pt-4 border-t"><p className="text-xs text-muted-foreground mb-1">Mô tả</p><p className="text-sm">{wo.description}</p></div>}
          {wo.root_cause  && <div className="mt-3"><p className="text-xs text-muted-foreground mb-1">Nguyên nhân gốc</p><p className="text-sm">{wo.root_cause}</p></div>}
          {wo.resolution  && <div className="mt-3"><p className="text-xs text-muted-foreground mb-1">Cách xử lý</p><p className="text-sm">{wo.resolution}</p></div>}
        </CardContent>
      </Card>

      {/* Parts used */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Phụ tùng / Vật tư sử dụng</CardTitle>
            {isActive && (
              <Button size="sm" variant="outline" className="gap-1.5" onClick={() => setShowAddParts(v => !v)}>
                <Plus className="size-3.5" /> Thêm vật tư
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {/* Add parts form */}
          {showAddParts && (
            <form onSubmit={handleAddParts} className="mb-4 rounded-lg border p-4 bg-muted/30 space-y-3">
              <p className="text-sm font-medium">Ghi phụ tùng sử dụng</p>
              {partRows.map(row => (
                <div key={row.key} className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-4">
                    <select value={row.spare_part_id} onChange={e => updateRow(row.key, 'spare_part_id', e.target.value)}
                      className="w-full h-8 rounded border border-input bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-ring">
                      <option value="">— Chọn phụ tùng —</option>
                      {spareParts.map(p => <option key={p.id} value={p.id}>{p.code} — {p.name} (tồn: {p.stock} {p.unit ?? ''})</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <Input type="number" min="0.01" step="any" value={row.quantity}
                      onChange={e => updateRow(row.key, 'quantity', Number(e.target.value))}
                      className="h-8 text-xs" placeholder="SL" />
                  </div>
                  <div className="col-span-3">
                    <Input value={row.unit_cost} onChange={e => updateRow(row.key, 'unit_cost', e.target.value)}
                      className="h-8 text-xs" placeholder="Đơn giá" />
                  </div>
                  <div className="col-span-2">
                    <Input value={row.notes} onChange={e => updateRow(row.key, 'notes', e.target.value)}
                      className="h-8 text-xs" placeholder="Ghi chú" />
                  </div>
                  <div className="col-span-1 flex gap-1">
                    {partRows.length > 1 && (
                      <button type="button" onClick={() => setPartRows(p => p.filter(r => r.key !== row.key))}
                        className="text-muted-foreground hover:text-destructive"><X className="size-3.5" /></button>
                    )}
                  </div>
                </div>
              ))}
              <div className="flex gap-2 items-center">
                <button type="button" onClick={() => setPartRows(p => [...p, { key: ++_key, spare_part_id: '', quantity: 1, unit_cost: '', notes: '' }])}
                  className="text-xs text-blue-600 hover:underline">+ Thêm dòng</button>
                <div className="ml-auto flex gap-2">
                  <Button type="button" size="sm" variant="ghost" onClick={() => setShowAddParts(false)}>Huỷ</Button>
                  <Button type="submit" size="sm" disabled={pending} className="gap-1">
                    {pending && <Loader2 className="size-3 animate-spin" />} Lưu
                  </Button>
                </div>
              </div>
            </form>
          )}

          {usedParts.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">Chưa ghi phụ tùng nào</p>
          ) : (
            <table className="w-full text-sm">
              <thead><tr className="border-b">
                <th className="text-left pb-2 text-xs text-muted-foreground">Phụ tùng</th>
                <th className="text-right pb-2 text-xs text-muted-foreground">Số lượng</th>
                <th className="text-right pb-2 text-xs text-muted-foreground">Đơn giá</th>
                <th className="text-right pb-2 text-xs text-muted-foreground">Thành tiền</th>
              </tr></thead>
              <tbody className="divide-y">
                {usedParts.map(p => (
                  <tr key={p.id}>
                    <td className="py-2"><p className="font-medium">{p.spare_parts?.name}</p><p className="text-xs text-muted-foreground font-mono">{p.spare_parts?.code}</p></td>
                    <td className="py-2 text-right">{p.quantity} {p.spare_parts?.unit}</td>
                    <td className="py-2 text-right text-muted-foreground">{p.unit_cost ? p.unit_cost.toLocaleString('vi-VN') + 'đ' : '—'}</td>
                    <td className="py-2 text-right">{p.unit_cost ? (p.unit_cost * p.quantity).toLocaleString('vi-VN') + 'đ' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* Complete dialog */}
      {showComplete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background rounded-xl shadow-xl max-w-lg w-full p-6 space-y-4">
            <h3 className="font-bold text-lg">Hoàn thành phiếu công việc</h3>
            <form onSubmit={handleComplete} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="resolution">Cách xử lý / Kết quả <span className="text-destructive">*</span></Label>
                <Textarea id="resolution" name="resolution" required rows={3}
                  placeholder="Đã thực hiện: thay dầu, vệ sinh, kiểm tra các bu-lông..." />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="root_cause">Nguyên nhân gốc (nếu là sự cố)</Label>
                <Input id="root_cause" name="root_cause" placeholder="Lỗi do...  mòn do sử dụng lâu..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="downtime_hours">Thời gian dừng máy (giờ)</Label>
                  <Input id="downtime_hours" name="downtime_hours" type="number" min="0" step="0.5" defaultValue="0" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="total_cost">Tổng chi phí (VNĐ)</Label>
                  <Input id="total_cost" name="total_cost" type="number" min="0" placeholder="0" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Cập nhật trạng thái thiết bị sau khi xong</Label>
                <select name="equipment_status" defaultValue="active" className={sel}>
                  <option value="active">Hoạt động bình thường</option>
                  <option value="maintenance">Vẫn đang bảo dưỡng</option>
                  <option value="broken">Vẫn hỏng (chưa sửa được)</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowComplete(false)} disabled={pending}>Huỷ</Button>
                <Button type="submit" disabled={pending} className="gap-2">
                  {pending && <Loader2 className="size-4 animate-spin" />}
                  <CheckCircle2 className="size-4" /> Xác nhận hoàn thành
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
