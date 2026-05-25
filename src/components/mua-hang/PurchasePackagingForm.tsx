'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { createPurchasePackaging } from '@/app/actions/purchasing'

interface Row { packaging_id: string; quantity: string; unit_id: string; notes: string }
interface Props { suppliers: any[]; packagings: any[]; units: any[] }

export function PurchasePackagingForm({ suppliers, packagings, units }: Props) {
  const [isPending, startTransition] = useTransition()
  const [rows, setRows] = useState<Row[]>([{ packaging_id: '', quantity: '', unit_id: '', notes: '' }])
  const [supplierId, setSupplierId] = useState('')

  function addRow() { setRows(r => [...r, { packaging_id: '', quantity: '', unit_id: '', notes: '' }]) }
  function removeRow(i: number) { setRows(r => r.filter((_, idx) => idx !== i)) }
  function updateRow(i: number, field: keyof Row, value: string) {
    setRows(r => r.map((row, idx) => idx === i ? { ...row, [field]: value } : row))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const data = {
      supplier_id: supplierId || undefined,
      voucher_ref: fd.get('voucher_ref') as string || undefined,
      buyer_name: fd.get('buyer_name') as string || undefined,
      purchase_date: fd.get('purchase_date') as string || undefined,
      notes: fd.get('notes') as string || undefined,
      items: rows.filter(r => r.packaging_id || r.quantity).map(r => ({
        packaging_id: r.packaging_id || undefined,
        quantity: Number(r.quantity) || 0,
        unit_id: r.unit_id || undefined,
        notes: r.notes || undefined,
      })),
    }
    startTransition(async () => {
      const res = await createPurchasePackaging(data)
      if (res?.error) toast.error(res.error)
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
          <Input name="voucher_ref" placeholder="Số hoá đơn / chứng từ" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Người mua</label>
          <Input name="buyer_name" placeholder="Tên người đi mua" />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Ngày mua</label>
          <Input name="purchase_date" type="date" />
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Ghi chú</label>
        <Textarea name="notes" placeholder="Ghi chú chung" />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Danh sách bao bì</h3>
          <Button type="button" variant="outline" size="sm" onClick={addRow}>+ Thêm bao bì</Button>
        </div>
        {rows.map((row, i) => (
          <Card key={i}>
            <CardContent className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="col-span-2 sm:col-span-1">
                <Select value={row.packaging_id} onValueChange={(v) => updateRow(i, 'packaging_id', v ?? '')}>
                  <SelectTrigger><SelectValue placeholder="Chọn bao bì" /></SelectTrigger>
                  <SelectContent>{packagings.map(p => <SelectItem key={p.id} value={p.id}>{p.code} - {p.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <Input
                type="number" min="0" step="any" placeholder="Số lượng"
                value={row.quantity} onChange={e => updateRow(i, 'quantity', e.target.value)}
              />
              <Select value={row.unit_id} onValueChange={(v) => updateRow(i, 'unit_id', v ?? '')}>
                <SelectTrigger><SelectValue placeholder="Đơn vị" /></SelectTrigger>
                <SelectContent>{units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
              </Select>
              <div className="flex gap-2">
                <Input placeholder="Ghi chú" value={row.notes} onChange={e => updateRow(i, 'notes', e.target.value)} />
                {rows.length > 1 && (
                  <Button type="button" variant="destructive" size="sm" onClick={() => removeRow(i)}>×</Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={isPending}>{isPending ? 'Đang tạo...' : 'Tạo phiếu mua hàng'}</Button>
      </div>
    </form>
  )
}
