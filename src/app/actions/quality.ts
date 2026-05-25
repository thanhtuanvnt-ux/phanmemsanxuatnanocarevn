'use server'

import { createClient } from '@/lib/supabase/server'
import { genCode } from '@/lib/codegen'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// ── Material Inspections ──────────────────────────────────────

export async function createMaterialInspection(data: {
  material_id?: string
  receipt_id?: string
  inspection_date: string
  notes?: string
  requirements: { requirement: string; method?: string; standard?: string; result?: string; passed?: boolean }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: insp, error } = await supabase.from('quality_inspections_material').insert({
    code:             await genCode('KNNL', 'quality_inspections_material'),
    material_id:      data.material_id || null,
    receipt_id:       data.receipt_id || null,
    inspection_date:  data.inspection_date,
    notes:            data.notes || null,
    created_by:       user.id,
    status:           'pending',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.requirements.length > 0) {
    const rows = data.requirements.map(r => ({ ...r, inspection_id: insp.id }))
    const { error: e } = await supabase.from('quality_inspection_material_items').insert(rows)
    if (e) return { error: e.message }
  }

  revalidatePath('/chat-luong/nguyen-lieu')
  redirect(`/chat-luong/nguyen-lieu/${insp.id}`)
}

export async function approveMaterialInspection(
  id: string,
  status: 'passed' | 'failed'
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { error } = await supabase.from('quality_inspections_material').update({
    status,
    approved_by: user.id,
    approved_at: new Date().toISOString(),
  }).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/chat-luong/nguyen-lieu')
  revalidatePath(`/chat-luong/nguyen-lieu/${id}`)
  return {}
}

// ── Product Inspections ───────────────────────────────────────

export async function createProductInspection(data: {
  product_id?: string
  prod_order_id?: string
  inspection_date: string
  notes?: string
  requirements: { requirement: string; method?: string; standard?: string; result?: string; passed?: boolean }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: insp, error } = await supabase.from('quality_inspections_product').insert({
    code:            await genCode('KNTP', 'quality_inspections_product'),
    product_id:      data.product_id || null,
    prod_order_id:   data.prod_order_id || null,
    inspection_date: data.inspection_date,
    notes:           data.notes || null,
    created_by:      user.id,
    status:          'pending',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.requirements.length > 0) {
    const rows = data.requirements.map(r => ({ ...r, inspection_id: insp.id }))
    const { error: e } = await supabase.from('quality_inspection_product_items').insert(rows)
    if (e) return { error: e.message }
  }

  revalidatePath('/chat-luong/thanh-pham')
  redirect(`/chat-luong/thanh-pham/${insp.id}`)
}

export async function approveProductInspection(
  id: string,
  status: 'passed' | 'failed'
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { error } = await supabase.from('quality_inspections_product').update({
    status,
    approved_by: user.id,
    approved_at: new Date().toISOString(),
  }).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/chat-luong/thanh-pham')
  revalidatePath(`/chat-luong/thanh-pham/${id}`)
  return {}
}

// ── Packaging Inspections ─────────────────────────────────────

export async function createPackagingInspection(data: {
  packaging_id?: string
  receipt_id?: string
  inspection_date: string
  notes?: string
  requirements: { requirement: string; method?: string; standard?: string; result?: string; passed?: boolean }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: insp, error } = await supabase.from('quality_inspections_packaging').insert({
    code:            await genCode('KNBB', 'quality_inspections_packaging'),
    packaging_id:    data.packaging_id || null,
    receipt_id:      data.receipt_id || null,
    inspection_date: data.inspection_date,
    notes:           data.notes || null,
    created_by:      user.id,
    status:          'pending',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.requirements.length > 0) {
    const rows = data.requirements.map(r => ({ ...r, inspection_id: insp.id }))
    const { error: e } = await supabase.from('quality_inspection_packaging_items').insert(rows)
    if (e) return { error: e.message }
  }

  revalidatePath('/chat-luong/bao-bi')
  redirect(`/chat-luong/bao-bi/${insp.id}`)
}

export async function approvePackagingInspection(
  id: string,
  status: 'passed' | 'failed'
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { error } = await supabase.from('quality_inspections_packaging').update({
    status,
    approved_by: user.id,
    approved_at: new Date().toISOString(),
  }).eq('id', id)
  if (error) return { error: error.message }

  revalidatePath('/chat-luong/bao-bi')
  revalidatePath(`/chat-luong/bao-bi/${id}`)
  return {}
}
