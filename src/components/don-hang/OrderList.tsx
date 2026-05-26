'use client'

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { OrderStatusBadge } from '@/components/shared/StatusBadge'
import { formatDate } from '@/lib/helpers'

interface Props {
  orders: any[]
}

export function OrderList({ orders }: Props) {
  if (orders.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400">
        <p className="text-sm">Chưa có đơn hàng nào.</p>
        <p className="text-xs mt-1">Thử thay đổi bộ lọc hoặc tạo đơn mới.</p>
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
              <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Mã đơn</th>
              <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Khách hàng</th>
              <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Trạng thái</th>
              <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Ngày giao</th>
              <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Ngày tạo</th>
              <th className="px-4 py-3 font-medium text-slate-600 dark:text-slate-400">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map((order) => (
              <tr
                key={order.id}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
              >
                <td className="px-4 py-3">
                  <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded whitespace-nowrap">
                    {order.order_number ?? '—'}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                  {order.customers?.name ?? <span className="text-slate-400">—</span>}
                </td>
                <td className="px-4 py-3">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                  {formatDate(order.delivery_date)}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                  {formatDate(order.created_at)}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/don-hang/${order.id}`}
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
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`/don-hang/${order.id}`}
            className="block rounded-lg border bg-white dark:bg-slate-900 p-3 hover:border-blue-300 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                  <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                    {order.order_number ?? '—'}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {order.customers?.name ?? <span className="text-slate-400">Không có khách hàng</span>}
                </p>
                <div className="flex gap-3 mt-1 text-xs text-slate-500">
                  {order.delivery_date && (
                    <span>Giao: {formatDate(order.delivery_date)}</span>
                  )}
                  <span>Tạo: {formatDate(order.created_at)}</span>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1" />
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}
