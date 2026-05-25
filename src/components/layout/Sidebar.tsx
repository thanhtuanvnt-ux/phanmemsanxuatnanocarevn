'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ShoppingCart,
  Factory,
  PackageSearch,
  Warehouse,
  FlaskConical,
  BarChart3,
  Settings,
  BookOpen,
  ChevronRight,
  ChevronDown,
  Wrench,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { UserRole } from '@/types'
import { useState } from 'react'

interface NavChild {
  href: string
  label: string
  roles: UserRole[]
}

interface NavItem {
  href?: string
  label: string
  icon: React.ElementType
  roles: UserRole[]
  children?: NavChild[]
}

const ALL_ROLES: UserRole[] = ['admin', 'sales', 'production_manager', 'warehouse_keeper', 'qc_staff']

const navItems: NavItem[] = [
  {
    href: '/dashboard',
    label: 'Tổng quan',
    icon: LayoutDashboard,
    roles: ALL_ROLES,
  },
  {
    label: 'Đơn hàng',
    icon: ShoppingCart,
    roles: ['admin', 'sales', 'production_manager'],
    children: [
      { href: '/don-hang', label: 'Danh sách', roles: ['admin', 'sales', 'production_manager'] },
      { href: '/don-hang/new', label: 'Tạo đơn mới', roles: ['admin', 'sales'] },
    ],
  },
  {
    label: 'Sản xuất',
    icon: Factory,
    roles: ['admin', 'production_manager', 'warehouse_keeper'],
    children: [
      { href: '/san-xuat/dinh-muc', label: 'Định mức sản xuất', roles: ['admin', 'production_manager'] },
      { href: '/san-xuat/ke-hoach', label: 'Kế hoạch sản xuất', roles: ['admin', 'production_manager', 'warehouse_keeper'] },
      { href: '/san-xuat/thong-ke', label: 'Thống kê sản xuất', roles: ['admin', 'production_manager'] },
    ],
  },
  {
    label: 'Mua hàng',
    icon: PackageSearch,
    roles: ['admin', 'production_manager', 'warehouse_keeper'],
    children: [
      { href: '/mua-hang/nguyen-lieu', label: 'Nguyên liệu', roles: ['admin', 'production_manager', 'warehouse_keeper'] },
      { href: '/mua-hang/bao-bi', label: 'Bao bì – Vật tư', roles: ['admin', 'production_manager', 'warehouse_keeper'] },
    ],
  },
  {
    label: 'Quản lý kho',
    icon: Warehouse,
    roles: ['admin', 'warehouse_keeper', 'production_manager'],
    children: [
      { href: '/kho/nguyen-lieu', label: 'Kho nguyên liệu', roles: ['admin', 'warehouse_keeper', 'production_manager'] },
      { href: '/kho/thanh-pham', label: 'Kho thành phẩm', roles: ['admin', 'warehouse_keeper', 'production_manager'] },
    ],
  },
  {
    label: 'Chất lượng',
    icon: FlaskConical,
    roles: ['admin', 'qc_staff', 'production_manager'],
    children: [
      { href: '/chat-luong/nguyen-lieu', label: 'Nguyên liệu / Phụ liệu', roles: ['admin', 'qc_staff', 'production_manager'] },
      { href: '/chat-luong/thanh-pham', label: 'Thành phẩm', roles: ['admin', 'qc_staff', 'production_manager'] },
      { href: '/chat-luong/bao-bi', label: 'Bao bì – Vật tư', roles: ['admin', 'qc_staff', 'production_manager'] },
    ],
  },
  {
    label: 'Thiết bị',
    icon: Wrench,
    roles: ['admin', 'production_manager'],
    children: [
      { href: '/thiet-bi',                    label: 'Danh sách thiết bị',  roles: ['admin', 'production_manager'] },
      { href: '/thiet-bi/lich-bao-duong',     label: 'Lịch bảo dưỡng',     roles: ['admin', 'production_manager'] },
      { href: '/thiet-bi/phieu-cong-viec',    label: 'Phiếu công việc',     roles: ['admin', 'production_manager'] },
      { href: '/thiet-bi/phu-tung',           label: 'Phụ tùng / Vật tư',  roles: ['admin', 'production_manager'] },
    ],
  },
  {
    href: '/thong-ke',
    label: 'Thống kê',
    icon: BarChart3,
    roles: ['admin', 'production_manager'],
  },
  {
    label: 'Danh mục',
    icon: BookOpen,
    roles: ['admin', 'production_manager'],
    children: [
      { href: '/danh-muc/nguyen-lieu', label: 'Nguyên liệu', roles: ['admin', 'production_manager'] },
      { href: '/danh-muc/thanh-pham', label: 'Thành phẩm', roles: ['admin', 'production_manager'] },
      { href: '/danh-muc/ban-thanh-pham', label: 'Bán thành phẩm', roles: ['admin', 'production_manager'] },
      { href: '/danh-muc/bao-bi', label: 'Bao bì – Vật tư', roles: ['admin', 'production_manager'] },
      { href: '/danh-muc/don-vi', label: 'Đơn vị tính', roles: ['admin'] },
    ],
  },
  {
    label: 'Hệ thống',
    icon: Settings,
    roles: ['admin'],
    children: [
      { href: '/he-thong/users', label: 'Người dùng', roles: ['admin'] },
      { href: '/he-thong/khach-hang', label: 'Khách hàng', roles: ['admin'] },
      { href: '/he-thong/nha-cung-cap', label: 'Nhà cung cấp', roles: ['admin'] },
      { href: '/he-thong/to-san-xuat', label: 'Tổ sản xuất', roles: ['admin'] },
    ],
  },
]

interface SidebarProps {
  role: UserRole
  onClose?: () => void
}

function NavGroup({ item, role, onClose }: { item: NavItem; role: UserRole; onClose?: () => void }) {
  const pathname = usePathname()

  const visibleChildren = item.children?.filter(c => c.roles.includes(role)) ?? []
  const isAnyChildActive = visibleChildren.some(c =>
    pathname === c.href || pathname.startsWith(c.href + '/')
  )
  const [open, setOpen] = useState(isAnyChildActive)

  if (item.href) {
    const active = pathname === item.href || pathname.startsWith(item.href + '/')
    const Icon = item.icon
    return (
      <Link
        href={item.href}
        onClick={onClose}
        className={cn(
          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
          active
            ? 'bg-emerald-600 text-white'
            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        )}
      >
        <Icon className="w-4 h-4 flex-shrink-0" />
        <span className="flex-1">{item.label}</span>
        {active && <ChevronRight className="w-3 h-3 opacity-60" />}
      </Link>
    )
  }

  if (visibleChildren.length === 0) return null

  const Icon = item.icon
  return (
    <div>
      <button
        onClick={() => setOpen(o => !o)}
        className={cn(
          'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
          isAnyChildActive
            ? 'text-white bg-slate-800'
            : 'text-slate-400 hover:bg-slate-800 hover:text-white'
        )}
      >
        <Icon className="w-4 h-4 flex-shrink-0" />
        <span className="flex-1 text-left">{item.label}</span>
        <ChevronDown className={cn('w-3 h-3 opacity-60 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="mt-0.5 ml-4 pl-3 border-l border-slate-700 space-y-0.5">
          {visibleChildren.map(child => {
            const active = pathname === child.href || pathname.startsWith(child.href + '/')
            return (
              <Link
                key={child.href}
                href={child.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-2 px-2 py-2 rounded-md text-xs font-medium transition-colors',
                  active
                    ? 'text-emerald-400 bg-slate-800'
                    : 'text-slate-500 hover:text-white hover:bg-slate-800'
                )}
              >
                <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', active ? 'bg-emerald-400' : 'bg-slate-600')} />
                {child.label}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function Sidebar({ role, onClose }: SidebarProps) {
  const visible = navItems.filter(item => item.roles.includes(role))

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white w-64">
      <div className="flex flex-col items-center gap-1.5 px-4 py-4 border-b border-slate-700">
        <Image src="/logo.png" alt="NanoCare" width={100} height={44} className="object-contain" priority />
        <span className="text-[10px] font-medium text-slate-400 tracking-widest uppercase text-center leading-tight">
          Quản lý sản xuất
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {visible.map((item, i) => (
          <NavGroup key={item.href ?? item.label ?? i} item={item} role={role} onClose={onClose} />
        ))}
      </nav>

      <div className="px-3 py-3 border-t border-slate-700">
        <p className="text-[10px] text-slate-500 text-center leading-tight">
          CÔNG TY TNHH DƯỢC<br />NANOCARE VIỆT NAM © 2026
        </p>
      </div>
    </div>
  )
}
