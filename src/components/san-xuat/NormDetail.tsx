'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { NormStatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/helpers'
import { toast } from 'sonner'
import { approveNorm, rejectNorm } from '@/app/actions/production'

interface Props { norm: any; matItems: any[]; pkgItems: any[] }

export function NormDetail({ norm, matItems, pkgItems }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleApprove() {
    startTransition(async () => {
      const r = await approveNorm(norm.id)
      if (r?.error) toast.error(r.error)
      else { toast.success('Đã phê duyệt định mức'); router.refresh() }
    })
  }

  function handleReject() {
    startTransition(async () => {
      const r = await rejectNorm(norm.id)
      if (r?.error) toast.error(r.error)
      else { toast.success('Đã từ chối định mức'); router.refresh() }
    })
  }

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-4xl mx-auto">
      <div className="flex items-center gap-2">
        <Link href="/san-xuat/dinh-muc" className="text-sm text-muted-foreground hover:underline">← Định mức sản xuất</Link>
      </div>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">Định Mức Sản Xuất</h1>
          <NormStatusBadge status={norm.status} />
        </div>
        {norm.status === 'draft' && (
          <div className="flex gap-2">
            <Button onClick={handleApprove} disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700">Phê duyệt</Button>
            <Button variant="destructive" onClick={handleReject} disabled={isPending}>Từ chối</Button>
          </div>
        )}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Thông tin định mức</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 text-sm">
          <div><span className="text-muted-foreground">Đơn hàng:</span> <span className="font-medium">{norm.orders?.order_number ?? '—'}</span></div>
          <div><span className="text-muted-foreground">Sản phẩm:</span> <span className="font-medium">{norm.products ? `${norm.products.code} - ${norm.products.name}` : '—'}</span></div>
          <div><span className="text-muted-foreground">Người tạo:</span> <span>{norm.profiles?.full_name ?? '—'}</span></div>
          <div><span className="text-muted-foreground">Ngày tạo:</span> <span>{formatDate(norm.created_at)}</span></div>
          {norm.notes && <div className="col-span-2"><span className="text-muted-foreground">Ghi chú:</span> <span>{norm.notes}</span></div>}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Nguyên liệu</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nguyên liệu</TableHead>
                <TableHead>Số lượng</TableHead>
                <TableHead>Đơn vị</TableHead>
                <TableHead>Ghi chú</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matItems.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">Không có nguyên liệu</TableCell></TableRow>
              ) : matItems.map(m => (
                <TableRow key={m.id}>
                  <TableCell>{m.materials ? `${m.materials.code} - ${m.materials.name}` : '—'}</TableCell>
                  <TableCell>{m.quantity}</TableCell>
                  <TableCell>{m.units?.name ?? '—'}</TableCell>
                  <TableCell>{m.notes ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Bao bì</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bao bì</TableHead>
                <TableHead>Số lượng</TableHead>
                <TableHead>Đơn vị</TableHead>
                <TableHead>Ghi chú</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pkgItems.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">Không có bao bì</TableCell></TableRow>
              ) : pkgItems.map(p => (
                <TableRow key={p.id}>
                  <TableCell>{p.packaging_materials ? `${p.packaging_materials.code} - ${p.packaging_materials.name}` : '—'}</TableCell>
                  <TableCell>{p.quantity}</TableCell>
                  <TableCell>{p.units?.name ?? '—'}</TableCell>
                  <TableCell>{p.notes ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
