'use client'

import { useState, useTransition } from 'react'
import { Loader2, Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { createOrder } from '@/app/actions/orders'
import { createProduct } from '@/app/actions/catalog'
import { createCustomer } from '@/app/actions/system'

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

export function OrderForm({ customers, products: initialProducts, units }: Props) {
  const [pending,         startTransition]         = useTransition()
  const [quickProdPending, startQuickProdTransition] = useTransition()
  const [quickCustPending, startQuickCustTransition] = useTransition()

  const [customerId,   setCustomerId]   = useState('')
  const [deliveryDate, setDeliveryDate] = useState('')
  const [notes,        setNotes]        = useState('')
  const [items,        setItems]        = useState<ItemRow[]>([
    { key: nextKey(), product_id: '', quantity: 1, unit_id: '', notes: '' },
  ])

  // Local lists — grow when user quick-creates
  const [productList,  setProductList]  = useState<Product[]>(initialProducts)
  const [customerList, setCustomerList] = useState<Customer[]>(customers)

  // Quick-create product state
  const [quickProdOpen,  setQuickProdOpen]  = useState(false)
  const [targetRowKey,   setTargetRowKey]   = useState<number | null>(null)
  const [quickProdName,  setQuickProdName]  = useState('')
  const [quickProdUnit,  setQuickProdUnit]  = useState('')

  // Quick-create customer state
  const [quickCustOpen,  setQuickCustOpen]  = useState(false)
  const [quickCustName,  setQuickCustName]  = useState('')
  const [quickCustPhone, setQuickCustPhone] = useState('')
  const [quickCustAddr,  setQuickCustAddr]  = useState('')

  function openQuickProduct(rowKey: number) {
    setTargetRowKey(rowKey)
    setQuickProdName('')
    setQuickProdUnit('')
    setQuickProdOpen(true)
  }

  function handleQuickProduct(e: React.FormEvent) {
    e.preventDefault()
    if (!quickProdName.trim()) { toast.error('Vui lòng nhập tên sản phẩm'); return }

    const fd = new FormData()
    fd.set('name', quickProdName.trim())
    if (quickProdUnit) fd.set('unit_id', quickProdUnit)

    startQuickProdTransition(async () => {
      const result = await createProduct(fd)
      if (result?.error) { toast.error(result.error); return }
      if (result?.product) {
        const p = result.product
        setProductList(prev => [...prev, p])
        if (targetRowKey !== null) {
          updateItem(targetRowKey, 'product_id', p.id)
          if (quickProdUnit) updateItem(targetRowKey, 'unit_id', quickProdUnit)
        }
        toast.success(`Đã thêm: ${p.code} — ${p.name}`)
        setQuickProdOpen(false)
      }
    })
  }

  function handleQuickCustomer(e: React.FormEvent) {
    e.preventDefault()
    if (!quickCustName.trim()) { toast.error('Vui lòng nhập tên khách hàng'); return }

    const fd = new FormData()
    fd.set('name', quickCustName.trim())
    if (quickCustPhone) fd.set('phone', quickCustPhone.trim())
    if (quickCustAddr)  fd.set('address', quickCustAddr.trim())

    startQuickCustTransition(async () => {
      const result = await createCustomer(fd)
      if (result?.error) { toast.error(result.error); return }
      if (result?.customer) {
        const c = result.customer
        setCustomerList(prev => [...prev, c])
        setCustomerId(c.id)
        toast.success(`Đã thêm khách hàng: ${c.name}`)
        setQuickCustOpen(false)
        setQuickCustName(''); setQuickCustPhone(''); setQuickCustAddr('')
      }
    })
  }

  function addItem() {
    setItems(prev => [...prev, { key: nextKey(), product_id: '', quantity: 1, unit_id: '', notes: '' }])
  }

  function removeItem(key: number) {
    setItems(prev => prev.filter(r => r.key !== key))
  }

  function updateItem(key: number, field: keyof Omit<ItemRow, 'key'>, value: string | number) {
    setItems(prev => prev.map(r => r.key === key ? { ...r, [field]: value } : r))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const validItems = items
      .filter(r => r.quantity > 0)
      .map(r => ({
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
        customer_id:   customerId   || undefined,
        delivery_date: deliveryDate || undefined,
        notes:         notes        || undefined,
        items:         validItems,
      })
      if (result?.error) toast.error(result.error)
    })
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Thông tin đơn hàng */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Thông tin đơn hàng
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="customer_id">Khách hàng</Label>
              <div className="flex gap-1.5">
                <select
                  id="customer_id"
                  value={customerId}
                  onChange={e => setCustomerId(e.target.value)}
                  className={selectClass}
                >
                  <option value="">Không chọn khách hàng</option>
                  {customerList.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => { setQuickCustName(''); setQuickCustPhone(''); setQuickCustAddr(''); setQuickCustOpen(true) }}
                  title="Thêm khách hàng mới nhanh"
                  className="h-10 w-10 flex-shrink-0 flex items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-slate-400 hover:border-emerald-500 hover:text-emerald-500 dark:hover:border-emerald-400 dark:hover:text-emerald-400 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="delivery_date">Ngày giao hàng</Label>
              <Input
                id="delivery_date"
                type="date"
                value={deliveryDate}
                onChange={e => setDeliveryDate(e.target.value)}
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
              onChange={e => setNotes(e.target.value)}
            />
          </div>
        </section>

        <Separator />

        {/* Sản phẩm */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Sản phẩm
            </h2>
            <Button type="button" size="sm" variant="outline" onClick={addItem} className="gap-1.5">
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
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Product select + quick-create button */}
                  <div className="sm:col-span-1 space-y-1">
                    <Label className="text-xs">Sản phẩm</Label>
                    <div className="flex gap-1.5">
                      <select
                        value={row.product_id}
                        onChange={e => updateItem(row.key, 'product_id', e.target.value)}
                        className={selectClass}
                      >
                        <option value="">Chọn sản phẩm...</option>
                        {productList.map(p => (
                          <option key={p.id} value={p.id}>{p.code} — {p.name}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => openQuickProduct(row.key)}
                        title="Khai báo sản phẩm mới nhanh"
                        className="h-10 w-10 flex-shrink-0 flex items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-slate-600 text-slate-400 hover:border-emerald-500 hover:text-emerald-500 dark:hover:border-emerald-400 dark:hover:text-emerald-400 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Số lượng <span className="text-red-500">*</span></Label>
                    <Input
                      type="number"
                      min={1}
                      value={row.quantity}
                      onChange={e => updateItem(row.key, 'quantity', Number(e.target.value))}
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs">Đơn vị</Label>
                    <select
                      value={row.unit_id}
                      onChange={e => updateItem(row.key, 'unit_id', e.target.value)}
                      className={selectClass}
                    >
                      <option value="">Chọn đơn vị...</option>
                      {units.map(u => (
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
                    onChange={e => updateItem(row.key, 'notes', e.target.value)}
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

      {/* Quick-create product dialog */}
      <Dialog open={quickProdOpen} onOpenChange={setQuickProdOpen}>
        <DialogContent className="max-w-sm">
          <DialogTitle>Khai báo sản phẩm nhanh</DialogTitle>
          <p className="text-xs text-slate-500 -mt-1">
            Mã (TP-XXXXX) tự động tạo. Sản phẩm sẽ được chọn ngay vào dòng hiện tại.
          </p>
          <form onSubmit={handleQuickProduct} className="space-y-4 mt-1">
            <div className="space-y-1.5">
              <Label htmlFor="qp-name">Tên sản phẩm <span className="text-red-500">*</span></Label>
              <Input
                id="qp-name"
                value={quickProdName}
                onChange={e => setQuickProdName(e.target.value)}
                placeholder="VD: Viên uống canxi nano..."
                autoFocus
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qp-unit">Đơn vị tính</Label>
              <select
                id="qp-unit"
                value={quickProdUnit}
                onChange={e => setQuickProdUnit(e.target.value)}
                className={selectClass}
              >
                <option value="">Chọn đơn vị...</option>
                {units.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-md px-3 py-2">
              Bổ sung thêm (số ĐK, kích cỡ lô...) tại <strong>Danh mục → Thành phẩm</strong> sau.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setQuickProdOpen(false)} disabled={quickProdPending}>Huỷ</Button>
              <Button type="submit" disabled={quickProdPending} className="gap-2">
                {quickProdPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Thêm sản phẩm
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Quick-create customer dialog */}
      <Dialog open={quickCustOpen} onOpenChange={setQuickCustOpen}>
        <DialogContent className="max-w-sm">
          <DialogTitle>Thêm khách hàng nhanh</DialogTitle>
          <p className="text-xs text-slate-500 -mt-1">
            Mã khách hàng (KH-XXXX) tự động tạo. Khách hàng sẽ được chọn ngay sau khi thêm.
          </p>
          <form onSubmit={handleQuickCustomer} className="space-y-4 mt-1">
            <div className="space-y-1.5">
              <Label htmlFor="qc-name">Tên khách hàng <span className="text-red-500">*</span></Label>
              <Input
                id="qc-name"
                value={quickCustName}
                onChange={e => setQuickCustName(e.target.value)}
                placeholder="VD: Công ty TNHH ABC..."
                autoFocus
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qc-phone">Số điện thoại</Label>
              <Input
                id="qc-phone"
                value={quickCustPhone}
                onChange={e => setQuickCustPhone(e.target.value)}
                placeholder="0912 345 678"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="qc-addr">Địa chỉ</Label>
              <Input
                id="qc-addr"
                value={quickCustAddr}
                onChange={e => setQuickCustAddr(e.target.value)}
                placeholder="Số nhà, đường, quận, tỉnh..."
              />
            </div>
            <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-md px-3 py-2">
              Bổ sung thêm (email, mã số thuế...) tại <strong>Hệ thống → Khách hàng</strong> sau.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setQuickCustOpen(false)} disabled={quickCustPending}>Huỷ</Button>
              <Button type="submit" disabled={quickCustPending} className="gap-2">
                {quickCustPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Thêm khách hàng
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
