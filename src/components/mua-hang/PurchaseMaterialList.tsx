'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { Button, buttonVariants } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PurchaseStatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/helpers'
import { deletePurchaseMaterial } from '@/app/actions/purchasing'
import { toast } from 'sonner'
interface Props {
  requests: any[]
}

export function PurchaseMaterialList({ requests }: Props) {
  const [isPending, startTransition] = useTransition()

  function handleDelete(id: string) {
    startTransition(async () => {
      const r = await deletePurchaseMaterial(id)
      if (r?.error) {
        toast.error(r.error)
      } else {
        toast.success('Đã xoá phiếu mua hàng')
      }
    })
  }

  return (
    <div className="rounded-lg border bg-white dark:bg-slate-900 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50 dark:bg-slate-800/50">
            <TableHead>Mã phiếu</TableHead>
            <TableHead>Nhà cung cấp</TableHead>
            <TableHead>Người mua</TableHead>
            <TableHead>Ngày mua</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead className="w-28 text-right">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-12 text-slate-400">
                Chưa có phiếu mua hàng nào
              </TableCell>
            </TableRow>
          ) : (
            requests.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                    {r.code}
                  </span>
                </TableCell>
                <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                  {r.suppliers?.name ?? '—'}
                </TableCell>
                <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                  {r.buyer_name ?? '—'}
                </TableCell>
                <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                  {formatDate(r.purchase_date)}
                </TableCell>
                <TableCell>
                  <PurchaseStatusBadge status={r.status} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Link href={`/mua-hang/nguyen-lieu/${r.id}`} className={buttonVariants({ size: 'sm', variant: 'outline' }) + ' h-7 text-xs'}>Xem</Link>
                    {r.status === 'pending' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                        disabled={isPending}
                        onClick={() => handleDelete(r.id)}
                      >
                        Xoá
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
