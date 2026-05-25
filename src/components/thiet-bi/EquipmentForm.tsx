'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createEquipment, updateEquipment } from '@/app/actions/equipment'

const selectClass = 'w-full h-9 rounded-lg border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring'

interface Props { item?: any }

export function EquipmentForm({ item }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const isEdit = !!item

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const r = isEdit ? await updateEquipment(item.id, fd) : await createEquipment(fd)
      if (r?.error) { toast.error(r.error); return }
      toast.success(isEdit ? 'Đã cập nhật thiết bị' : 'Đã thêm thiết bị')
      router.push('/thiet-bi')
    })
  }

  return (
    <div className="p-4 sm:p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold">{isEdit ? 'Cập nhật thiết bị' : 'Thêm thiết bị mới'}</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Thông tin thiết bị / máy móc</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {isEdit && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Mã thiết bị:</span>
            <span className="text-sm font-mono font-semibold">{item?.code}</span>
          </div>
        )}
        <div className={isEdit ? '' : 'flex justify-end'}>
          <div className="space-y-1.5 w-full max-w-xs">
            <Label htmlFor="status">Trạng thái</Label>
            <select name="status" id="status" defaultValue={item?.status ?? 'active'} className={selectClass}>
              <option value="active">Hoạt động</option>
              <option value="maintenance">Đang bảo dưỡng</option>
              <option value="broken">Hỏng</option>
              <option value="retired">Ngưng sử dụng</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name">Tên thiết bị <span className="text-destructive">*</span></Label>
          <Input id="name" name="name" defaultValue={item?.name} required placeholder="Máy khuấy trộn cao tốc" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="manufacturer">Hãng sản xuất</Label>
            <Input id="manufacturer" name="manufacturer" defaultValue={item?.manufacturer} placeholder="IKA, Shimadzu..." />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="model">Model</Label>
            <Input id="model" name="model" defaultValue={item?.model} placeholder="RW 20 digital" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="serial_number">Số serial</Label>
            <Input id="serial_number" name="serial_number" defaultValue={item?.serial_number} placeholder="SN123456" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="purchase_date">Ngày mua</Label>
            <Input id="purchase_date" name="purchase_date" type="date" defaultValue={item?.purchase_date} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="location">Vị trí đặt máy</Label>
          <Input id="location" name="location" defaultValue={item?.location} placeholder="Phòng sản xuất A, Tầng 2" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notes">Ghi chú</Label>
          <Textarea id="notes" name="notes" defaultValue={item?.notes} rows={3} placeholder="Thông tin thêm về thiết bị..." />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={pending}>Huỷ</Button>
          <Button type="submit" disabled={pending} className="gap-2">
            {pending && <Loader2 className="size-4 animate-spin" />}
            {isEdit ? 'Lưu thay đổi' : 'Thêm thiết bị'}
          </Button>
        </div>
      </form>
    </div>
  )
}
