'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { NormStatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/helpers'

interface Props {
  norms: any[]
}

export function NormList({ norms }: Props) {
  if (norms.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400">
        <p className="text-sm">Chưa có định mức nào</p>
        <p className="text-xs mt-1">Thử thay đổi bộ lọc hoặc tạo định mức mới.</p>
      </div>
    )
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block rounded-lg border bg-white dark:bg-slate-900 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-slate-50 dark:bg-slate-800/50 text-left">
              <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Đơn hàng</th>
              <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Sản phẩm</th>
              <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Trạng thái</th>
              <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Ngày tạo</th>
              <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {norms.map((norm) => (
              <tr
                key={norm.id}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
              >
                <td className="px-4 py-3">
                  <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded whitespace-nowrap">
                    {norm.orders?.order_number ?? '—'}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {norm.products
                    ? `${norm.products.code} — ${norm.products.name}`
                    : <span className="text-slate-400">—</span>}
                </td>
                <td className="px-4 py-3">
                  <NormStatusBadge status={norm.status} />
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                  {formatDate(norm.created_at)}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/san-xuat/dinh-muc/${norm.id}`}
                    className="text-slate-400 hover:text-blue-600 transition-colors inline-flex"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {norms.map((norm) => (
          <Link
            key={norm.id}
            href={`/san-xuat/dinh-muc/${norm.id}`}
            className="block rounded-lg border bg-white dark:bg-slate-900 p-3 hover:border-blue-300 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                  <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                    {norm.orders?.order_number ?? '—'}
                  </span>
                  <NormStatusBadge status={norm.status} />
                </div>
                {norm.products && (
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    {norm.products.code} — {norm.products.name}
                  </p>
                )}
                <p className="text-xs text-slate-500 mt-0.5">{formatDate(norm.created_at)}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1" />
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}
