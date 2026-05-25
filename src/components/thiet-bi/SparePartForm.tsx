'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { createSparePart, updateSparePart } from '@/app/actions/equipment'

interface Props { item?: any }

export function SparePartForm({ item }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const isEdit = !!item

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const r = isEdit ? await updateSparePart(item.id, fd) : await createSparePart(fd)
      if (r?.error) { toast.error(r.error); return }
      toast.success(isEdit ? 'Đã cập nhật' : 'Đã thêm phụ tùng')
      router.push('/thiet-bi/phu-tung')
    })
  }

  return (
    <div className="p-4 sm:p-6 max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold">{isEdit ? 'Cập nhật phụ tùng' : 'Thêm phụ tùng / vật tư'}</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Quản lý tồn kho phụ tùng thay thế</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {isEdit && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <span className="text-sm text-muted-foreground">Mã phụ tùng:</span>
            <span className="text-sm font-mono font-semibold">{item?.code}</span>
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor="unit">Đơn vị tính</Label>
          <Input id="unit" name="unit" defaultValue={item?.unit} placeholder="cái, bộ, m, lít..." />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name">Tên phụ tùng <span className="text-destructive">*</span></Label>
          <Input id="name" name="name" defaultValue={item?.name} required placeholder="VD: Vòng bi 6205, Dây curoa A-55..." />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="stock">Tồn kho hiện tại</Label>
            <Input id="stock" name="stock" type="number" min="0" step="any" defaultValue={item?.stock ?? 0} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="min_stock">Tồn kho tối thiểu</Label>
            <Input id="min_stock" name="min_stock" type="number" min="0" step="any" defaultValue={item?.min_stock ?? 0} />
            <p className="text-xs text-muted-foreground">Cảnh báo khi tồn ≤ mức này</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="unit_cost">Đơn giá (VNĐ)</Label>
            <Input id="unit_cost" name="unit_cost" type="number" min="0" defaultValue={item?.unit_cost} placeholder="0" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location">Vị trí lưu kho</Label>
            <Input id="location" name="location" defaultValue={item?.location} placeholder="Kệ A1, Tủ kho B..." />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="supplier">Nhà cung cấp</Label>
          <Input id="supplier" name="supplier" defaultValue={item?.supplier} placeholder="Tên công ty / đại lý" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notes">Ghi chú</Label>
          <Textarea id="notes" name="notes" defaultValue={item?.notes} rows={2}
            placeholder="Thông số kỹ thuật, tương đương, lưu ý khi thay thế..." />
        </div>

        <div className="flex gap-3 pt-2">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={pending}>Huỷ</Button>
          <Button type="submit" disabled={pending} className="gap-2">
            {pending && <Loader2 className="size-4 animate-spin" />}
            {isEdit ? 'Lưu thay đổi' : 'Thêm phụ tùng'}
          </Button>
        </div>
      </form>
    </div>
  )
}
