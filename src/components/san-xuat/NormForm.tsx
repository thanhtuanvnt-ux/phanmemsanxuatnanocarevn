'use client'

import { useState, useTransition } from 'react'
import { Loader2, Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { createProductionNorm } from '@/app/actions/production'

interface Order     { id: string; order_number: string }
interface Product   { id: string; code: string; name: string }
interface Material  { id: string; code: string; name: string }
interface Packaging { id: string; code: string; name: string }
interface Unit      { id: string; name: string }

interface Props {
  orders:    Order[]
  products:  Product[]
  materials: Material[]
  packagings: Packaging[]
  units:     Unit[]
}

interface MaterialRow  { key: number; material_id: string; quantity: number; unit_id: string; notes: string }
interface PackagingRow { key: number; packaging_id: string; quantity: number; unit_id: string; notes: string }

const selectClass =
  'w-full h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring'

let keyCounter = 0
function nextKey() { return ++keyCounter }

export function NormForm({ orders, products, materials, packagings, units }: Props) {
  const [pending, startTransition] = useTransition()

  const [orderId,    setOrderId]    = useState('')
  const [productId,  setProductId]  = useState('')
  const [notes,      setNotes]      = useState('')

  const [matRows, setMatRows] = useState<MaterialRow[]>([
    { key: nextKey(), material_id: '', quantity: 1, unit_id: '', notes: '' },
  ])
  const [pkgRows, setPkgRows] = useState<PackagingRow[]>([
    { key: nextKey(), packaging_id: '', quantity: 1, unit_id: '', notes: '' },
  ])

  // Material helpers
  function addMat() {
    setMatRows((prev) => [...prev, { key: nextKey(), material_id: '', quantity: 1, unit_id: '', notes: '' }])
  }
  function removeMat(key: number) {
    setMatRows((prev) => prev.filter((r) => r.key !== key))
  }
  function updateMat(key: number, field: keyof Omit<MaterialRow, 'key'>, value: string | number) {
    setMatRows((prev) => prev.map((r) => r.key === key ? { ...r, [field]: value } : r))
  }

  // Packaging helpers
  function addPkg() {
    setPkgRows((prev) => [...prev, { key: nextKey(), packaging_id: '', quantity: 1, unit_id: '', notes: '' }])
  }
  function removePkg(key: number) {
    setPkgRows((prev) => prev.filter((r) => r.key !== key))
  }
  function updatePkg(key: number, field: keyof Omit<PackagingRow, 'key'>, value: string | number) {
    setPkgRows((prev) => prev.map((r) => r.key === key ? { ...r, [field]: value } : r))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    if (!orderId) {
      toast.error('Vui lòng chọn đơn hàng')
      return
    }

    const validMats = matRows
      .filter((r) => r.quantity > 0)
      .map((r) => ({
        material_id: r.material_id || undefined,
        quantity:    r.quantity,
        unit_id:     r.unit_id    || undefined,
        notes:       r.notes      || undefined,
      }))

    const validPkgs = pkgRows
      .filter((r) => r.quantity > 0)
      .map((r) => ({
        packaging_id: r.packaging_id || undefined,
        quantity:     r.quantity,
        unit_id:      r.unit_id      || undefined,
        notes:        r.notes        || undefined,
      }))

    startTransition(async () => {
      const result = await createProductionNorm({
        order_id:   orderId,
        product_id: productId  || undefined,
        notes:      notes      || undefined,
        materials:  validMats,
        packagings: validPkgs,
      })
      if (result?.error) toast.error(result.error)
      // On success, server action redirects automatically
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Thông tin chung */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Thông tin định mức
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium leading-none">
              Đơn hàng <span className="text-red-500">*</span>
            </label>
            <select
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              required
              className={selectClass}
            >
              <option value="">Chọn đơn hàng...</option>
              {orders.map((o) => (
                <option key={o.id} value={o.id}>{o.order_number}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium leading-none">Sản phẩm</label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className={selectClass}
            >
              <option value="">Không chọn sản phẩm</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium leading-none">Ghi chú</label>
          <Textarea
            rows={3}
            placeholder="Ghi chú thêm về định mức..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </section>

      <hr className="border-slate-200 dark:border-slate-700" />

      {/* Nguyên liệu */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Nguyên liệu
          </h2>
          <Button type="button" size="sm" variant="outline" onClick={addMat} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Thêm nguyên liệu
          </Button>
        </div>

        <div className="space-y-3">
          {matRows.map((row, idx) => (
            <div key={row.key} className="rounded-lg border bg-slate-50 dark:bg-slate-800/50 p-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Nguyên liệu {idx + 1}</span>
                {matRows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMat(row.key)}
                    className="text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium">Nguyên liệu</label>
                  <select
                    value={row.material_id}
                    onChange={(e) => updateMat(row.key, 'material_id', e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Chọn nguyên liệu...</option>
                    {materials.map((m) => (
                      <option key={m.id} value={m.id}>{m.code} — {m.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">Số lượng <span className="text-red-500">*</span></label>
                  <Input
                    type="number"
                    min={0}
                    step="any"
                    value={row.quantity}
                    onChange={(e) => updateMat(row.key, 'quantity', Number(e.target.value))}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">Đơn vị</label>
                  <select
                    value={row.unit_id}
                    onChange={(e) => updateMat(row.key, 'unit_id', e.target.value)}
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
                <label className="text-xs font-medium">Ghi chú</label>
                <Input
                  placeholder="Ghi chú nguyên liệu..."
                  value={row.notes}
                  onChange={(e) => updateMat(row.key, 'notes', e.target.value)}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <hr className="border-slate-200 dark:border-slate-700" />

      {/* Bao bì */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Bao bì
          </h2>
          <Button type="button" size="sm" variant="outline" onClick={addPkg} className="gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Thêm bao bì
          </Button>
        </div>

        <div className="space-y-3">
          {pkgRows.map((row, idx) => (
            <div key={row.key} className="rounded-lg border bg-slate-50 dark:bg-slate-800/50 p-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Bao bì {idx + 1}</span>
                {pkgRows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePkg(row.key)}
                    className="text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium">Bao bì</label>
                  <select
                    value={row.packaging_id}
                    onChange={(e) => updatePkg(row.key, 'packaging_id', e.target.value)}
                    className={selectClass}
                  >
                    <option value="">Chọn bao bì...</option>
                    {packagings.map((p) => (
                      <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">Số lượng <span className="text-red-500">*</span></label>
                  <Input
                    type="number"
                    min={0}
                    step="any"
                    value={row.quantity}
                    onChange={(e) => updatePkg(row.key, 'quantity', Number(e.target.value))}
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">Đơn vị</label>
                  <select
                    value={row.unit_id}
                    onChange={(e) => updatePkg(row.key, 'unit_id', e.target.value)}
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
                <label className="text-xs font-medium">Ghi chú</label>
                <Input
                  placeholder="Ghi chú bao bì..."
                  value={row.notes}
                  onChange={(e) => updatePkg(row.key, 'notes', e.target.value)}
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
          Tạo định mức
        </Button>
      </div>
    </form>
  )
}
