import { createClient } from '@/lib/supabase/server'
import UnitCatalogPage from '@/components/danh-muc/UnitCatalogPage'

export default async function Page() {
  const supabase = await createClient()
  const { data: units } = await supabase.from('units').select('id, name').order('name')
  return <UnitCatalogPage units={units ?? []} />
}
