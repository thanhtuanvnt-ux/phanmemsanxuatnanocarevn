import { createClient } from '@/lib/supabase/server'
import { PackagingCatalogPage } from '@/components/danh-muc/PackagingCatalogPage'

export const metadata = { title: 'Bao Bì — NanoMaint' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('packaging_materials')
    .select('id, code, name, is_active, units(name), suppliers(name)')
    .order('name')
  if (q) query = query.ilike('name', `%${q}%`)
  const { data: packaging } = await query

  const { data: units } = await supabase.from('units').select('id, name').order('name')
  const { data: suppliers } = await supabase
    .from('suppliers')
    .select('id, name')
    .eq('is_active', true)
    .order('name')

  return (
    <PackagingCatalogPage
      packaging={packaging ?? []}
      units={units ?? []}
      suppliers={suppliers ?? []}
      q={q}
    />
  )
}
