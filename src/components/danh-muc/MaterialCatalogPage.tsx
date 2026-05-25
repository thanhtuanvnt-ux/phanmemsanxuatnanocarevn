'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'
import { createMaterial, updateMaterial, deleteMaterial } from '@/app/actions/catalog'

interface Props {
  materials: any[]
  units: any[]
  suppliers: any[]
  q?: string
}

const NONE = '__none__'

export function MaterialCatalogPage({ materials, units, suppliers, q }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState(q ?? '')
  const [addOpen, setAddOpen] = useState(false)
  const [editItem, setEditItem] = useState<any>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)

  function handleSearch(value: string) {
    setSearch(value)
    const params = new URLSearchParams()
    if (value) params.set('q', value)
    router.push(`?${params.toString()}`)
  }

  function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    if (fd.get('supplier_id') === NONE) fd.set('supplier_id', '')
    if (fd.get('unit_id') === NONE) fd.set('unit_id', '')
    startTransition(async () => {
      const r = await createMaterial(fd)
      if (r?.error) { toast.error(r.error); return }
      toast.success('Đã thêm nguyên liệu')
      setAddOpen(false)
    })
  }

  function handleEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!editItem) return
    const fd = new FormData(e.currentTarget)
    if (fd.get('supplier_id') === NONE) fd.set('supplier_id', '')
    if (fd.get('unit_id') === NONE) fd.set('unit_id', '')
    startTransition(async () => {
      const r = await updateMaterial(editItem.id, fd)
      if (r?.error) { toast.error(r.error); return }
      toast.success('Đã cập nhật nguyên liệu')
      setEditOpen(false)
      setEditItem(null)
    })
  }

  function handleDelete() {
    if (!deleteId) return
    startTransition(async () => {
      const r = await deleteMaterial(deleteId)
      if (r?.error) { toast.error(r.error); return }
      toast.success('Đã xoá nguyên liệu')
      setDeleteOpen(false)
      setDeleteId(null)
    })
  }

  return (
    <div className="p-4 sm:p-6 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Nguyên Liệu</h1>
          <p className="text-sm text-slate-500 mt-0.5">{materials.length} mục</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <Button size="sm" className="gap-1.5" onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4" />Thêm nguyên liệu
          </Button>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Thêm nguyên liệu</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-3 mt-2">
              <div className="space-y-1">
                <label className="text-sm font-medium">Đơn vị</label>
                <Select name="unit_id" defaultValue={NONE}>
                    <SelectTrigger><SelectValue placeholder="Chọn đơn vị" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE}>— Không chọn —</SelectItem>
                      {units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Tên <span className="text-red-500">*</span></label>
                <Input name="name" required placeholder="Tên nguyên liệu" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Nhà cung cấp</label>
                <Select name="supplier_id" defaultValue={NONE}>
                  <SelectTrigger><SelectValue placeholder="Chọn nhà cung cấp" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>— Không chọn —</SelectItem>
                    {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Tiêu chuẩn / Thông số</label>
                <textarea name="specifications" rows={2} placeholder="Tiêu chuẩn chất lượng..."
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Điều kiện bảo quản</label>
                <Input name="storage_cond" placeholder="VD: 15-25°C, độ ẩm < 75%" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Ghi chú</label>
                <textarea name="notes" rows={2}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Huỷ</Button>
                <Button type="submit" disabled={isPending}>Lưu</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          className="pl-9"
          placeholder="Tìm theo tên..."
          value={search}
          onChange={e => handleSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-white dark:bg-slate-900 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-800/50">
              <TableHead>Mã</TableHead>
              <TableHead>Tên</TableHead>
              <TableHead>Đơn vị</TableHead>
              <TableHead>Nhà cung cấp</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="w-24 text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {materials.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-slate-400">
                  Chưa có nguyên liệu nào.
                </TableCell>
              </TableRow>
            ) : materials.map(m => (
              <TableRow key={m.id}>
                <TableCell>
                  <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">{m.code}</span>
                </TableCell>
                <TableCell className="font-medium">{m.name}</TableCell>
                <TableCell className="text-sm text-slate-500">{m.units?.name ?? '—'}</TableCell>
                <TableCell className="text-sm text-slate-500">{m.suppliers?.name ?? '—'}</TableCell>
                <TableCell>
                  <Badge variant={m.is_active ? 'default' : 'secondary'}>
                    {m.is_active ? 'Hoạt động' : 'Ngừng'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8"
                      onClick={() => { setEditItem(m); setEditOpen(true) }}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => { setDeleteId(m.id); setDeleteOpen(true) }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={v => { setEditOpen(v); if (!v) setEditItem(null) }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Chỉnh sửa nguyên liệu</DialogTitle>
          </DialogHeader>
          {editItem && (
            <form onSubmit={handleEdit} className="space-y-3 mt-2">
              <div className="flex items-center gap-2 p-2 rounded bg-muted/50">
                <span className="text-xs text-muted-foreground">Mã:</span>
                <span className="text-xs font-mono font-semibold">{editItem.code}</span>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Đơn vị</label>
                <Select name="unit_id" defaultValue={NONE}>
                    <SelectTrigger><SelectValue placeholder="Chọn đơn vị" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NONE}>— Không chọn —</SelectItem>
                      {units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Tên <span className="text-red-500">*</span></label>
                <Input name="name" required defaultValue={editItem.name} />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Nhà cung cấp</label>
                <Select name="supplier_id" defaultValue={NONE}>
                  <SelectTrigger><SelectValue placeholder="Chọn nhà cung cấp" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>— Không chọn —</SelectItem>
                    {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Tiêu chuẩn / Thông số</label>
                <textarea name="specifications" rows={2}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Điều kiện bảo quản</label>
                <Input name="storage_cond" placeholder="VD: 15-25°C, độ ẩm < 75%" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Ghi chú</label>
                <textarea name="notes" rows={2}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none" />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="is_active"
                  id="edit-material-active"
                  value="true"
                  defaultChecked={editItem.is_active}
                  className="h-4 w-4 rounded border-gray-300"
                  onChange={e => {
                    const hidden = e.currentTarget.form?.elements.namedItem('is_active_hidden') as HTMLInputElement | null
                    if (hidden) hidden.value = e.currentTarget.checked ? 'true' : 'false'
                  }}
                />
                <input type="hidden" name="is_active" defaultValue={editItem.is_active ? 'true' : 'false'} />
                <label htmlFor="edit-material-active" className="text-sm font-medium">Đang hoạt động</label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Huỷ</Button>
                <Button type="submit" disabled={isPending}>Lưu</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm Dialog */}
      <Dialog open={deleteOpen} onOpenChange={v => { setDeleteOpen(v); if (!v) setDeleteId(null) }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Xác nhận xoá</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            Bạn có chắc muốn xoá nguyên liệu này? Hành động này không thể hoàn tác.
          </p>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>Huỷ</Button>
            <Button variant="destructive" disabled={isPending} onClick={handleDelete}>Xoá</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
