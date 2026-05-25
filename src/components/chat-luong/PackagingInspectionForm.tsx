'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { createPackagingInspection } from '@/app/actions/quality'

interface Req { requirement: string; method: string; standard: string; result: string; passed: boolean | null }
interface Props { packagings: any[]; receipts: any[] }

export function PackagingInspectionForm({ packagings, receipts }: Props) {
  const [isPending, startTransition] = useTransition()
  const [packagingId, setPackagingId] = useState('')
  const [receiptId, setReceiptId] = useState('')
  const [reqs, setReqs] = useState<Req[]>([{ requirement: '', method: '', standard: '', result: '', passed: null }])

  function addReq() { setReqs(r => [...r, { requirement: '', method: '', standard: '', result: '', passed: null }]) }
  function removeReq(i: number) { setReqs(r => r.filter((_, idx) => idx !== i)) }
  function updateReq(i: number, field: keyof Req, value: string | boolean | null) {
    setReqs(r => r.map((req, idx) => idx === i ? { ...req, [field]: value } : req))
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const data = {
      packaging_id: packagingId || undefined,
      receipt_id: receiptId || undefined,
      inspection_date: fd.get('inspection_date') as string,
      notes: fd.get('notes') as string || undefined,
      requirements: reqs.filter(r => r.requirement).map(r => ({
        requirement: r.requirement,
        method: r.method || undefined,
        standard: r.standard || undefined,
        result: r.result || undefined,
        passed: r.passed ?? undefined,
      })),
    }
    startTransition(async () => {
      const res = await createPackagingInspection(data)
      if (res?.error) toast.error(res.error)
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">Bao bì</label>
          <Select value={packagingId} onValueChange={(v) => setPackagingId(v ?? '')}>
            <SelectTrigger><SelectValue placeholder="Chọn bao bì" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Không chọn</SelectItem>
              {packagings.map(p => <SelectItem key={p.id} value={p.id}>{p.code} - {p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Phiếu nhập kho</label>
          <Select value={receiptId} onValueChange={(v) => setReceiptId(v ?? '')}>
            <SelectTrigger><SelectValue placeholder="Chọn phiếu nhập" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Không chọn</SelectItem>
              {receipts.map(r => <SelectItem key={r.id} value={r.id}>{r.code}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Ngày kiểm tra *</label>
          <Input name="inspection_date" type="date" required />
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-sm font-medium">Ghi chú</label>
        <Textarea name="notes" placeholder="Ghi chú chung" />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Chỉ tiêu kiểm tra</h3>
          <Button type="button" variant="outline" size="sm" onClick={addReq}>+ Thêm chỉ tiêu</Button>
        </div>
        {reqs.map((req, i) => (
          <Card key={i}>
            <CardContent className="pt-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input placeholder="Chỉ tiêu *" value={req.requirement} onChange={e => updateReq(i, 'requirement', e.target.value)} />
                <Input placeholder="Phương pháp" value={req.method} onChange={e => updateReq(i, 'method', e.target.value)} />
                <Input placeholder="Tiêu chuẩn" value={req.standard} onChange={e => updateReq(i, 'standard', e.target.value)} />
                <Input placeholder="Kết quả" value={req.result} onChange={e => updateReq(i, 'result', e.target.value)} />
              </div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={req.passed === true}
                    onChange={e => updateReq(i, 'passed', e.target.checked ? true : null)}
                    className="h-4 w-4 rounded border-gray-300"
                  />
                  Đạt
                </label>
                {reqs.length > 1 && (
                  <Button type="button" variant="destructive" size="sm" onClick={() => removeReq(i)}>Xoá</Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>{isPending ? 'Đang tạo...' : 'Tạo phiếu kiểm tra'}</Button>
      </div>
    </form>
  )
}
