'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'

interface Props {
  q?: string
  status?: string
}

const STATUS_OPTIONS = [
  { value: '',                label: 'Tất cả' },
  { value: 'draft',           label: 'Nháp' },
  { value: 'pending_approval',label: 'Chờ duyệt' },
  { value: 'approved',        label: 'Đã xác nhận' },
  { value: 'in_production',   label: 'Đang sản xuất' },
  { value: 'completed',       label: 'Hoàn thành' },
  { value: 'cancelled',       label: 'Đã huỷ' },
]

const selectClass =
  'h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring min-w-[160px]'

export function OrderFilters({ q, status }: Props) {
  const router       = useRouter()
  const pathname     = usePathname()
  const searchParams = useSearchParams()

  const [searchValue, setSearchValue] = useState(q ?? '')

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) params.set(key, value)
      else params.delete(key)
      router.push(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams],
  )

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      update('q', searchValue)
    }, 300)
    return () => clearTimeout(timer)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchValue])

  const hasFilters = !!q || !!status

  return (
    <div className="flex flex-col sm:flex-row gap-2 flex-wrap">
      <div className="relative flex-1 min-w-[180px]">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <Input
          placeholder="Tìm mã đơn hàng..."
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          className="pl-8"
        />
      </div>

      <select
        value={status ?? ''}
        onChange={(e) => update('status', e.target.value)}
        className={selectClass}
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {hasFilters && (
        <button
          onClick={() => {
            setSearchValue('')
            router.push(pathname)
          }}
          className="h-9 px-2.5 flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <X className="w-3.5 h-3.5" />
          Xoá bộ lọc
        </button>
      )}
    </div>
  )
}
