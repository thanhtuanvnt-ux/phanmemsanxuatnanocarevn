'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createEquipmentLog } from '@/app/actions/equipment'

const selectClass = 'w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring'

interface Props { equipment: any }

export function MaintenanceForm({ equipment: eq }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const r = await createEquipmentLog(eq.id, fd)
      if (r?.error) { toast.error(r.error); return }
      toast.success('Đã ghi nhật ký')
      router.push(`/thiet-bi/${eq.id}`)
    })
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Thiết bị</p>
        <h1 className="text-xl font-bold">{eq.name}</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Ghi nhật ký bảo dưỡng / sửa chữa</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="log_type">Loại <span className="text-destructive">*</span></Label>
            <select name="log_type" id="log_type" defaultValue="maintenance" className={selectClass}>
              <option value="maintenance">Bảo dưỡng định kỳ</option>
              <option value="repair">Sửa chữa</option>
              <option value="inspection">Kiểm tra</option>
              <option value="calibration">Hiệu chuẩn</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="performed_date">Ngày thực hiện <span className="text-destructive">*</span></Label>
            <Input id="performed_date" name="performed_date" type="date" defaultValue={today} required />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Mô tả công việc <span className="text-destructive">*</span></Label>
          <Textarea id="description" name="description" required rows={3}
            placeholder="Thay dầu nhớt, vệ sinh lưới lọc, kiểm tra bu-lông..." />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="performed_by">Người thực hiện</Label>
            <Input id="performed_by" name="performed_by" placeholder="Nguyễn Văn A" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="result">Kết quả</Label>
            <select name="result" id="result" className={selectClass}>
              <option value="">— Chọn kết quả —</option>
              <option value="ok">Tốt</option>
              <option value="completed">Hoàn thành</option>
              <option value="needs_repair">Cần sửa thêm</option>
              <option value="failed">Thất bại</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="cost">Chi phí (VNĐ)</Label>
            <Input id="cost" name="cost" type="number" min="0" placeholder="0" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="downtime_hours">Thời gian dừng máy (giờ)</Label>
            <Input id="downtime_hours" name="downtime_hours" type="number" min="0" step="0.5" placeholder="0" />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="next_date">Ngày bảo dưỡng lần sau</Label>
          <Input id="next_date" name="next_date" type="date" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="update_status">Cập nhật trạng thái thiết bị</Label>
          <select name="update_status" id="update_status" className={selectClass}>
            <option value="">— Giữ nguyên ({eq.status === 'active' ? 'Hoạt động' : eq.status === 'maintenance' ? 'Đang bảo dưỡng' : eq.status === 'broken' ? 'Hỏng' : 'Ngưng sử dụng'}) —</option>
            <option value="active">Hoạt động</option>
            <option value="maintenance">Đang bảo dưỡng</option>
            <option value="broken">Hỏng</option>
            <option value="retired">Ngưng sử dụng</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notes">Ghi chú thêm</Label>
          <Textarea id="notes" name="notes" rows={2} placeholder="Phụ tùng thay thế, quan sát thêm..." />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={pending}>Huỷ</Button>
          <Button type="submit" disabled={pending} className="gap-2">
            {pending && <Loader2 className="size-4 animate-spin" />}
            Lưu nhật ký
          </Button>
        </div>
      </form>
    </div>
  )
}
