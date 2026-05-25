'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { QualityStatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/helpers'
import { toast } from 'sonner'
import {
  approveMaterialInspection,
  approveProductInspection,
  approvePackagingInspection,
} from '@/app/actions/quality'

type InspectionType = 'material' | 'product' | 'packaging'
interface Props { insp: any; items: any[]; backPath: string; inspectionType: InspectionType }

export function QualityInspectionDetail({ insp, items, backPath, inspectionType }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  async function approve(status: 'passed' | 'failed') {
    const fn = inspectionType === 'material'
      ? approveMaterialInspection
      : inspectionType === 'product'
        ? approveProductInspection
        : approvePackagingInspection
    const r = await fn(insp.id, status)
    return r
  }

  function handleApprove(status: 'passed' | 'failed') {
    startTransition(async () => {
      const r = await approve(status)
      if (r?.error) toast.error(r.error)
      else {
        toast.success(status === 'passed' ? 'Đạt tiêu chuẩn' : 'Không đạt tiêu chuẩn')
        router.refresh()
      }
    })
  }

  const subject = insp.materials?.name ?? insp.products?.name ?? insp.packaging_materials?.name ?? '—'

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-4xl mx-auto">
      <Link href={backPath} className="text-sm text-muted-foreground hover:underline">← Danh sách kiểm tra</Link>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">{insp.code}</h1>
          <QualityStatusBadge status={insp.status} />
        </div>
        {insp.status === 'pending' && (
          <div className="flex gap-2">
            <Button onClick={() => handleApprove('passed')} disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700">Đạt</Button>
            <Button variant="destructive" onClick={() => handleApprove('failed')} disabled={isPending}>Không đạt</Button>
          </div>
        )}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Thông tin phiếu kiểm tra</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 text-sm">
          <div><span className="text-muted-foreground">Đối tượng kiểm tra:</span> <span className="font-medium">{subject}</span></div>
          <div><span className="text-muted-foreground">Ngày kiểm tra:</span> <span>{formatDate(insp.inspection_date)}</span></div>
          <div><span className="text-muted-foreground">Người tạo:</span> <span>{insp.profiles?.full_name ?? '—'}</span></div>
          {insp.notes && <div className="col-span-2"><span className="text-muted-foreground">Ghi chú:</span> <span>{insp.notes}</span></div>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Chỉ tiêu kiểm tra</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Chỉ tiêu</TableHead>
                <TableHead>Phương pháp</TableHead>
                <TableHead>Tiêu chuẩn</TableHead>
                <TableHead>Kết quả</TableHead>
                <TableHead>Đạt/Không</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">Không có chỉ tiêu</TableCell></TableRow>
              ) : items.map(item => (
                <TableRow key={item.id}>
                  <TableCell>{item.requirement}</TableCell>
                  <TableCell>{item.method ?? '—'}</TableCell>
                  <TableCell>{item.standard ?? '—'}</TableCell>
                  <TableCell>{item.result ?? '—'}</TableCell>
                  <TableCell>
                    {item.passed === true && <Badge className="bg-emerald-600">Đạt</Badge>}
                    {item.passed === false && <Badge variant="destructive">Không đạt</Badge>}
                    {item.passed === null && <Badge variant="secondary">Chưa kết luận</Badge>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
