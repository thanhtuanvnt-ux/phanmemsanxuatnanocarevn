'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useTransition } from 'react'
import { Button, buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Wrench, Plus, Search, MapPin, Tag } from 'lucide-react'
import { toast } from 'sonner'
import { deleteEquipment } from '@/app/actions/equipment'

export const STATUS_LABELS: Record<string, string> = {
  active:      'Hoạt động',
  maintenance: 'Đang bảo dưỡng',
  broken:      'Hỏng',
  retired:     'Ngưng sử dụng',
}

export const STATUS_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  active:      'default',
  maintenance: 'secondary',
  broken:      'destructive',
  retired:     'outline',
}

const STATUS_DOT: Record<string, string> = {
  active:      'bg-emerald-500',
  maintenance: 'bg-amber-500',
  broken:      'bg-red-500',
  retired:     'bg-slate-400',
}

interface Props { items: any[]; q?: string }

export function EquipmentList({ items, q }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleDelete(id: string, name: string) {
    if (!confirm(`Xoá thiết bị "${name}"?`)) return
    startTransition(async () => {
      const r = await deleteEquipment(id)
      if (r?.error) toast.error(r.error)
      else router.refresh()
    })
  }

  // Status counts
  const counts = items.reduce<Record<string, number>>((acc, e) => {
    acc[e.status] = (acc[e.status] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="p-4 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Thiết bị / Máy móc</h1>
          <p className="text-sm text-slate-500 mt-0.5">Quản lý thiết bị phòng cơ sở</p>
        </div>
        <Link href="/thiet-bi/new" className={buttonVariants({ size: 'sm' }) + ' gap-2'}>
          <Plus className="size-4" /> Thêm thiết bị
        </Link>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(STATUS_LABELS).map(([status, label]) => (
          <div key={status} className="rounded-lg border bg-card p-3 flex items-center gap-3">
            <span className={`size-2.5 rounded-full flex-shrink-0 ${STATUS_DOT[status]}`} />
            <div className="min-w-0">
              <p className="text-lg font-bold text-slate-900 dark:text-white">{counts[status] ?? 0}</p>
              <p className="text-xs text-muted-foreground truncate">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search */}
      <form className="relative max-w-sm">
        <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
        <Input name="q" defaultValue={q} placeholder="Tìm mã, tên, vị trí..." className="pl-8 h-9" />
      </form>

      {/* List */}
      {items.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Wrench className="mx-auto size-10 mb-3 opacity-30" />
          <p className="font-medium">Chưa có thiết bị nào</p>
          <p className="text-sm mt-1">Nhấn "Thêm thiết bị" để bắt đầu</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {items.map(item => (
            <div key={item.id} className="rounded-xl border bg-card p-4 flex flex-col gap-3 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{item.code}</span>
                    <Badge variant={STATUS_VARIANTS[item.status]}>{STATUS_LABELS[item.status]}</Badge>
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white mt-1 leading-tight">{item.name}</h3>
                  {item.model && <p className="text-xs text-muted-foreground mt-0.5">{item.manufacturer ? `${item.manufacturer} · ` : ''}{item.model}</p>}
                </div>
              </div>

              <div className="space-y-1 text-sm text-muted-foreground">
                {item.location && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="size-3.5 flex-shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </div>
                )}
                {item.serial_number && (
                  <div className="flex items-center gap-1.5">
                    <Tag className="size-3.5 flex-shrink-0" />
                    <span className="truncate font-mono text-xs">S/N: {item.serial_number}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 mt-auto pt-1 border-t">
                <Link href={`/thiet-bi/${item.id}`} className={buttonVariants({ size: 'sm', variant: 'outline' }) + ' flex-1 justify-center'}>
                  Chi tiết
                </Link>
                <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive"
                  onClick={() => handleDelete(item.id, item.name)} disabled={isPending}>
                  Xoá
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
