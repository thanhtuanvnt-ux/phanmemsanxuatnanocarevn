import { createClient } from '@/lib/supabase/server'
import { CustomerPage } from '@/components/he-thong/CustomerPage'

export const metadata = { title: 'Khách Hàng — NanoMaint' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('customers')
    .select('id, code, name, phone, email, address, contact_name, tax_code, is_active')
    .order('name')
  if (q) query = query.ilike('name', `%${q}%`)
  const { data: customers } = await query

  return <CustomerPage customers={customers ?? []} q={q} />
}
