'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { createMaterialReceipt } from '@/app/actions/warehouse'

interface Item { material_id: string; internal_batch: string; expiry_date: string; quantity: string; unit_id: string }
interface Props { suppliers: any[]; materials: any[]; units: any[] }

export function MaterialReceiptForm({ suppliers, materials, units }: Props) {
  const [isPending, startTransition] = useTransition()
  const [supplierId, setSupplierId] = useState('')
  const [items, setItems] = useState<Item[]>([{ material_id: '', internal_batch: '', expiry_date: '', quantity: '', unit_id: '' }])

  function addItem() { setItems(i => [...i, { material_id: '', internal_batch: '', expiry_date: '', quantity: '', unit_id: '' }]) }
  function removeItem(i: number) { setItems(r => r.filter((_, idx) => idx !== i)) }
  function updateItem(i: number, field: keyof Item, value: string) {
    setItems(r => r.map((row, idx) => idx === i ? { ...row, [field]: value } : row))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const data = {
      supplier_id: supplierId || undefined,
      voucher_ref: fd.get('voucher_ref') as string || undefined,
      delivery_person: fd.get('delivery_person') as string || undefined,
      receipt_date: fd.get('receipt_date') as string,
      notes: fd.get('notes') as string || undefined,
      items: items.filter(it => it.quantity).map(it => ({
        material_id: it.material_id || undefined,
        internal_batch: it.internal_batch || undefined,
        expiry_date: it.expiry_date || undefined,
        quantity: Number(it.quantity) || 0,
        unit_id: it.unit_id || undefined,
      })),
    }
    startTransition(async () => {
      const r = await createMaterialReceipt(data)
      if (r?.error) toast.error(r.error)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">Nhà cung cấp</label>
          <Select value={supplierId} onValueChange={(v) => setSupplierId(v ?? '')}>
            <SelectTrigger><SelectValue placeholder="Chọn nhà cung cấp" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Không chọn</SelectItem>
              {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Số chứng từ</label>
          <Input name="voucher_ref" placeholder="Số hoá đơn" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Người giao hàng</label>
          <Input name="delivery_person" placeholder="Tên người giao hàng" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Ngày nhập *</label>
          <Input name="receipt_date" type="date" required />
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Ghi chú</label>
        <Textarea name="notes" placeholder="Ghi chú chung" />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Danh sách nguyên liệu</h3>
          <Button type="button" variant="outline" size="sm" onClick={addItem}>+ Thêm nguyên liệu</Button>
        </div>
        {items.map((item, i) => (
          <Card key={i}>
            <CardContent className="pt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Select value={item.material_id} onValueChange={(v) => updateItem(i, 'material_id', v ?? '')}>
                  <SelectTrigger><SelectValue placeholder="Chọn nguyên liệu" /></SelectTrigger>
                  <SelectContent>{materials.map(m => <SelectItem key={m.id} value={m.id}>{m.code} - {m.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <Input placeholder="Số lô nội bộ" value={item.internal_batch} onChange={e => updateItem(i, 'internal_batch', e.target.value)} />
              <Input type="date" placeholder="Hạn dùng" value={item.expiry_date} onChange={e => updateItem(i, 'expiry_date', e.target.value)} />
              <Input type="number" min="0" step="any" placeholder="Số lượng" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} />
              <div className="flex gap-2">
                <Select value={item.unit_id} onValueChange={(v) => updateItem(i, 'unit_id', v ?? '')}>
                  <SelectTrigger><SelectValue placeholder="Đơn vị" /></SelectTrigger>
                  <SelectContent>{units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
                </Select>
                {items.length > 1 && <Button type="button" variant="destructive" size="sm" onClick={() => removeItem(i)}>×</Button>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>{isPending ? 'Đang tạo...' : 'Tạo phiếu nhập kho'}</Button>
      </div>
    </form>
  )
}
