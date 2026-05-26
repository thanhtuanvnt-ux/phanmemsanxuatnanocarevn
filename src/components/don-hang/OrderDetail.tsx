'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ChevronLeft,
  Loader2,
  CheckCircle,
  Play,
  Flag,
  XCircle,
  Trash2,
  User,
  Calendar,
  FileText,
  MapPin,
  Phone,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { OrderStatusBadge } from '@/components/shared/StatusBadge'
import { formatDate, formatDatetime } from '@/lib/helpers'
import { updateOrderStatus, deleteOrder } from '@/app/actions/orders'
import type { OrderStatus } from '@/types'

interface Props {
  order:   any
  items:   any[]
  history: any[]
}

export function OrderDetail({ order, items, history }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const status: string    = order.status
  const orderStatus       = order.status as OrderStatus

  function handleStatus(newStatus: string, note?: string) {
    startTransition(async () => {
      const result = await updateOrderStatus(order.id, newStatus, note)
      if (result?.error) toast.error(result.error)
      else toast.success('Đã cập nhật trạng thái')
    })
  }

  function handleDelete() {
    if (!confirm('Bạn có chắc muốn xoá đơn hàng này?')) return
    startTransition(async () => {
      const result = await deleteOrder(order.id)
      if (result?.error) toast.error(result.error)
      // On success, server action redirects to /don-hang
    })
  }

  return (
    <div className="p-4 sm:p-6 max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <Link
          href="/don-hang"
          className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors mt-1"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-mono text-sm bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-medium">
              {order.order_number ?? order.id}
            </span>
            <OrderStatusBadge status={orderStatus} />
          </div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Chi tiết đơn hàng
          </h1>
        </div>
      </div>

      {/* Action buttons */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Hành động
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ActionButtons
            status={status}
            pending={pending}
            onStatus={handleStatus}
            onDelete={handleDelete}
          />
        </CardContent>
      </Card>

      {/* Info + Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order info */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Thông tin đơn hàng
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <MetaRow icon={User} label="Khách hàng">
              {order.customers?.name ?? <span className="text-slate-400">—</span>}
            </MetaRow>
            {order.customers?.phone && (
              <MetaRow icon={Phone} label="Điện thoại">
                {order.customers.phone}
              </MetaRow>
            )}
            {order.customers?.address && (
              <MetaRow icon={MapPin} label="Địa chỉ">
                {order.customers.address}
              </MetaRow>
            )}
            <MetaRow icon={Calendar} label="Ngày giao hàng">
              {formatDate(order.delivery_date)}
            </MetaRow>
            <MetaRow icon={Calendar} label="Ngày tạo">
              {formatDatetime(order.created_at)}
            </MetaRow>
            {order.notes && (
              <MetaRow icon={FileText} label="Ghi chú">
                <span className="whitespace-pre-wrap">{order.notes}</span>
              </MetaRow>
            )}
          </CardContent>
        </Card>

        {/* Order history timeline */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Lịch sử ({history.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <p className="text-sm text-slate-400">Chưa có lịch sử.</p>
            ) : (
              <ol className="relative border-l border-slate-200 dark:border-slate-700 space-y-4 ml-2">
                {history.map((h) => (
                  <li key={h.id} className="ml-4">
                    <div className="absolute -left-1.5 mt-1.5 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 bg-blue-500" />
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {h.action ?? h.status}
                    </p>
                    {h.note && (
                      <p className="text-xs text-slate-500 mt-0.5">{h.note}</p>
                    )}
                    <div className="flex gap-2 mt-1 text-xs text-slate-400">
                      {h.profiles?.full_name && <span>{h.profiles.full_name}</span>}
                      <span>{formatDatetime(h.created_at)}</span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Items table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            Sản phẩm ({items.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="text-sm text-slate-400 p-6">Chưa có sản phẩm.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>Số lượng</TableHead>
                  <TableHead>Đơn vị</TableHead>
                  <TableHead>Ghi chú</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      {item.products ? (
                        <div>
                          <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded mr-1.5">
                            {item.products.code}
                          </span>
                          {item.products.name}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>
                      {item.units?.name ?? <span className="text-slate-400">—</span>}
                    </TableCell>
                    <TableCell className="text-slate-500 text-xs">
                      {item.notes ?? '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// ── Action Buttons ─────────────────────────────────────────────

interface ActionButtonsProps {
  status:   string
  pending:  boolean
  onStatus: (status: string, note?: string) => void
  onDelete: () => void
}

function ActionButtons({ status, pending, onStatus, onDelete }: ActionButtonsProps) {
  const btnClass = (variant: string) =>
    `inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors disabled:opacity-50 ${variant}`

  const actions: { show: boolean; label: string; cls: string; icon: React.ElementType; onClick: () => void }[] = [
    {
      show:    status === 'draft',
      label:   'Xác nhận',
      cls:     'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900/50',
      icon:    CheckCircle,
      onClick: () => onStatus('pending_approval'),
    },
    {
      show:    status === 'pending_approval',
      label:   'Duyệt đơn',
      cls:     'bg-green-50 text-green-700 border-green-200 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/50',
      icon:    Flag,
      onClick: () => onStatus('approved'),
    },
    {
      show:    status === 'approved',
      label:   'Bắt đầu sản xuất',
      cls:     'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100 dark:bg-purple-900/20 dark:text-purple-400 dark:border-purple-900/50',
      icon:    Play,
      onClick: () => onStatus('in_production'),
    },
    {
      show:    status === 'in_production',
      label:   'Hoàn thành',
      cls:     'bg-green-50 text-green-700 border-green-200 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/50',
      icon:    CheckCircle,
      onClick: () => onStatus('completed'),
    },
    {
      show:    status !== 'completed' && status !== 'cancelled',
      label:   'Huỷ đơn',
      cls:     'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
      icon:    XCircle,
      onClick: () => onStatus('cancelled'),
    },
    {
      show:    status === 'draft',
      label:   'Xoá',
      cls:     'bg-red-50 text-red-600 border-red-200 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/50',
      icon:    Trash2,
      onClick: onDelete,
    },
  ]

  const visible = actions.filter((a) => a.show)

  if (visible.length === 0) {
    return <p className="text-sm text-slate-400">Không có hành động khả dụng.</p>
  }

  return (
    <div className="flex flex-wrap gap-2">
      {visible.map((a) => {
        const Icon = a.icon
        return (
          <button
            key={a.label}
            onClick={a.onClick}
            disabled={pending}
            className={btnClass(a.cls)}
          >
            {pending ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Icon className="w-3.5 h-3.5" />
            )}
            {a.label}
          </button>
        )
      })}
    </div>
  )
}

// ── MetaRow helper ─────────────────────────────────────────────

function MetaRow({
  icon: Icon,
  label,
  children,
}: {
  icon:     React.ElementType
  label:    string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-xs text-slate-500 mb-0.5">{label}</p>
        <div className="text-sm text-slate-900 dark:text-white">{children}</div>
      </div>
    </div>
  )
}
