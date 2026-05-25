'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { formatDate } from '@/lib/helpers'
import { toast } from 'sonner'
import { approveProductReceipt } from '@/app/actions/warehouse'

type Tab = 'stock' | 'receipts' | 'issues'
interface Props { stock: any[]; receipts: any[]; issues: any[] }

export function ProductStockPage({ stock, receipts, issues }: Props) {
  const [tab, setTab] = useState<Tab>('stock')
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleApprove(id: string) {
    startTransition(async () => {
      const r = await approveProductReceipt(id)
      if (r?.error) toast.error(r.error)
      else { toast.success('Đã duyệt phiếu nhập kho'); router.refresh() }
    })
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: 'stock', label: 'Tồn kho' },
    { key: 'receipts', label: `Phiếu nhập (${receipts.length})` },
    { key: 'issues', label: `Phiếu xuất (${issues.length})` },
  ]

  return (
    <div className="space-y-4">
      <div className="flex gap-1 border-b">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${tab === t.key ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'stock' && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mã</TableHead>
              <TableHead>Thành phẩm</TableHead>
              <TableHead>Đơn vị</TableHead>
              <TableHead>Số lượng tồn</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stock.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">Kho trống</TableCell></TableRow>
            ) : stock.map(s => (
              <TableRow key={s.id}>
                <TableCell className="font-mono text-sm">{s.products?.code ?? '—'}</TableCell>
                <TableCell>{s.products?.name ?? '—'}</TableCell>
                <TableCell>{s.products?.units?.name ?? '—'}</TableCell>
                <TableCell className="font-semibold">{s.quantity}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {tab === 'receipts' && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mã phiếu</TableHead>
              <TableHead>Lệnh SX</TableHead>
              <TableHead>Ngày nhập</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {receipts.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">Chưa có phiếu nhập</TableCell></TableRow>
            ) : receipts.map(r => (
              <TableRow key={r.id}>
                <TableCell className="font-mono text-sm">{r.code}</TableCell>
                <TableCell>{r.production_orders?.batch_number ?? '—'}</TableCell>
                <TableCell>{formatDate(r.receipt_date)}</TableCell>
                <TableCell>
                  <Badge variant={r.status === 'approved' ? 'default' : 'secondary'}>
                    {r.status === 'approved' ? 'Đã duyệt' : 'Chờ duyệt'}
                  </Badge>
                </TableCell>
                <TableCell>
                  {r.status === 'pending' && (
                    <Button size="sm" onClick={() => handleApprove(r.id)} disabled={isPending}>Duyệt</Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {tab === 'issues' && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Mã phiếu</TableHead>
              <TableHead>Ngày xuất</TableHead>
              <TableHead>Trạng thái</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {issues.length === 0 ? (
              <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground">Chưa có phiếu xuất</TableCell></TableRow>
            ) : issues.map(i => (
              <TableRow key={i.id}>
                <TableCell className="font-mono text-sm">{i.code}</TableCell>
                <TableCell>{formatDate(i.issue_date)}</TableCell>
                <TableCell>
                  <Badge variant={i.status === 'approved' ? 'default' : 'secondary'}>
                    {i.status === 'approved' ? 'Đã duyệt' : 'Chờ duyệt'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
