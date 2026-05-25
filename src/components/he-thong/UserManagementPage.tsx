'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Loader2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { inviteUser, updateUserRole, toggleUserActive } from '@/app/actions/system'

const ROLE_LABELS: Record<string, string> = {
  admin:              'Quản trị',
  sales:              'Kinh doanh',
  production_manager: 'Quản lý SX',
  warehouse_keeper:   'Thủ kho',
  qc_staff:           'KCS',
}

interface Props { profiles: any[] }

export function UserManagementPage({ profiles }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)

  // New user form state
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role,     setRole]     = useState('sales')

  function resetForm() {
    setEmail(''); setPassword(''); setFullName(''); setRole('sales')
  }

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    if (!email || !password || !fullName) {
      toast.error('Vui lòng điền đầy đủ thông tin')
      return
    }
    startTransition(async () => {
      const r = await inviteUser(email.trim(), password, fullName.trim(), role)
      if (r?.error) { toast.error(r.error); return }
      toast.success('Đã thêm người dùng thành công')
      setOpen(false)
      resetForm()
      router.refresh()
    })
  }

  function handleRoleChange(id: string, newRole: string) {
    startTransition(async () => {
      const r = await updateUserRole(id, newRole)
      if (r?.error) toast.error(r.error)
      else router.refresh()
    })
  }

  function handleToggle(id: string, isActive: boolean) {
    startTransition(async () => {
      const r = await toggleUserActive(id, !isActive)
      if (r?.error) toast.error(r.error)
      else router.refresh()
    })
  }

  return (
    <div className="p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">Quản Lý Người Dùng</h1>
        <Button onClick={() => setOpen(true)} className="gap-2">
          <UserPlus className="size-4" />
          Thêm người dùng
        </Button>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Họ tên</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Vai trò</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {profiles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-10">
                  Chưa có người dùng nào
                </TableCell>
              </TableRow>
            ) : profiles.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.full_name ?? '—'}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{p.email}</TableCell>
                <TableCell>
                  <Select
                    defaultValue={p.role ?? 'sales'}
                    onValueChange={(val) => val && handleRoleChange(p.id, val)}
                    disabled={isPending}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(ROLE_LABELS).map(([val, label]) => (
                        <SelectItem key={val} value={val}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Badge variant={p.is_active ? 'default' : 'secondary'}>
                    {p.is_active ? 'Hoạt động' : 'Tạm khoá'}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant={p.is_active ? 'destructive' : 'outline'}
                    onClick={() => handleToggle(p.id, p.is_active)}
                    disabled={isPending}
                  >
                    {p.is_active ? 'Khoá' : 'Mở khoá'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Add user dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogTitle>Thêm người dùng mới</DialogTitle>
          <form onSubmit={handleAdd} className="mt-2 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="fullName">Họ và tên <span className="text-destructive">*</span></Label>
              <Input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Văn A"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email <span className="text-destructive">*</span></Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@nanocare.vn"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Mật khẩu tạm thời <span className="text-destructive">*</span></Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 8 ký tự"
                required
                minLength={8}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Vai trò / Module</Label>
              <Select value={role} onValueChange={(v) => setRole(v ?? 'sales')}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ROLE_LABELS).map(([val, label]) => (
                    <SelectItem key={val} value={val}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground pt-0.5">
                Vai trò xác định quyền truy cập vào các module trong hệ thống.
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => { setOpen(false); resetForm() }} disabled={isPending}>
                Huỷ
              </Button>
              <Button type="submit" disabled={isPending} className="gap-2">
                {isPending && <Loader2 className="size-4 animate-spin" />}
                Tạo tài khoản
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
