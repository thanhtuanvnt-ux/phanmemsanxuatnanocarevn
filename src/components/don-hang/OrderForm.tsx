'use client'

import { useState, useTransition } from 'react'
import { Loader2, Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { createOrder } from '@/app/actions/orders'

interface Customer { id: string; name: string }
interface Product  { id: string; code: string; name: string }
interface Unit     { id: string; name: string }

interface Props {
  customers: Customer[]
  products:  Product[]
  units:     Unit[]
}

interface ItemRow {
  key:        number
  product_id: string
  quantity:   number
  unit_id:    string
  notes:      string
}

const selectClass =
  'w-full h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring'

let keyCounter = 0
function nextKey() { return ++keyCounter }

export function OrderForm({ customers, products, units }: Props) {
  const [pending, startTransition] = useTransition()

  const [customerId,    setCustomerId]    = useState('')
  const [deliveryDate,  setDeliveryDate]  = useState('')
  const [notes,         setNotes]         = useState('')
  const [items,         setItems]         = useState<ItemRow[]>([
    { key: nextKey(), product_id: '', quantity: 1, unit_id: '', notes: '' },
  ])

  function addItem() {
    setItems((prev) => [
      ...prev,
      { key: nextKey(), product_id: '', quantity: 1, unit_id: '', notes: '' },
    ])
  }

  function removeItem(key: number) {
    setItems((prev) => prev.filter((r) => r.key !== key))
  }

  function updateItem(key: number, field: keyof Omit<ItemRow, 'key'>, value: string | number) {
    setItems((prev) =>
      prev.map((r) => (r.key === key ? { ...r, [field]: value } : r)),
    )
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const validItems = items
      .filter((r) => r.quantity > 0)
      .map((r) => ({
        product_id: r.product_id || undefined,
        quantity:   r.quantity,
        unit_id:    r.unit_id   || undefined,
        notes:      r.notes     || undefined,
      }))

    if (validItems.length === 0) {
      toast.error('Vui lòng thêm ít nhất một sản phẩm')
      return
    }

    startTransition(async () => {
      const result = await createOrder({
        customer_id:   customerId    || undefined,
        delivery_date: deliveryDate  || undefined,
        notes:         notes         || undefined,
        items:         validItems,
      })
      if (result?.error) toast.error(result.error)
      // On success, server action redirects automatically
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Section: Thông tin đơn hàng */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Thông tin đơn hàng
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="customer_id">Khách hàng</Label>
            <select
              id="customer_id"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className={selectClass}
            >
              <option value="">Không chọn khách hàng</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="delivery_date">Ngày giao hàng</Label>
            <Input
              id="delivery_date"
              type="date"
              value={deliveryDate}
              onChange={(e) => setDeliveryDate(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="notes">Ghi chú</Label>
          <Textarea
            id="notes"
            rows={3}
            placeholder="Ghi chú thêm về đơn hàng..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </section>

      <Separator />

      {/* Section: Sản phẩm */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Sản phẩm
          </h2>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={addItem}
            className="gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Thêm sản phẩm
          </Button>
        </div>

        <div className="space-y-3">
          {items.map((row, idx) => (
            <div
              key={row.key}
              className="rounded-lg border bg-slate-50 dark:bg-slate-800/50 p-3 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Sản phẩm {idx + 1}</span>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem(row.key)}
                    className="text-slate-400 hover:text-red-500 transition-colors"
                    aria-label="Xoá sản phẩm"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1 space-y-1">
                  <Label className="text-xs">Sản phẩm</Label>
                  <select
                    value={row.product_id}
                    onChange={(e) => updateItem(row.key, 'product_id', e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Chọn sản phẩm...</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Số lượng <span className="text-red-500">*</span></Label>
                  <Input
                    type="number"
                    min={1}
                    value={row.quantity}
                    onChange={(e) => updateItem(row.key, 'quantity', Number(e.target.value))}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label className="text-xs">Đơn vị</Label>
                  <select
                    value={row.unit_id}
                    onChange={(e) => updateItem(row.key, 'unit_id', e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Chọn đơn vị...</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <Label className="text-xs">Ghi chú sản phẩm</Label>
                <Input
                  placeholder="Ghi chú thêm cho sản phẩm này..."
                  value={row.notes}
                  onChange={(e) => updateItem(row.key, 'notes', e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Actions */}
      <div className="flex gap-3 pt-2 border-t">
        <Button type="submit" disabled={pending} className="gap-2">
          {pending && <Loader2 className="w-4 h-4 animate-spin" />}
          Tạo đơn hàng
        </Button>
      </div>
    </form>
  )
}
