'use client'

import { useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { Pencil, Trash2, Plus, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '@/app/actions/system'

interface Customer {
  id: string
  code: string | null
  name: string
  phone: string | null
  email: string | null
  address: string | null
  contact_name: string | null
  tax_code: string | null
  is_active: boolean
}

interface Props {
  customers: Customer[]
  q?: string
}

function CustomerForm({
  customer,
  onSuccess,
}: {
  customer?: Customer
  onSuccess: () => void
}) {
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = customer
        ? await updateCustomer(customer.id, fd)
        : await createCustomer(fd)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success(customer ? 'Đã cập nhật khách hàng' : 'Đã thêm khách hàng')
        onSuccess()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {customer && (
        <div className="flex items-center gap-2 p-2 rounded bg-muted/50">
          <span className="text-xs text-muted-foreground">Mã KH:</span>
          <span className="text-xs font-mono font-semibold">{customer.code}</span>
        </div>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="name">Tên khách hàng</Label>
        <Input
          id="name"
          name="name"
          defaultValue={customer?.name ?? ''}
          placeholder="Tên đầy đủ"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="address">Địa chỉ</Label>
        <Input
          id="address"
          name="address"
          defaultValue={customer?.address ?? ''}
          placeholder="Địa chỉ"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="phone">Số điện thoại</Label>
          <Input
            id="phone"
            name="phone"
            defaultValue={customer?.phone ?? ''}
            placeholder="0901234567"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={customer?.email ?? ''}
            placeholder="email@example.com"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="contact_name">Người liên hệ</Label>
          <Input
            id="contact_name"
            name="contact_name"
            defaultValue={customer?.contact_name ?? ''}
            placeholder="Họ tên người liên hệ"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tax_code">Mã số thuế</Label>
          <Input
            id="tax_code"
            name="tax_code"
            defaultValue={customer?.tax_code ?? ''}
            placeholder="MST"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes">Ghi chú</Label>
        <Textarea
          id="notes"
          name="notes"
          placeholder="Ghi chú thêm..."
          rows={3}
        />
      </div>

      {customer && (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="is_active_check"
            name="is_active"
            value="true"
            defaultChecked={customer.is_active}
            className="h-4 w-4 rounded border-gray-300"
            onChange={(e) => {
              const hiddenInput = e.currentTarget.form?.querySelector(
                'input[name="is_active"][type="hidden"]'
              ) as HTMLInputElement | null
              if (hiddenInput) hiddenInput.value = e.currentTarget.checked ? 'true' : 'false'
            }}
          />
          <input type="hidden" name="is_active" value={customer.is_active ? 'true' : 'false'} />
          <Label htmlFor="is_active_check">Đang hoạt động</Label>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Đang lưu...' : customer ? 'Cập nhật' : 'Thêm mới'}
        </Button>
      </div>
    </form>
  )
}

export function CustomerPage({ customers, q }: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [addOpen, setAddOpen] = useState(false)
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSearch(value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value) {
      params.set('q', value)
    } else {
      params.delete('q')
    }
    router.push(`?${params.toString()}`)
  }

  function handleDelete(id: string) {
    if (!confirm('Bạn có chắc muốn xoá khách hàng này?')) return
    startTransition(async () => {
      const result = await deleteCustomer(id)
      if (result?.error) {
        toast.error(result.error)
      } else {
        toast.success('Đã xoá khách hàng')
        setDeleteId(null)
      }
    })
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Khách Hàng</h1>
          <p className="text-sm text-slate-500 mt-0.5">Quản lý danh sách khách hàng</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <Button className="gap-1.5" onClick={() => setAddOpen(true)}>
            <Plus className="w-4 h-4" />
            Thêm khách hàng
          </Button>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Thêm khách hàng mới</DialogTitle>
            </DialogHeader>
            <CustomerForm onSuccess={() => setAddOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input
          placeholder="Tìm theo tên..."
          defaultValue={q ?? ''}
          className="pl-9"
          onChange={(e) => handleSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-white dark:bg-slate-900 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50 dark:bg-slate-800/50">
              <TableHead className="font-medium">Mã</TableHead>
              <TableHead className="font-medium">Tên</TableHead>
              <TableHead className="font-medium">SĐT</TableHead>
              <TableHead className="font-medium">Email</TableHead>
              <TableHead className="font-medium">Người liên hệ</TableHead>
              <TableHead className="font-medium">MST</TableHead>
              <TableHead className="font-medium">Trạng thái</TableHead>
              <TableHead className="font-medium w-20">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-slate-400">
                  {q ? 'Không tìm thấy khách hàng nào.' : 'Chưa có khách hàng nào.'}
                </TableCell>
              </TableRow>
            ) : (
              customers.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                      {c.code ?? '—'}
                    </span>
                  </TableCell>
                  <TableCell className="font-medium text-slate-900 dark:text-white">
                    {c.name}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                    {c.phone ?? '—'}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                    {c.email ?? '—'}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                    {c.contact_name ?? '—'}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 dark:text-slate-400">
                    {c.tax_code ?? '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={c.is_active ? 'default' : 'secondary'}>
                      {c.is_active ? 'Hoạt động' : 'Ngừng'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      {/* Edit */}
                      <Dialog
                        open={editCustomer?.id === c.id}
                        onOpenChange={(open) => !open && setEditCustomer(null)}
                      >
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setEditCustomer(c)}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                        <DialogContent className="max-w-lg">
                          <DialogHeader>
                            <DialogTitle>Chỉnh sửa khách hàng</DialogTitle>
                          </DialogHeader>
                          {editCustomer && (
                            <CustomerForm
                              customer={editCustomer}
                              onSuccess={() => setEditCustomer(null)}
                            />
                          )}
                        </DialogContent>
                      </Dialog>
                      {/* Delete */}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                        disabled={isPending}
                        onClick={() => handleDelete(c.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
