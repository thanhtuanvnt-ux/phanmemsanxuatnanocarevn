'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ProdOrderStatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/helpers'
import { toast } from 'sonner'
import { updateProductionOrderStatus } from '@/app/actions/production'

interface Props { po: any; consumables: any[] }

export function ProductionOrderDetail({ po, consumables }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function changeStatus(status: string) {
    startTransition(async () => {
      const r = await updateProductionOrderStatus(po.id, status)
      if (r?.error) toast.error(r.error)
      else { toast.success('Đã cập nhật trạng thái'); router.refresh() }
    })
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-4xl mx-auto">
      <Link href="/san-xuat/ke-hoach" className="text-sm text-muted-foreground hover:underline">← Kế hoạch sản xuất</Link>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">Lệnh Sản Xuất</h1>
          <ProdOrderStatusBadge status={po.status} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {po.status === 'draft' && (
            <Button onClick={() => changeStatus('approved')} disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700">Phê duyệt</Button>
          )}
          {po.status === 'approved' && (
            <Button onClick={() => changeStatus('in_production')} disabled={isPending} className="bg-blue-600 hover:bg-blue-700">Bắt đầu sản xuất</Button>
          )}
          {po.status === 'in_production' && (
            <Button onClick={() => changeStatus('completed')} disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700">Hoàn thành</Button>
          )}
          {!['completed', 'cancelled'].includes(po.status) && (
            <Button variant="destructive" onClick={() => changeStatus('cancelled')} disabled={isPending}>Huỷ</Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Thông tin lệnh sản xuất</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
          <div><span className="text-muted-foreground">Sản phẩm:</span> <span className="font-medium">{po.products ? `${po.products.code} - ${po.products.name}` : '—'}</span></div>
          <div><span className="text-muted-foreground">Số lô:</span> <span className="font-mono">{po.batch_number ?? '—'}</span></div>
          <div><span className="text-muted-foreground">Cỡ lô:</span> <span>{po.batch_size ?? '—'}</span></div>
          <div><span className="text-muted-foreground">Số đăng ký:</span> <span>{po.reg_number ?? '—'}</span></div>
          <div><span className="text-muted-foreground">Đơn hàng:</span> <span>{po.orders?.code ?? '—'}</span></div>
          <div><span className="text-muted-foreground">Ngày SX:</span> <span>{po.production_date ? formatDate(po.production_date) : '—'}</span></div>
          <div><span className="text-muted-foreground">Ngày HSD:</span> <span>{po.expiry_date ? formatDate(po.expiry_date) : '—'}</span></div>
          <div><span className="text-muted-foreground">Người tạo:</span> <span>{po.profiles?.full_name ?? '—'}</span></div>
          {po.tech_norm && (
            <div className="col-span-2 sm:col-span-3">
              <span className="text-muted-foreground">Tiêu chuẩn kỹ thuật:</span>
              <p className="mt-1 whitespace-pre-wrap text-sm">{po.tech_norm}</p>
            </div>
          )}
          {po.notes && (
            <div className="col-span-2 sm:col-span-3"><span className="text-muted-foreground">Ghi chú:</span> <span>{po.notes}</span></div>
          )}
        </CardContent>
      </Card>

      {consumables.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Vật tư tiêu hao</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tên vật tư</TableHead>
                  <TableHead>Số lượng</TableHead>
                  <TableHead>Đơn vị</TableHead>
                  <TableHead>Ghi chú</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {consumables.map(c => (
                  <TableRow key={c.id}>
                    <TableCell>{c.name}</TableCell>
                    <TableCell>{c.quantity}</TableCell>
                    <TableCell>{c.units?.name ?? '—'}</TableCell>
                    <TableCell>{c.notes ?? '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
