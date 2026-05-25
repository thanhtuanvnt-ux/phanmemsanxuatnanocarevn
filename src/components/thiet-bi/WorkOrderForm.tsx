'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createWorkOrder } from '@/app/actions/equipment'

const sel = 'w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring'

interface Props {
  equipment:    any[]
  defaultEquipmentId?: string
  defaultScheduleId?:  string
}

export function WorkOrderForm({ equipment, defaultEquipmentId, defaultScheduleId }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const r = await createWorkOrder(fd)
      if (r?.error) { toast.error(r.error); return }
      toast.success('Đã tạo phiếu công việc')
      router.push(r.id ? `/thiet-bi/phieu-cong-viec/${r.id}` : '/thiet-bi/phieu-cong-viec')
    })
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold">Tạo phiếu công việc</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Bảo dưỡng định kỳ hoặc xử lý sự cố</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {defaultScheduleId && <input type="hidden" name="schedule_id" value={defaultScheduleId} />}

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Loại công việc <span className="text-destructive">*</span></Label>
            <select name="wo_type" defaultValue={defaultScheduleId ? 'preventive' : 'corrective'} className={sel}>
              <option value="corrective">Sửa chữa sự cố</option>
              <option value="preventive">Bảo dưỡng định kỳ</option>
              <option value="inspection">Kiểm tra</option>
              <option value="calibration">Hiệu chuẩn</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Mức độ ưu tiên</Label>
            <select name="priority" defaultValue="normal" className={sel}>
              <option value="low">Thấp</option>
              <option value="normal">Bình thường</option>
              <option value="high">Cao</option>
              <option value="urgent">⚠ Khẩn cấp</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Thiết bị <span className="text-destructive">*</span></Label>
          <select name="equipment_id" required defaultValue={defaultEquipmentId ?? ''} className={sel}>
            <option value="">— Chọn thiết bị —</option>
            {equipment.map(e => (
              <option key={e.id} value={e.id}>{e.code} — {e.name} ({e.location ?? 'Chưa có vị trí'})</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="title">Tiêu đề <span className="text-destructive">*</span></Label>
          <Input id="title" name="title" required placeholder="VD: Máy khuấy bị rung bất thường, cần kiểm tra" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Mô tả chi tiết</Label>
          <Textarea id="description" name="description" rows={3}
            placeholder="Hiện tượng, vị trí xảy ra sự cố, tác động đến sản xuất..." />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="reported_by">Người báo cáo</Label>
            <Input id="reported_by" name="reported_by" placeholder="Tên người phát hiện" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="assigned_to">Giao cho</Label>
            <Input id="assigned_to" name="assigned_to" placeholder="Tên kỹ thuật viên / tổ" />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="scheduled_date">Ngày dự kiến thực hiện</Label>
          <Input id="scheduled_date" name="scheduled_date" type="date" defaultValue={today} />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={pending}>Huỷ</Button>
          <Button type="submit" disabled={pending} className="gap-2">
            {pending && <Loader2 className="size-4 animate-spin" />}
            Tạo phiếu công việc
          </Button>
        </div>
      </form>
    </div>
  )
}
