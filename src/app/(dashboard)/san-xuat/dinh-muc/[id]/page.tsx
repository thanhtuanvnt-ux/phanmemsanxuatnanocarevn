import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { NormDetail } from '@/components/san-xuat/NormDetail'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: norm }, { data: matItems }, { data: pkgItems }] = await Promise.all([
    supabase
      .from('production_norms')
      .select('*, orders(order_number), products(code, name), profiles!created_by(full_name)')
      .eq('id', id)
      .single(),
    supabase
      .from('production_norm_materials')
      .select('*, materials(code, name), units(name)')
      .eq('norm_id', id),
    supabase
      .from('production_norm_packaging')
      .select('*, packaging_materials(code, name), units(name)')
      .eq('norm_id', id),
  ])

  if (!norm) notFound()

  return <NormDetail norm={norm} matItems={matItems ?? []} pkgItems={pkgItems ?? []} />
}
