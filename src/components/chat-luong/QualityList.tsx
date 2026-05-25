'use client'

import Link from 'next/link'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { QualityStatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/helpers'

interface Props { inspections: any[]; basePath: string }

export function QualityList({ inspections, basePath }: Props) {
  if (inspections.length === 0) {
    return <p className="text-center text-muted-foreground py-8">Chưa có phiếu kiểm tra nào</p>
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Mã phiếu</TableHead>
          <TableHead>Đối tượng kiểm tra</TableHead>
          <TableHead>Ngày kiểm tra</TableHead>
          <TableHead>Trạng thái</TableHead>
          <TableHead>Thao tác</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {inspections.map(i => {
          const subject = i.materials?.name ?? i.products?.name ?? i.packaging_materials?.name ?? '—'
          return (
            <TableRow key={i.id}>
              <TableCell className="font-mono text-sm">{i.code}</TableCell>
              <TableCell>{subject}</TableCell>
              <TableCell>{formatDate(i.inspection_date)}</TableCell>
              <TableCell><QualityStatusBadge status={i.status} /></TableCell>
              <TableCell>
                <Link href={`${basePath}/${i.id}`} className="text-sm text-emerald-600 hover:underline">Chi tiết</Link>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
