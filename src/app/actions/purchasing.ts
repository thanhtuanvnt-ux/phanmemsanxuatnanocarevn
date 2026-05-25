'use server'

import { createClient } from '@/lib/supabase/server'
import { genCode } from '@/lib/codegen'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// ── Purchase Requests — Materials ────────────────────────────

export async function createPurchaseMaterial(data: {
  supplier_id?: string
  voucher_ref?: string
  buyer_name?: string
  purchase_date?: string
  notes?: string
  items: { material_id?: string; quantity: number; unit_id?: string; notes?: string }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: req, error } = await supabase.from('purchase_requests_material').insert({
    code:          await genCode('MHNL', 'purchase_requests_material'),
    supplier_id:   data.supplier_id || null,
    voucher_ref:   data.voucher_ref || null,
    buyer_name:    data.buyer_name || null,
    purchase_date: data.purchase_date || null,
    notes:         data.notes || null,
    created_by:    user.id,
    status:        'pending',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.items.length > 0) {
    const rows = data.items.map(i => ({ ...i, request_id: req.id }))
    const { error: e } = await supabase.from('purchase_request_material_items').insert(rows)
    if (e) return { error: e.message }
  }

  revalidatePath('/mua-hang/nguyen-lieu')
  redirect('/mua-hang/nguyen-lieu')
}

export async function deletePurchaseMaterial(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data } = await supabase.from('purchase_requests_material').select('status').eq('id', id).single()
  if (data?.status !== 'pending') return { error: 'Chỉ xoá được phiếu chờ duyệt' }
  const { error } = await supabase.from('purchase_requests_material').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/mua-hang/nguyen-lieu')
  return {}
}

// ── Purchase Requests — Packaging ────────────────────────────

export async function createPurchasePackaging(data: {
  supplier_id?: string
  voucher_ref?: string
  buyer_name?: string
  purchase_date?: string
  notes?: string
  items: { packaging_id?: string; quantity: number; unit_id?: string; notes?: string }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: req, error } = await supabase.from('purchase_requests_packaging').insert({
    code:          await genCode('MHBB', 'purchase_requests_packaging'),
    supplier_id:   data.supplier_id || null,
    voucher_ref:   data.voucher_ref || null,
    buyer_name:    data.buyer_name || null,
    purchase_date: data.purchase_date || null,
    notes:         data.notes || null,
    created_by:    user.id,
    status:        'pending',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.items.length > 0) {
    const rows = data.items.map(i => ({ ...i, request_id: req.id }))
    const { error: e } = await supabase.from('purchase_request_packaging_items').insert(rows)
    if (e) return { error: e.message }
  }

  revalidatePath('/mua-hang/bao-bi')
  redirect('/mua-hang/bao-bi')
}

export async function approvePurchaseMaterial(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }
  const { error } = await supabase.from('purchase_requests_material')
    .update({ status: 'approved', approved_by: user.id, approved_at: new Date().toISOString() })
    .eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/mua-hang/nguyen-lieu')
  return {}
}

export async function rejectPurchaseMaterial(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from('purchase_requests_material')
    .update({ status: 'rejected' })
    .eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/mua-hang/nguyen-lieu')
  return {}
}

export async function deletePurchasePackaging(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data } = await supabase.from('purchase_requests_packaging').select('status').eq('id', id).single()
  if (data?.status !== 'pending') return { error: 'Chỉ xoá được phiếu chờ duyệt' }
  const { error } = await supabase.from('purchase_requests_packaging').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/mua-hang/bao-bi')
  return {}
}

export async function approvePurchasePackaging(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }
  const { error } = await supabase.from('purchase_requests_packaging')
    .update({ status: 'approved', approved_by: user.id, approved_at: new Date().toISOString() })
    .eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/mua-hang/bao-bi')
  return {}
}

export async function rejectPurchasePackaging(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { error } = await supabase.from('purchase_requests_packaging')
    .update({ status: 'rejected' })
    .eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/mua-hang/bao-bi')
  return {}
}
