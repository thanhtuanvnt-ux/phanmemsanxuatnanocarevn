import { createClient } from '@/lib/supabase/server'
import { SparePartList } from '@/components/thiet-bi/SparePartList'

export const metadata = { title: 'Phụ tùng / Vật tư — NanoCare' }

export default async function Page() {
  const supabase = await createClient()
  const { data } = await supabase
    .from('spare_parts')
    .select('id, code, name, unit, stock, min_stock, location, supplier, unit_cost')
    .order('code')
  return <SparePartList parts={data ?? []} />
}
