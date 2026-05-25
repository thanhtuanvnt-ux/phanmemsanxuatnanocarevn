'use server'

import { createClient } from '@/lib/supabase/server'
import { genCode } from '@/lib/codegen'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

// ── Material Receipts ────────────────────────────────────────

export async function createMaterialReceipt(data: {
  supplier_id?: string
  voucher_ref?: string
  delivery_person?: string
  receipt_date: string
  notes?: string
  items: { material_id?: string; internal_batch?: string; expiry_date?: string; quantity: number; unit_id?: string }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: receipt, error } = await supabase.from('warehouse_receipts_material').insert({
    code:            await genCode('NKNL', 'warehouse_receipts_material'),
    supplier_id:     data.supplier_id || null,
    voucher_ref:     data.voucher_ref || null,
    delivery_person: data.delivery_person || null,
    receipt_date:    data.receipt_date,
    notes:           data.notes || null,
    created_by:      user.id,
    status:          'pending',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.items.length > 0) {
    const rows = data.items.map(i => ({ ...i, receipt_id: receipt.id }))
    const { error: e } = await supabase.from('warehouse_receipt_material_items').insert(rows)
    if (e) return { error: e.message }
  }

  revalidatePath('/kho/nguyen-lieu')
  redirect('/kho/nguyen-lieu')
}

export async function approveMaterialReceipt(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  // Get items to update stock
  const { data: items } = await supabase
    .from('warehouse_receipt_material_items')
    .select('material_id, quantity')
    .eq('receipt_id', id)

  const { error } = await supabase.from('warehouse_receipts_material').update({
    status: 'approved', approved_by: user.id, approved_at: new Date().toISOString(),
  }).eq('id', id)
  if (error) return { error: error.message }

  // Upsert stock
  for (const item of (items ?? [])) {
    if (!item.material_id) continue
    const { data: existing } = await supabase
      .from('material_stock')
      .select('id, quantity')
      .eq('material_id', item.material_id)
      .single()

    if (existing) {
      await supabase.from('material_stock').update({
        quantity: existing.quantity + item.quantity,
      }).eq('id', existing.id)
    } else {
      await supabase.from('material_stock').insert({
        material_id: item.material_id,
        quantity:    item.quantity,
      })
    }
  }

  revalidatePath('/kho/nguyen-lieu')
  return {}
}

// ── Material Issues ──────────────────────────────────────────

export async function createMaterialIssue(data: {
  prod_order_id?: string
  issue_date: string
  notes?: string
  items: { material_id?: string; internal_batch?: string; quantity: number; unit_id?: string }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: issue, error } = await supabase.from('warehouse_issues_material').insert({
    code:          await genCode('XKNL', 'warehouse_issues_material'),
    prod_order_id: data.prod_order_id || null,
    issue_date:    data.issue_date,
    notes:         data.notes || null,
    created_by:    user.id,
    status:        'pending',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.items.length > 0) {
    const rows = data.items.map(i => ({ ...i, issue_id: issue.id }))
    const { error: e } = await supabase.from('warehouse_issue_material_items').insert(rows)
    if (e) return { error: e.message }
  }

  revalidatePath('/kho/nguyen-lieu')
  redirect('/kho/nguyen-lieu')
}

// ── Product Receipts ─────────────────────────────────────────

export async function createProductReceipt(data: {
  prod_order_id?: string
  receipt_date: string
  notes?: string
  items: { product_id?: string; internal_batch?: string; expiry_date?: string; quantity: number; unit_id?: string }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: receipt, error } = await supabase.from('warehouse_receipts_product').insert({
    code:          await genCode('NKTP', 'warehouse_receipts_product'),
    prod_order_id: data.prod_order_id || null,
    receipt_date:  data.receipt_date,
    notes:         data.notes || null,
    created_by:    user.id,
    status:        'pending',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.items.length > 0) {
    const rows = data.items.map(i => ({ ...i, receipt_id: receipt.id }))
    const { error: e } = await supabase.from('warehouse_receipt_product_items').insert(rows)
    if (e) return { error: e.message }
  }

  revalidatePath('/kho/thanh-pham')
  redirect('/kho/thanh-pham')
}

export async function approveProductReceipt(id: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: items } = await supabase
    .from('warehouse_receipt_product_items')
    .select('product_id, quantity')
    .eq('receipt_id', id)

  const { error } = await supabase.from('warehouse_receipts_product').update({
    status: 'approved', approved_by: user.id, approved_at: new Date().toISOString(),
  }).eq('id', id)
  if (error) return { error: error.message }

  for (const item of (items ?? [])) {
    if (!item.product_id) continue
    const { data: existing } = await supabase
      .from('product_stock')
      .select('id, quantity')
      .eq('product_id', item.product_id)
      .single()

    if (existing) {
      await supabase.from('product_stock').update({
        quantity: existing.quantity + item.quantity,
      }).eq('id', existing.id)
    } else {
      await supabase.from('product_stock').insert({
        product_id: item.product_id,
        quantity:   item.quantity,
      })
    }
  }

  revalidatePath('/kho/thanh-pham')
  return {}
}

export async function createProductIssue(data: {
  customer_id?: string
  order_id?: string
  issue_date: string
  notes?: string
  items: { product_id?: string; internal_batch?: string; quantity: number; unit_id?: string }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: issue, error } = await supabase.from('warehouse_issues_product').insert({
    code:        await genCode('XKTP', 'warehouse_issues_product'),
    customer_id: data.customer_id || null,
    order_id:    data.order_id || null,
    issue_date:  data.issue_date,
    notes:       data.notes || null,
    created_by:  user.id,
    status:      'pending',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.items.length > 0) {
    const rows = data.items.map(i => ({ ...i, issue_id: issue.id }))
    const { error: e } = await supabase.from('warehouse_issue_product_items').insert(rows)
    if (e) return { error: e.message }
  }

  revalidatePath('/kho/thanh-pham')
  redirect('/kho/thanh-pham')
}
