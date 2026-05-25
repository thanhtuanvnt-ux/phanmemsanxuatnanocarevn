'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createSchedule } from '@/app/actions/equipment'

const sel = 'w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring'

interface Props { equipment: any[]; defaultEquipmentId?: string }

export function ScheduleForm({ equipment, defaultEquipmentId }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const r = await createSchedule(fd)
      if (r?.error) { toast.error(r.error); return }
      toast.success('Đã tạo lịch bảo dưỡng')
      router.push('/thiet-bi/lich-bao-duong')
    })
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold">Tạo lịch bảo dưỡng định kỳ</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Lịch sẽ tự động tính ngày bảo dưỡng kế tiếp</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <Label>Thiết bị <span className="text-destructive">*</span></Label>
          <select name="equipment_id" required defaultValue={defaultEquipmentId ?? ''} className={sel}>
            <option value="">— Chọn thiết bị —</option>
            {equipment.map(e => (
              <option key={e.id} value={e.id}>{e.code} — {e.name}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name">Tên lịch / Công việc <span className="text-destructive">*</span></Label>
          <Input id="name" name="name" required placeholder="VD: Thay dầu nhớt, Vệ sinh lưới lọc..." />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Chu kỳ <span className="text-destructive">*</span></Label>
            <select name="frequency_type" defaultValue="monthly" className={sel}>
              <option value="daily">Hàng ngày</option>
              <option value="weekly">Hàng tuần</option>
              <option value="monthly">Hàng tháng</option>
              <option value="quarterly">Hàng quý (3 tháng)</option>
              <option value="yearly">Hàng năm</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="frequency_value">Mỗi N chu kỳ</Label>
            <Input id="frequency_value" name="frequency_value" type="number" min="1" defaultValue="1"
              placeholder="1 = mỗi chu kỳ, 2 = cách 1..." />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="start_date">Bắt đầu tính từ ngày</Label>
            <Input id="start_date" name="start_date" type="date" defaultValue={today} />
            <p className="text-xs text-muted-foreground">Ngày đầu tiên tính chu kỳ</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="assigned_to">Giao cho</Label>
            <Input id="assigned_to" name="assigned_to" placeholder="Tên người / tổ thực hiện" />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Mô tả công việc</Label>
          <Textarea id="description" name="description" rows={3}
            placeholder="Các bước thực hiện, vật tư cần chuẩn bị..." />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={pending}>Huỷ</Button>
          <Button type="submit" disabled={pending} className="gap-2">
            {pending && <Loader2 className="size-4 animate-spin" />}
            Tạo lịch bảo dưỡng
          </Button>
        </div>
      </form>
    </div>
  )
}
