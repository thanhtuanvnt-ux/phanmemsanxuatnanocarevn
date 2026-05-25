'use client'

import { useTransition } from 'react'
import Link from 'next/link'
import { Button, buttonVariants } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { PurchaseStatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/helpers'
import { toast } from 'sonner'
import {
  approvePurchaseMaterial, rejectPurchaseMaterial,
  approvePurchasePackaging, rejectPurchasePackaging,
} from '@/app/actions/purchasing'

type PurchaseType = 'material' | 'packaging'

interface Props {
  request: any
  items: any[]
  type: PurchaseType
  backHref: string
}

export function PurchaseDetail({ request, items, type, backHref }: Props) {
  const [isPending, startTransition] = useTransition()

  const approveFn = type === 'material' ? approvePurchaseMaterial : approvePurchasePackaging
  const rejectFn  = type === 'material' ? rejectPurchaseMaterial  : rejectPurchasePackaging

  function handleApprove() {
    startTransition(async () => {
      const r = await approveFn(request.id)
      if (r?.error) toast.error(r.error)
      else toast.success('Đã duyệt phiếu mua hàng')
    })
  }

  function handleReject() {
    startTransition(async () => {
      const r = await rejectFn(request.id)
      if (r?.error) toast.error(r.error)
      else toast.success('Đã từ chối phiếu mua hàng')
    })
  }

  const itemLabel = type === 'material' ? 'Nguyên liệu' : 'Bao bì'

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl">
      {/* Back + header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <Link href={backHref} className={buttonVariants({ variant: 'outline', size: 'sm' }) + ' mb-3'}>
            ← Quay lại
          </Link>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            {request.code}
          </h1>
          <div className="mt-1">
            <PurchaseStatusBadge status={request.status} />
          </div>
        </div>
        {request.status === 'pending' && (
          <div className="flex gap-2 mt-8">
            <Button
              variant="outline"
              size="sm"
              className="text-red-600 border-red-300 hover:bg-red-50"
              disabled={isPending}
              onClick={handleReject}
            >
              Từ chối
            </Button>
            <Button size="sm" disabled={isPending} onClick={handleApprove}>
              Duyệt phiếu
            </Button>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="rounded-lg border bg-white dark:bg-slate-900 p-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
        <div>
          <p className="text-slate-500 text-xs">Nhà cung cấp</p>
          <p className="font-medium mt-0.5">{request.suppliers?.name ?? '—'}</p>
        </div>
        <div>
          <p className="text-slate-500 text-xs">Người mua</p>
          <p className="font-medium mt-0.5">{request.buyer_name ?? '—'}</p>
        </div>
        <div>
          <p className="text-slate-500 text-xs">Ngày mua</p>
          <p className="font-medium mt-0.5">{request.purchase_date ? formatDate(request.purchase_date) : '—'}</p>
        </div>
        <div>
          <p className="text-slate-500 text-xs">Số chứng từ</p>
          <p className="font-medium mt-0.5">{request.voucher_ref ?? '—'}</p>
        </div>
        {request.notes && (
          <div className="col-span-2">
            <p className="text-slate-500 text-xs">Ghi chú</p>
            <p className="font-medium mt-0.5">{request.notes}</p>
          </div>
        )}
      </div>

      {/* Items */}
      <div>
        <h2 className="text-base font-semibold mb-2">Danh sách {itemLabel}</h2>
        <div className="rounded-lg border bg-white dark:bg-slate-900 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/50">
                <TableHead>{itemLabel}</TableHead>
                <TableHead>Số lượng</TableHead>
                <TableHead>Đơn vị</TableHead>
                <TableHead>Ghi chú</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-slate-400">
                    Không có dòng hàng
                  </TableCell>
                </TableRow>
              ) : items.map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    {type === 'material'
                      ? (item.materials?.name ?? item.material_id ?? '—')
                      : (item.packaging?.name ?? item.packaging_id ?? '—')}
                  </TableCell>
                  <TableCell>{item.quantity ?? '—'}</TableCell>
                  <TableCell className="text-slate-500">{item.units?.name ?? '—'}</TableCell>
                  <TableCell className="text-slate-500">{item.notes ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
