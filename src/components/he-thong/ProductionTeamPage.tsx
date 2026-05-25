'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { createProductionTeam, updateProductionTeam, deleteProductionTeam } from '@/app/actions/system'

interface Props { teams: any[] }

export function ProductionTeamPage({ teams }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [isPending, startTransition] = useTransition()

  function openAdd() { setEditing(null); setOpen(true) }
  function openEdit(t: any) { setEditing(t); setOpen(true) }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const r = editing ? await updateProductionTeam(editing.id, fd) : await createProductionTeam(fd)
      if (r?.error) { toast.error(r.error); return }
      setOpen(false); router.refresh()
    })
  }

  function handleDelete(id: string) {
    if (!confirm('Xoá tổ sản xuất này?')) return
    startTransition(async () => {
      const r = await deleteProductionTeam(id)
      if (r?.error) toast.error(r.error)
      else router.refresh()
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Tổ Sản Xuất</h1>
        <Button onClick={openAdd}>Thêm tổ</Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tên tổ</TableHead>
            <TableHead>Giai đoạn</TableHead>
            <TableHead>Ghi chú</TableHead>
            <TableHead>Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {teams.length === 0 ? (
            <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground">Chưa có tổ sản xuất nào</TableCell></TableRow>
          ) : teams.map(t => (
            <TableRow key={t.id}>
              <TableCell className="font-medium">{t.name}</TableCell>
              <TableCell>{t.stage ?? '—'}</TableCell>
              <TableCell className="text-sm text-muted-foreground">{t.notes ?? '—'}</TableCell>
              <TableCell className="space-x-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(t)}>Sửa</Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(t.id)}>Xoá</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Sửa tổ sản xuất' : 'Thêm tổ sản xuất'}</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input name="name" placeholder="Tên tổ" defaultValue={editing?.name ?? ''} required />
            <Input name="stage" placeholder="Giai đoạn (vd: Pha chế, Đóng gói...)" defaultValue={editing?.stage ?? ''} />
            <Textarea name="notes" placeholder="Ghi chú" defaultValue={editing?.notes ?? ''} />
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
