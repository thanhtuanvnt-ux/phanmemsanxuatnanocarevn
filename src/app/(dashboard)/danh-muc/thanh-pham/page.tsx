import { createClient } from '@/lib/supabase/server'
import { ProductCatalogPage } from '@/components/danh-muc/ProductCatalogPage'

export const metadata = { title: 'Thành Phẩm — NanoMaint' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('products')
    .select('id, code, name, is_active, reg_number, batch_size, shelf_life_days, units(name)')
    .order('name')
  if (q) query = query.ilike('name', `%${q}%`)
  const { data: products } = await query

  const { data: units } = await supabase.from('units').select('id, name').order('name')

  return (
    <ProductCatalogPage
      products={products ?? []}
      units={units ?? []}
      q={q}
    />
  )
}
