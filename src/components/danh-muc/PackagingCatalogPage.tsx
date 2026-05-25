'use client'

import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { createPackaging, updatePackaging, deletePackaging } from '@/app/actions/catalog'

interface Props {
  packaging: any[]
  units: any[]
  suppliers: any[]
  q?: string
}

export function PackagingCatalogPage({ packaging: packagings, units, suppliers, q }: Props) {
  const router = useRouter()
  const [search, setSearch] = useState(q ?? '')
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [isPending, startTransition] = useTransition()

  function handleSearch(v: string) {
    setSearch(v)
    const params = new URLSearchParams()
    if (v) params.set('q', v)
    router.push(`/danh-muc/bao-bi?${params.toString()}`)
  }

  function openAdd() { setEditing(null); setOpen(true) }
  function openEdit(item: any) { setEditing(item); setOpen(true) }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const r = editing ? await updatePackaging(editing.id, fd) : await createPackaging(fd)
      if (r?.error) { toast.error(r.error); return }
      setOpen(false)
      router.refresh()
    })
  }

  function handleDelete(id: string) {
    if (!confirm('Xoá bao bì này?')) return
    startTransition(async () => {
      const r = await deletePackaging(id)
      if (r?.error) toast.error(r.error)
      else router.refresh()
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Bao Bì</h1>
        <Button onClick={openAdd}>Thêm bao bì</Button>
      </div>
      <Input
        placeholder="Tìm tên bao bì..."
        value={search}
        onChange={e => handleSearch(e.target.value)}
        className="max-w-sm"
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Mã</TableHead>
            <TableHead>Tên</TableHead>
            <TableHead>Đơn vị</TableHead>
            <TableHead>Nhà cung cấp</TableHead>
            <TableHead>Trạng thái</TableHead>
            <TableHead>Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {packagings.length === 0 ? (
            <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">Chưa có bao bì nào</TableCell></TableRow>
          ) : packagings.map(p => (
            <TableRow key={p.id}>
              <TableCell className="font-mono text-sm">{p.code}</TableCell>
              <TableCell>{p.name}</TableCell>
              <TableCell>{p.units?.name ?? '—'}</TableCell>
              <TableCell>{p.suppliers?.name ?? '—'}</TableCell>
              <TableCell><Badge variant={p.is_active ? 'default' : 'secondary'}>{p.is_active ? 'Hoạt động' : 'Ngừng'}</Badge></TableCell>
              <TableCell className="space-x-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(p)}>Sửa</Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(p.id)}>Xoá</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Sửa bao bì' : 'Thêm bao bì'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            {editing && (
              <div className="flex items-center gap-2 p-2 rounded bg-muted/50">
                <span className="text-xs text-muted-foreground">Mã:</span>
                <span className="text-xs font-mono font-semibold">{editing.code}</span>
              </div>
            )}
            <Input name="name" placeholder="Tên bao bì" defaultValue={editing?.name ?? ''} required />
            <Select name="unit_id" defaultValue={editing?.unit_id ?? ''}>
              <SelectTrigger><SelectValue placeholder="Đơn vị" /></SelectTrigger>
              <SelectContent>{units.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
            </Select>
            <Select name="supplier_id" defaultValue={editing?.supplier_id ?? ''}>
              <SelectTrigger><SelectValue placeholder="Nhà cung cấp (tuỳ chọn)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">Không chọn</SelectItem>
                {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Textarea name="specifications" placeholder="Quy cách" defaultValue={editing?.specifications ?? ''} />
            <Textarea name="notes" placeholder="Ghi chú" defaultValue={editing?.notes ?? ''} />
            {editing && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="is_active" value="true" defaultChecked={editing.is_active !== false} />
                Hoạt động
              </label>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
              <Button type="submit" disabled={isPending}>{isPending ? 'Đang lưu...' : 'Lưu'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
