export const ORDER_STATUS_COLOR: Record<string, string> = {
  draft:            'bg-slate-100 text-slate-600',
  pending_approval: 'bg-yellow-100 text-yellow-700',
  confirmed:        'bg-blue-100 text-blue-700',
  approved:         'bg-green-100 text-green-700',
  rejected:         'bg-red-100 text-red-700',
  in_production:    'bg-purple-100 text-purple-700',
  completed:        'bg-blue-100 text-blue-700',
  cancelled:        'bg-gray-100 text-gray-500',
}

export const PROD_ORDER_STATUS_COLOR: Record<string, string> = {
  draft:             'bg-slate-100 text-slate-600',
  pending_approval:  'bg-yellow-100 text-yellow-700',
  approved:          'bg-blue-100 text-blue-700',
  waiting_stock_out: 'bg-orange-100 text-orange-700',
  stock_out_done:    'bg-cyan-100 text-cyan-700',
  in_production:     'bg-purple-100 text-purple-700',
  completed:         'bg-green-100 text-green-700',
  cancelled:         'bg-gray-100 text-gray-500',
}

export const QUALITY_STATUS_COLOR: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  passed:  'bg-green-100 text-green-700',
  failed:  'bg-red-100 text-red-700',
}

export const NORM_STATUS_COLOR: Record<string, string> = {
  draft:    'bg-slate-100 text-slate-600',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
}

export const PURCHASE_STATUS_COLOR: Record<string, string> = {
  pending:   'bg-yellow-100 text-yellow-700',
  approved:  'bg-green-100 text-green-700',
  cancelled: 'bg-gray-100 text-gray-500',
}
