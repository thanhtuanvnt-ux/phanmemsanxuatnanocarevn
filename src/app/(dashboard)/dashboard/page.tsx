import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ShoppingCart, Factory, FlaskConical, Warehouse,
  Package, TrendingUp, ClipboardCheck, AlertCircle
} from 'lucide-react'
import Link from 'next/link'

async function getDashboardStats() {
  const supabase = await createClient()

  const [
    ordersRes, pendingOrdersRes,
    prodOrdersRes, activeProdRes,
    qcPendingMatRes, qcPendingProdRes,
    matStockRes, prodStockRes,
  ] = await Promise.all([
    supabase.from('orders').select('id', { count: 'exact', head: true }),
    supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending_approval'),
    supabase.from('production_orders').select('id', { count: 'exact', head: true }),
    supabase.from('production_orders').select('id', { count: 'exact', head: true }).eq('status', 'in_production'),
    supabase.from('quality_inspections_material').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('quality_inspections_product').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('material_stock').select('quantity').limit(100),
    supabase.from('product_stock').select('quantity').limit(100),
  ])

  return {
    totalOrders: ordersRes.count ?? 0,
    pendingOrders: pendingOrdersRes.count ?? 0,
    totalProdOrders: prodOrdersRes.count ?? 0,
    activeProd: activeProdRes.count ?? 0,
    qcPendingMat: qcPendingMatRes.count ?? 0,
    qcPendingProd: qcPendingProdRes.count ?? 0,
    matStockItems: matStockRes.data?.length ?? 0,
    prodStockItems: prodStockRes.data?.length ?? 0,
  }
}

export default async function DashboardPage() {
  const stats = await getDashboardStats()

  const kpiCards = [
    {
      title: 'Tổng đơn hàng',
      value: stats.totalOrders,
      sub: `${stats.pendingOrders} chờ duyệt`,
      icon: ShoppingCart,
      color: 'text-blue-600',
      bg: 'bg-blue-50 dark:bg-blue-950',
      href: '/don-hang',
      alert: stats.pendingOrders > 0,
    },
    {
      title: 'Lệnh sản xuất',
      value: stats.totalProdOrders,
      sub: `${stats.activeProd} đang sản xuất`,
      icon: Factory,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 dark:bg-emerald-950',
      href: '/san-xuat/ke-hoach',
    },
    {
      title: 'Kiểm nghiệm NL',
      value: stats.qcPendingMat,
      sub: 'chờ duyệt',
      icon: FlaskConical,
      color: 'text-purple-600',
      bg: 'bg-purple-50 dark:bg-purple-950',
      href: '/chat-luong/nguyen-lieu',
      alert: stats.qcPendingMat > 0,
    },
    {
      title: 'Kiểm nghiệm TP',
      value: stats.qcPendingProd,
      sub: 'chờ duyệt',
      icon: ClipboardCheck,
      color: 'text-orange-600',
      bg: 'bg-orange-50 dark:bg-orange-950',
      href: '/chat-luong/thanh-pham',
      alert: stats.qcPendingProd > 0,
    },
    {
      title: 'Nguyên liệu trong kho',
      value: stats.matStockItems,
      sub: 'mặt hàng theo dõi',
      icon: Warehouse,
      color: 'text-cyan-600',
      bg: 'bg-cyan-50 dark:bg-cyan-950',
      href: '/kho/nguyen-lieu',
    },
    {
      title: 'Thành phẩm trong kho',
      value: stats.prodStockItems,
      sub: 'mặt hàng theo dõi',
      icon: Package,
      color: 'text-rose-600',
      bg: 'bg-rose-50 dark:bg-rose-950',
      href: '/kho/thanh-pham',
    },
  ]

  const quickLinks = [
    { href: '/don-hang/new', label: 'Tạo đơn hàng mới', icon: ShoppingCart },
    { href: '/san-xuat/dinh-muc', label: 'Lập định mức', icon: TrendingUp },
    { href: '/san-xuat/ke-hoach', label: 'Tạo lệnh sản xuất', icon: Factory },
    { href: '/chat-luong/nguyen-lieu', label: 'Phiếu KN nguyên liệu', icon: FlaskConical },
    { href: '/chat-luong/thanh-pham', label: 'Phiếu KN thành phẩm', icon: ClipboardCheck },
    { href: '/kho/nguyen-lieu', label: 'Nhập kho nguyên liệu', icon: Warehouse },
  ]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tổng quan</h1>
        <p className="text-sm text-slate-500 mt-1">
          Phần mềm Quản lý Sản xuất Dược Mỹ Phẩm — NANOCARE VIỆT NAM
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {kpiCards.map(card => {
          const Icon = card.icon
          return (
            <Link key={card.href} href={card.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{card.title}</p>
                      <p className="text-3xl font-bold mt-1 text-slate-900 dark:text-white">{card.value}</p>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        {card.alert && <AlertCircle className="w-3 h-3 text-orange-500" />}
                        {card.sub}
                      </p>
                    </div>
                    <div className={`p-3 rounded-xl ${card.bg}`}>
                      <Icon className={`w-6 h-6 ${card.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Thao tác nhanh</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {quickLinks.map(link => {
              const Icon = link.icon
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-sm font-medium text-slate-700 dark:text-slate-300"
                >
                  <Icon className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>{link.label}</span>
                </Link>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/30">
        <CardContent className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">Công ty</p>
              <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">CÔNG TY TNHH DƯỢC NANOCARE VIỆT NAM</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">MST</p>
              <p className="mt-1 font-mono text-slate-700 dark:text-slate-300">0108589976</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">Điện thoại</p>
              <p className="mt-1 text-slate-700 dark:text-slate-300">0243 999 2269 | 034 669 2269</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wide">Email</p>
              <p className="mt-1 text-slate-700 dark:text-slate-300">vietnamnanocare@gmail.com</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
