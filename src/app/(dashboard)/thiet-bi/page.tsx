import { createClient } from '@/lib/supabase/server'
import { EquipmentList } from '@/components/thiet-bi/EquipmentList'

export const metadata = { title: 'Thiết bị — NanoCare' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('equipment')
    .select('id, code, name, model, manufacturer, serial_number, location, status, purchase_date')
    .order('code')

  if (q) {
    query = query.or(`code.ilike.%${q}%,name.ilike.%${q}%,location.ilike.%${q}%`)
  }

  const { data } = await query

  return <EquipmentList items={data ?? []} q={q} />
}
