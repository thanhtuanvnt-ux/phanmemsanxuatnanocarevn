'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { createPurchaseMaterial } from '@/app/actions/purchasing'
import Link from 'next/link'

const NONE = '__none__'

interface Supplier { id: string; name: string }
interface Material { id: string; code: string; name: string }
interface Unit { id: string; name: string }

interface Props {
  suppliers: Supplier[]
  materials: Material[]
  units: Unit[]
}

interface ItemRow {
  id: number
  material_id: string
  quantity: string
  unit_id: string
  notes: string
}

let nextId = 1

export function PurchaseMaterialForm({ suppliers, materials, units }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [supplierId, setSupplierId] = useState(NONE)
  const [voucherRef, setVoucherRef] = useState('')
  const [buyerName, setBuyerName] = useState('')
  const [purchaseDate, setPurchaseDate] = useState('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState<ItemRow[]>([
    { id: nextId++, material_id: NONE, quantity: '', unit_id: NONE, notes: '' },
  ])

  function addItem() {
    setItems(prev => [...prev, { id: nextId++, material_id: NONE, quantity: '', unit_id: NONE, notes: '' }])
  }

  function removeItem(id: number) {
    setItems(prev => prev.filter(i => i.id !== id))
  }

  function updateItem(id: number, field: keyof Omit<ItemRow, 'id'>, value: string) {
    setItems(prev => prev.map(i => i.id === id ? { ...i, [field]: value } : i))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const mappedItems = items
      .filter(i => parseFloat(i.quantity) > 0)
      .map(i => ({
        material_id: i.material_id === NONE ? undefined : i.material_id,
        quantity: parseFloat(i.quantity),
        unit_id: i.unit_id === NONE ? undefined : i.unit_id,
        notes: i.notes || undefined,
      }))

    startTransition(async () => {
      const r = await createPurchaseMaterial({
        supplier_id: supplierId === NONE ? undefined : supplierId,
        voucher_ref: voucherRef || undefined,
        buyer_name: buyerName || undefined,
        purchase_date: purchaseDate || undefined,
        notes: notes || undefined,
        items: mappedItems,
      })
      if (r?.error) {
        toast.error(r.error)
      }
      // On success the server action redirects
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Thông tin phiếu</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Nhà cung cấp</label>
            <Select value={supplierId} onValueChange={(v) => setSupplierId(v ?? NONE)}>
              <SelectTrigger><SelectValue placeholder="Chọn nhà cung cấp" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>— Không chọn —</SelectItem>
                {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Số chứng từ</label>
            <Input value={voucherRef} onChange={e => setVoucherRef(e.target.value)} placeholder="Số hóa đơn / chứng từ" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Người mua</label>
            <Input value={buyerName} onChange={e => setBuyerName(e.target.value)} placeholder="Họ tên người mua" />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Ngày mua</label>
            <Input type="date" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-sm font-medium">Ghi chú</label>
            <Textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2} placeholder="Ghi chú thêm..." />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Danh sách nguyên liệu</CardTitle>
            <Button type="button" size="sm" variant="outline" onClick={addItem}>
              + Thêm nguyên liệu
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.map((item, idx) => (
            <div key={item.id} className="grid grid-cols-12 gap-2 items-end border rounded-md p-3 bg-slate-50 dark:bg-slate-800/30">
              <div className="col-span-12 sm:col-span-4 space-y-1">
                <label className="text-xs font-medium text-slate-500">Nguyên liệu {idx + 1}</label>
                <Select value={item.material_id} onValueChange={(v) => updateItem(item.id, 'material_id', v ?? '')}>
                  <SelectTrigger><SelectValue placeholder="Chọn nguyên liệu" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>— Chọn —</SelectItem>
                    {materials.map(m => (
                      <SelectItem key={m.id} value={m.id}>{m.code} — {m.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-5 sm:col-span-2 space-y-1">
                <label className="text-xs font-medium text-slate-500">Số lượng</label>
                <Input
                  type="number"
                  min="0"
                  step="any"
                  value={item.quantity}
                  onChange={e => updateItem(item.id, 'quantity', e.target.value)}
                  placeholder="0"
                />
              </div>
              <div className="col-span-7 sm:col-span-2 space-y-1">
                <label className="text-xs font-medium text-slate-500">Đơn vị</label>
                <Select value={item.unit_id} onValueChange={(v) => updateItem(item.id, 'unit_id', v ?? '')}>
                  <SelectTrigger><SelectValue placeholder="ĐVT" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>— Chọn —</SelectItem>
                    {units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-10 sm:col-span-3 space-y-1">
                <label className="text-xs font-medium text-slate-500">Ghi chú</label>
                <Input
                  value={item.notes}
                  onChange={e => updateItem(item.id, 'notes', e.target.value)}
                  placeholder="Ghi chú dòng..."
                />
              </div>
              <div className="col-span-2 sm:col-span-1 flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-red-500 hover:text-red-600 hover:bg-red-50 h-8 w-8 p-0"
                  onClick={() => removeItem(item.id)}
                  disabled={items.length === 1}
                >
                  ✕
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Link href="/mua-hang/nguyen-lieu" className={buttonVariants({ variant: 'outline' })}>Huỷ</Link>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Đang lưu...' : 'Tạo phiếu mua hàng'}
        </Button>
      </div>
    </form>
  )
}
