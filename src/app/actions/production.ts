'use server'

import { createClient } from '@/lib/supabase/server'
import { genCode } from '@/lib/codegen'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createProductionNorm(data: {
  order_id: string
  order_item_id?: string
  product_id?: string
  notes?: string
  materials: { material_id?: string; quantity: number; unit_id?: string; notes?: string }[]
  packagings: { packaging_id?: string; quantity: number; unit_id?: string; notes?: string }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: norm, error } = await supabase.from('production_norms').insert({
    code:          await genCode('DM', 'production_norms'),
    order_id:      data.order_id,
    order_item_id: data.order_item_id || null,
    product_id:    data.product_id || null,
    notes:         data.notes || null,
    created_by:    user.id,
    status:        'draft',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.materials.length > 0) {
    const rows = data.materials.map(m => ({ ...m, norm_id: norm.id }))
    const { error: e } = await supabase.from('production_norm_materials').insert(rows)
    if (e) return { error: e.message }
  }

  if (data.packagings.length > 0) {
    const rows = data.packagings.map(p => ({ ...p, norm_id: norm.id }))
    const { error: e } = await supabase.from('production_norm_packaging').insert(rows)
    if (e) return { error: e.message }
  }

  revalidatePath('/san-xuat/dinh-muc')
  redirect(`/san-xuat/dinh-muc/${norm.id}`)
}

export async function approveNorm(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }
  const { error } = await supabase.from('production_norms').update({
    status: 'approved', approved_by: user.id, approved_at: new Date().toISOString(),
  }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/san-xuat/dinh-muc')
  revalidatePath(`/san-xuat/dinh-muc/${id}`)
  return {}
}

export async function rejectNorm(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from('production_norms').update({ status: 'rejected' }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/san-xuat/dinh-muc')
  revalidatePath(`/san-xuat/dinh-muc/${id}`)
  return {}
}

export async function createProductionOrder(data: {
  norm_id?: string
  order_id?: string
  product_id?: string
  batch_number?: string
  reg_number?: string
  batch_size?: number
  tech_norm?: string
  production_date?: string
  expiry_date?: string
  notes?: string
  consumables: { name: string; quantity: number; unit_id?: string; notes?: string }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: po, error } = await supabase.from('production_orders').insert({
    code:            await genCode('LSX', 'production_orders'),
    norm_id:         data.norm_id || null,
    order_id:        data.order_id || null,
    product_id:      data.product_id || null,
    batch_number:    data.batch_number || null,
    reg_number:      data.reg_number || null,
    batch_size:      data.batch_size || null,
    tech_norm:       data.tech_norm || null,
    production_date: data.production_date || null,
    expiry_date:     data.expiry_date || null,
    notes:           data.notes || null,
    created_by:      user.id,
    status:          'draft',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.consumables.length > 0) {
    const rows = data.consumables.map(c => ({ ...c, prod_order_id: po.id }))
    const { error: e } = await supabase.from('production_order_consumables').insert(rows)
    if (e) return { error: e.message }
  }

  revalidatePath('/san-xuat/ke-hoach')
  redirect(`/san-xuat/ke-hoach/${po.id}`)
}

export async function updateProductionOrderStatus(
  id: string,
  status: string
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const updateData: Record<string, unknown> = { status }
  if (status === 'approved') {
    updateData.approved_by = user.id
    updateData.approved_at = new Date().toISOString()
  }
  if (status === 'in_production') updateData.started_at = new Date().toISOString()
  if (status === 'completed') updateData.completed_at = new Date().toISOString()

  const { error } = await supabase.from('production_orders').update(updateData).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/san-xuat/ke-hoach')
  revalidatePath(`/san-xuat/ke-hoach/${id}`)
  return {}
}
