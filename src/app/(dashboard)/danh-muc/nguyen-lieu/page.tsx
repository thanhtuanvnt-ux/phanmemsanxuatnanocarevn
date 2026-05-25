import { createClient } from '@/lib/supabase/server'
import { MaterialCatalogPage } from '@/components/danh-muc/MaterialCatalogPage'

export const metadata = { title: 'Nguyên Liệu — NanoMaint' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('materials')
    .select('id, code, name, is_active, units(name), suppliers(name)')
    .order('name')
  if (q) query = query.ilike('name', `%${q}%`)
  const { data: materials } = await query

  const { data: units } = await supabase.from('units').select('id, name').order('name')
  const { data: suppliers } = await supabase
    .from('suppliers')
    .select('id, name')
    .eq('is_active', true)
    .order('name')

  return (
    <MaterialCatalogPage
      materials={materials ?? []}
      units={units ?? []}
      suppliers={suppliers ?? []}
      q={q}
    />
  )
}
