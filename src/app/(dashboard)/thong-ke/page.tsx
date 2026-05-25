import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDate } from '@/lib/helpers'

export const metadata = { title: 'Thống Kê Tổng Hợp — NanoCare' }

export default async function Page() {
  const supabase = await createClient()

  const [{ data: matStock }, { data: prodStock }, { data: prodOrders }, { data: orders }] = await Promise.all([
    supabase.from('material_stock').select('quantity, materials(code, name, units(name))'),
    supabase.from('product_stock').select('quantity, products(code, name, units(name))'),
    supabase
      .from('production_orders')
      .select('id, status, batch_number, production_date, products(name)')
      .order('created_at', { ascending: false })
      .limit(20),
    supabase
      .from('orders')
      .select('id, status, code, created_at, customers(name)')
      .order('created_at', { ascending: false })
      .limit(20),
  ])

  const STATUS_COLORS: Record<string, string> = {
    draft: 'text-slate-500',
    confirmed: 'text-blue-600',
    pending_approval: 'text-amber-600',
    approved: 'text-blue-600',
    in_production: 'text-amber-600',
    completed: 'text-emerald-600',
    cancelled: 'text-red-500',
    passed: 'text-emerald-600',
    failed: 'text-red-500',
  }

  const ORDER_STATUS_VI: Record<string, string> = {
    draft: 'Nháp',
    confirmed: 'Đã xác nhận',
    in_production: 'Đang SX',
    completed: 'Hoàn thành',
    cancelled: 'Đã huỷ',
  }

  const PROD_STATUS_VI: Record<string, string> = {
    draft: 'Nháp',
    approved: 'Đã duyệt',
    in_production: 'Đang SX',
    completed: 'Hoàn thành',
    cancelled: 'Đã huỷ',
  }

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <h1 className="text-xl font-bold text-slate-900 dark:text-white">Thống Kê Tổng Hợp</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Tồn Kho Nguyên Liệu</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Nguyên liệu</th>
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Mã</th>
                    <th className="text-right py-2 font-medium text-muted-foreground">Tồn</th>
                    <th className="text-right py-2 pl-2 font-medium text-muted-foreground">ĐVT</th>
                  </tr>
                </thead>
                <tbody>
                  {(matStock ?? []).length === 0 ? (
                    <tr><td colSpan={4} className="py-4 text-center text-muted-foreground">Kho trống</td></tr>
                  ) : (matStock ?? []).map((s, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-2 pr-4">{(s as any).materials?.name ?? '—'}</td>
                      <td className="py-2 pr-4 font-mono text-xs text-muted-foreground">{(s as any).materials?.code ?? '—'}</td>
                      <td className="py-2 text-right font-semibold">{s.quantity}</td>
                      <td className="py-2 pl-2 text-right text-muted-foreground">{(s as any).materials?.units?.name ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Tồn Kho Thành Phẩm</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Thành phẩm</th>
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Mã</th>
                    <th className="text-right py-2 font-medium text-muted-foreground">Tồn</th>
                    <th className="text-right py-2 pl-2 font-medium text-muted-foreground">ĐVT</th>
                  </tr>
                </thead>
                <tbody>
                  {(prodStock ?? []).length === 0 ? (
                    <tr><td colSpan={4} className="py-4 text-center text-muted-foreground">Kho trống</td></tr>
                  ) : (prodStock ?? []).map((s, i) => (
                    <tr key={i} className="border-b last:border-0">
                      <td className="py-2 pr-4">{(s as any).products?.name ?? '—'}</td>
                      <td className="py-2 pr-4 font-mono text-xs text-muted-foreground">{(s as any).products?.code ?? '—'}</td>
                      <td className="py-2 text-right font-semibold">{s.quantity}</td>
                      <td className="py-2 pl-2 text-right text-muted-foreground">{(s as any).products?.units?.name ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Lệnh Sản Xuất Gần Đây</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Sản phẩm</th>
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Số lô</th>
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Trạng thái</th>
                    <th className="text-right py-2 font-medium text-muted-foreground">Ngày SX</th>
                  </tr>
                </thead>
                <tbody>
                  {(prodOrders ?? []).length === 0 ? (
                    <tr><td colSpan={4} className="py-4 text-center text-muted-foreground">Chưa có dữ liệu</td></tr>
                  ) : (prodOrders ?? []).map(o => (
                    <tr key={o.id} className="border-b last:border-0">
                      <td className="py-2 pr-4">{(o as any).products?.name ?? '—'}</td>
                      <td className="py-2 pr-4 font-mono text-xs">{(o as any).batch_number ?? '—'}</td>
                      <td className={`py-2 pr-4 ${STATUS_COLORS[o.status] ?? ''}`}>{PROD_STATUS_VI[o.status] ?? o.status}</td>
                      <td className="py-2 text-right text-muted-foreground">{(o as any).production_date ? formatDate((o as any).production_date) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Đơn Hàng Gần Đây</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Mã đơn</th>
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Khách hàng</th>
                    <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Trạng thái</th>
                    <th className="text-right py-2 font-medium text-muted-foreground">Ngày tạo</th>
                  </tr>
                </thead>
                <tbody>
                  {(orders ?? []).length === 0 ? (
                    <tr><td colSpan={4} className="py-4 text-center text-muted-foreground">Chưa có dữ liệu</td></tr>
                  ) : (orders ?? []).map(o => (
                    <tr key={o.id} className="border-b last:border-0">
                      <td className="py-2 pr-4 font-mono text-xs">{o.code}</td>
                      <td className="py-2 pr-4">{(o as any).customers?.name ?? '—'}</td>
                      <td className={`py-2 pr-4 ${STATUS_COLORS[o.status] ?? ''}`}>{ORDER_STATUS_VI[o.status] ?? o.status}</td>
                      <td className="py-2 text-right text-muted-foreground">{formatDate(o.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
