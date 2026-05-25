'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Package, Plus, AlertTriangle, ArrowDownCircle, ArrowUpCircle } from 'lucide-react'
import { toast } from 'sonner'
import { adjustSparePartStock, deleteSparePart } from '@/app/actions/equipment'

interface Props { parts: any[] }

export function SparePartList({ parts }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [adjustId, setAdjustId]   = useState<string | null>(null)
  const [adjQty,   setAdjQty]     = useState('')
  const [adjNote,  setAdjNote]    = useState('')
  const [adjType,  setAdjType]    = useState<'in'|'out'>('in')

  const lowStock = parts.filter(p => p.stock <= p.min_stock && p.min_stock > 0)

  function handleAdjust(id: string, type: 'in'|'out') {
    setAdjustId(id); setAdjType(type); setAdjQty(''); setAdjNote('')
  }

  function submitAdjust(partId: string) {
    const qty = Number(adjQty)
    if (!qty || qty <= 0) { toast.error('Số lượng không hợp lệ'); return }
    startTransition(async () => {
      const change = adjType === 'in' ? qty : -qty
      const r = await adjustSparePartStock(partId, change, adjNote || (adjType === 'in' ? 'Nhập kho' : 'Xuất kho thủ công'))
      if (r?.error) { toast.error(r.error); return }
      toast.success(adjType === 'in' ? 'Đã nhập kho' : 'Đã xuất kho')
      setAdjustId(null)
      router.refresh()
    })
  }

  function handleDelete(id: string, name: string) {
    if (!confirm(`Xoá phụ tùng "${name}"?`)) return
    startTransition(async () => {
      const r = await deleteSparePart(id)
      if (r?.error) toast.error(r.error)
      else router.refresh()
    })
  }

  return (
    <div className="p-4 sm:p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Phụ tùng / Vật tư</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{parts.length} mặt hàng{lowStock.length > 0 && <span className="text-red-500 font-medium"> · {lowStock.length} sắp hết</span>}</p>
        </div>
        <Link href="/thiet-bi/phu-tung/new" className={buttonVariants({ size: 'sm' }) + ' gap-2'}>
          <Plus className="size-4" /> Thêm phụ tùng
        </Link>
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-4 py-3 text-sm text-amber-700 dark:text-amber-400">
          <div className="flex items-center gap-2 font-semibold mb-1"><AlertTriangle className="size-4" /> Cảnh báo tồn kho thấp</div>
          <div className="flex flex-wrap gap-2">
            {lowStock.map(p => (
              <span key={p.id} className="bg-amber-100 dark:bg-amber-900/60 px-2 py-0.5 rounded text-xs">
                {p.name}: còn {p.stock} {p.unit} (min: {p.min_stock})
              </span>
            ))}
          </div>
        </div>
      )}

      {parts.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Package className="mx-auto size-10 mb-3 opacity-30" />
          <p className="font-medium">Chưa có phụ tùng nào</p>
        </div>
      ) : (
        <div className="rounded-lg border overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Mã / Tên</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Vị trí</th>
                <th className="text-left px-4 py-3 font-medium text-muted-foreground">Nhà cung cấp</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Tồn kho</th>
                <th className="text-right px-4 py-3 font-medium text-muted-foreground">Đơn giá</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y">
              {parts.map(p => {
                const isLow = p.min_stock > 0 && p.stock <= p.min_stock
                return (
                  <tr key={p.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs text-muted-foreground">{p.code}</p>
                      <p className="font-medium">{p.name}</p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{p.location ?? '—'}</td>
                    <td className="px-4 py-3 text-muted-foreground">{p.supplier ?? '—'}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-semibold ${isLow ? 'text-red-600' : 'text-slate-900 dark:text-white'}`}>
                        {p.stock}
                      </span>
                      <span className="text-muted-foreground ml-1">{p.unit}</span>
                      {isLow && <div className="text-xs text-red-500">min: {p.min_stock}</div>}
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {p.unit_cost ? p.unit_cost.toLocaleString('vi-VN') + 'đ' : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {adjustId === p.id ? (
                          <div className="flex items-center gap-1.5">
                            <Input type="number" min="0.01" step="any" value={adjQty} onChange={e => setAdjQty(e.target.value)}
                              className="h-7 w-20 text-xs" placeholder={adjType === 'in' ? '+SL' : '-SL'} />
                            <Input value={adjNote} onChange={e => setAdjNote(e.target.value)}
                              className="h-7 w-28 text-xs" placeholder="Lý do" />
                            <Button size="sm" className="h-7 text-xs px-2" onClick={() => submitAdjust(p.id)} disabled={pending}>Lưu</Button>
                            <button onClick={() => setAdjustId(null)} className="text-muted-foreground hover:text-foreground text-xs px-1">✕</button>
                          </div>
                        ) : (
                          <>
                            <button onClick={() => handleAdjust(p.id, 'in')} title="Nhập kho"
                              className="p-1 rounded hover:bg-emerald-100 dark:hover:bg-emerald-900 text-emerald-600">
                              <ArrowDownCircle className="size-4" />
                            </button>
                            <button onClick={() => handleAdjust(p.id, 'out')} title="Xuất kho"
                              className="p-1 rounded hover:bg-amber-100 dark:hover:bg-amber-900 text-amber-600">
                              <ArrowUpCircle className="size-4" />
                            </button>
                            <button onClick={() => handleDelete(p.id, p.name)} disabled={pending}
                              className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900 text-red-500 text-xs">✕</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
