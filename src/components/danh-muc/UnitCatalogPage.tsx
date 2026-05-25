'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { toast } from 'sonner'
import { createUnit, deleteUnit } from '@/app/actions/catalog'

interface Props { units: any[] }

export default function UnitCatalogPage({ units }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    startTransition(async () => {
      const r = await createUnit(name.trim())
      if (r?.error) { toast.error(r.error); return }
      setName(''); setOpen(false); router.refresh()
    })
  }

  function handleDelete(id: string) {
    if (!confirm('Xoá đơn vị này?')) return
    startTransition(async () => {
      const r = await deleteUnit(id)
      if (r?.error) toast.error(r.error)
      else router.refresh()
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Đơn Vị Tính</h1>
        <Button onClick={() => setOpen(true)}>Thêm đơn vị</Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tên đơn vị</TableHead>
            <TableHead>Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {units.length === 0 ? (
            <TableRow><TableCell colSpan={2} className="text-center text-muted-foreground">Chưa có đơn vị nào</TableCell></TableRow>
          ) : units.map(u => (
            <TableRow key={u.id}>
              <TableCell>{u.name}</TableCell>
              <TableCell>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(u.id)} disabled={isPending}>Xoá</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Thêm đơn vị tính</DialogTitle></DialogHeader>
          <form onSubmit={handleAdd} className="space-y-3">
            <Input placeholder="Tên đơn vị (vd: kg, lít, cái...)" value={name} onChange={e => setName(e.target.value)} required />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
              <Button type="submit" disabled={isPending}>{isPending ? 'Đang lưu...' : 'Thêm'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
