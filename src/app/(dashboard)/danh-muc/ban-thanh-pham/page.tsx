import { createClient } from '@/lib/supabase/server'
import { SemiProductCatalogPage } from '@/components/danh-muc/SemiProductCatalogPage'

export const metadata = { title: 'Bán Thành Phẩm — NanoMaint' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('semi_products')
    .select('id, code, name, is_active, units(name)')
    .order('name')
  if (q) query = query.ilike('name', `%${q}%`)
  const { data: semiProducts } = await query

  const { data: units } = await supabase.from('units').select('id, name').order('name')

  return (
    <SemiProductCatalogPage
      semiProducts={(semiProducts ?? []) as any[]}
      units={(units ?? []) as any[]}
      q={q}
    />
  )
}
