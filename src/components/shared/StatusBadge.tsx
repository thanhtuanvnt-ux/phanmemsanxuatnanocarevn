'use client'

import { cn } from '@/lib/utils'

function badge(label: string, cls: string, className?: string) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', cls, className)}>
      {label}
    </span>
  )
}

const ORDER: Record<string, [string, string]> = {
  draft:            ['Nháp',             'bg-slate-100 text-slate-600'],
  pending_approval: ['Chờ duyệt',        'bg-yellow-100 text-yellow-700'],
  confirmed:        ['Đã xác nhận',      'bg-blue-100 text-blue-700'],
  approved:         ['Đã duyệt',         'bg-green-100 text-green-700'],
  rejected:         ['Từ chối',          'bg-red-100 text-red-700'],
  in_production:    ['Đang sản xuất',    'bg-purple-100 text-purple-700'],
  completed:        ['Hoàn thành',       'bg-green-100 text-green-700'],
  cancelled:        ['Đã huỷ',           'bg-gray-100 text-gray-500'],
}

const QUALITY: Record<string, [string, string]> = {
  pending: ['Chờ kiểm tra', 'bg-yellow-100 text-yellow-700'],
  passed:  ['Đạt',          'bg-green-100 text-green-700'],
  failed:  ['Không đạt',    'bg-red-100 text-red-700'],
}

const NORM: Record<string, [string, string]> = {
  draft:    ['Nháp',     'bg-slate-100 text-slate-600'],
  approved: ['Đã duyệt', 'bg-green-100 text-green-700'],
  rejected: ['Từ chối',  'bg-red-100 text-red-700'],
}

const PROD_ORDER: Record<string, [string, string]> = {
  draft:             ['Nháp',            'bg-slate-100 text-slate-600'],
  pending_approval:  ['Chờ duyệt',       'bg-yellow-100 text-yellow-700'],
  approved:          ['Đã duyệt',        'bg-blue-100 text-blue-700'],
  waiting_stock_out: ['Chờ xuất kho',    'bg-orange-100 text-orange-700'],
  stock_out_done:    ['Đã xuất kho',     'bg-cyan-100 text-cyan-700'],
  in_production:     ['Đang sản xuất',   'bg-purple-100 text-purple-700'],
  completed:         ['Hoàn thành',      'bg-green-100 text-green-700'],
  cancelled:         ['Đã huỷ',          'bg-gray-100 text-gray-500'],
}

const PURCHASE: Record<string, [string, string]> = {
  pending:   ['Chờ duyệt', 'bg-yellow-100 text-yellow-700'],
  approved:  ['Đã duyệt',  'bg-green-100 text-green-700'],
  cancelled: ['Đã huỷ',    'bg-gray-100 text-gray-500'],
}

export function OrderStatusBadge({ status, className }: { status: string; className?: string }) {
  const [label, cls] = ORDER[status] ?? [status, 'bg-slate-100 text-slate-600']
  return badge(label, cls, className)
}

export function QualityStatusBadge({ status, className }: { status: string; className?: string }) {
  const [label, cls] = QUALITY[status] ?? [status, 'bg-slate-100 text-slate-600']
  return badge(label, cls, className)
}

export function NormStatusBadge({ status, className }: { status: string; className?: string }) {
  const [label, cls] = NORM[status] ?? [status, 'bg-slate-100 text-slate-600']
  return badge(label, cls, className)
}

export function ProdOrderStatusBadge({ status, className }: { status: string; className?: string }) {
  const [label, cls] = PROD_ORDER[status] ?? [status, 'bg-slate-100 text-slate-600']
  return badge(label, cls, className)
}

export function PurchaseStatusBadge({ status, className }: { status: string; className?: string }) {
  const [label, cls] = PURCHASE[status] ?? [status, 'bg-slate-100 text-slate-600']
  return badge(label, cls, className)
}
