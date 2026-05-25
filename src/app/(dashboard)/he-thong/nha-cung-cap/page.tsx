import { createClient } from '@/lib/supabase/server'
import { SupplierPage } from '@/components/he-thong/SupplierPage'

export const metadata = { title: 'Nhà Cung Cấp — NanoMaint' }

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('suppliers')
    .select('id, code, name, phone, email, address, district, ward, contact_name, tax_code, is_active')
    .order('name')
  if (q) query = query.ilike('name', `%${q}%`)
  const { data: suppliers } = await query

  return <SupplierPage suppliers={suppliers ?? []} q={q} />
}
