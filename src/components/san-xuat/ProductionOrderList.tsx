'use client'

import Link from 'next/link'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ProdOrderStatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/helpers'

interface Props { orders: any[] }

export function ProductionOrderList({ orders }: Props) {
  if (orders.length === 0) {
    return <p className="text-center text-muted-foreground py-8">Chưa có lệnh sản xuất nào</p>
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Số lô</TableHead>
          <TableHead>Sản phẩm</TableHead>
          <TableHead>Cỡ lô</TableHead>
          <TableHead>Trạng thái</TableHead>
          <TableHead>Ngày SX</TableHead>
          <TableHead>Ngày HSD</TableHead>
          <TableHead>Thao tác</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map(o => (
          <TableRow key={o.id}>
            <TableCell className="font-mono text-sm">{o.batch_number ?? '—'}</TableCell>
            <TableCell>{o.products ? `${o.products.code} - ${o.products.name}` : '—'}</TableCell>
            <TableCell>{o.batch_size ?? '—'}</TableCell>
            <TableCell><ProdOrderStatusBadge status={o.status} /></TableCell>
            <TableCell>{o.production_date ? formatDate(o.production_date) : '—'}</TableCell>
            <TableCell>{o.expiry_date ? formatDate(o.expiry_date) : '—'}</TableCell>
            <TableCell>
              <Link href={`/san-xuat/ke-hoach/${o.id}`} className="text-sm text-emerald-600 hover:underline">Chi tiết</Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
