import { createClient } from '@/lib/supabase/server'
import { ProductionTeamPage } from '@/components/he-thong/ProductionTeamPage'

export const metadata = { title: 'Tổ Sản Xuất — NanoMaint' }

export default async function Page() {
  const supabase = await createClient()

  const { data: teams } = await supabase
    .from('production_teams')
    .select('id, name, stage, notes')
    .order('name')

  return <ProductionTeamPage teams={teams ?? []} />
}
