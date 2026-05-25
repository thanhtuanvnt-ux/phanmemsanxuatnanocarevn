'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { createProductionOrder } from '@/app/actions/production'

interface Consumable { name: string; quantity: string; unit_id: string; notes: string }
interface Props { norms: any[]; products: any[]; orders: any[]; units: any[] }

export function ProductionOrderForm({ norms, products, orders, units }: Props) {
  const [isPending, startTransition] = useTransition()
  const [normId, setNormId] = useState('')
  const [productId, setProductId] = useState('')
  const [orderId, setOrderId] = useState('')
  const [consumables, setConsumables] = useState<Consumable[]>([])

  function addConsumable() {
    setConsumables(c => [...c, { name: '', quantity: '', unit_id: '', notes: '' }])
  }
  function removeConsumable(i: number) { setConsumables(c => c.filter((_, idx) => idx !== i)) }
  function updateConsumable(i: number, field: keyof Consumable, value: string) {
    setConsumables(c => c.map((row, idx) => idx === i ? { ...row, [field]: value } : row))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const data = {
      norm_id: normId || undefined,
      product_id: productId || undefined,
      order_id: orderId || undefined,
      batch_number: fd.get('batch_number') as string || undefined,
      reg_number: fd.get('reg_number') as string || undefined,
      batch_size: fd.get('batch_size') ? Number(fd.get('batch_size')) : undefined,
      tech_norm: fd.get('tech_norm') as string || undefined,
      production_date: fd.get('production_date') as string || undefined,
      expiry_date: fd.get('expiry_date') as string || undefined,
      notes: fd.get('notes') as string || undefined,
      consumables: consumables.filter(c => c.name).map(c => ({
        name: c.name,
        quantity: Number(c.quantity) || 0,
        unit_id: c.unit_id || undefined,
        notes: c.notes || undefined,
      })),
    }
    startTransition(async () => {
      const r = await createProductionOrder(data)
      if (r?.error) toast.error(r.error)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">Định mức</label>
          <Select value={normId} onValueChange={(v) => setNormId(v ?? '')}>
            <SelectTrigger><SelectValue placeholder="Chọn định mức (tuỳ chọn)" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Không chọn</SelectItem>
              {norms.map(n => <SelectItem key={n.id} value={n.id}>{n.products?.name ?? n.id}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Sản phẩm</label>
          <Select value={productId} onValueChange={(v) => setProductId(v ?? '')}>
            <SelectTrigger><SelectValue placeholder="Chọn sản phẩm" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Không chọn</SelectItem>
              {products.map(p => <SelectItem key={p.id} value={p.id}>{p.code} - {p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Đơn hàng</label>
          <Select value={orderId} onValueChange={(v) => setOrderId(v ?? '')}>
            <SelectTrigger><SelectValue placeholder="Chọn đơn hàng (tuỳ chọn)" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Không chọn</SelectItem>
              {orders.map(o => <SelectItem key={o.id} value={o.id}>{o.code}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Số lô</label>
          <Input name="batch_number" placeholder="vd: LSX-2024-001" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Số đăng ký</label>
          <Input name="reg_number" placeholder="Số đăng ký sản phẩm" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Cỡ lô</label>
          <Input name="batch_size" type="number" min="0" placeholder="Số lượng sản xuất" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Ngày sản xuất</label>
          <Input name="production_date" type="date" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Ngày hết hạn</label>
          <Input name="expiry_date" type="date" />
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Tiêu chuẩn kỹ thuật</label>
        <Textarea name="tech_norm" placeholder="Mô tả tiêu chuẩn kỹ thuật..." />
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Ghi chú</label>
        <Textarea name="notes" placeholder="Ghi chú chung" />
      </div>

      {consumables.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-medium">Vật tư tiêu hao</h3>
          {consumables.map((c, i) => (
            <Card key={i}>
              <CardContent className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Input placeholder="Tên vật tư" value={c.name} onChange={e => updateConsumable(i, 'name', e.target.value)} />
                <Input type="number" min="0" placeholder="Số lượng" value={c.quantity} onChange={e => updateConsumable(i, 'quantity', e.target.value)} />
                <Select value={c.unit_id} onValueChange={(v) => updateConsumable(i, 'unit_id', v ?? '')}>
                  <SelectTrigger><SelectValue placeholder="Đơn vị" /></SelectTrigger>
                  <SelectContent>{units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Input placeholder="Ghi chú" value={c.notes} onChange={e => updateConsumable(i, 'notes', e.target.value)} />
                  <Button type="button" variant="destructive" size="sm" onClick={() => removeConsumable(i)}>×</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Button type="button" variant="outline" size="sm" onClick={addConsumable}>+ Thêm vật tư tiêu hao</Button>

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>{isPending ? 'Đang tạo...' : 'Tạo lệnh sản xuất'}</Button>
      </div>
    </form>
  )
}
