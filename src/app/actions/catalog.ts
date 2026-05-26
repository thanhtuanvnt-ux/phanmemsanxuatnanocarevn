'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { genCode } from '@/lib/codegen'
import { revalidatePath } from 'next/cache'

async function requireAuth() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Chưa đăng nhập')
  return user
}

// ── Materials ────────────────────────────────────────────────

export async function createMaterial(fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const db = createAdminClient()
  const payload = {
    code:           await genCode('NL', 'materials'),
    name:           (fd.get('name') as string)?.trim(),
    unit_id:        fd.get('unit_id') || null,
    supplier_id:    fd.get('supplier_id') || null,
    specifications: fd.get('specifications') as string || null,
    storage_cond:   fd.get('storage_cond') as string || null,
    notes:          fd.get('notes') as string || null,
  }
  const { error } = await db.from('materials').insert(payload)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/nguyen-lieu')
  return {}
}

export async function updateMaterial(id: string, fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const db = createAdminClient()
  const payload = {
    name:           (fd.get('name') as string)?.trim(),
    unit_id:        fd.get('unit_id') || null,
    supplier_id:    fd.get('supplier_id') || null,
    specifications: fd.get('specifications') as string || null,
    storage_cond:   fd.get('storage_cond') as string || null,
    notes:          fd.get('notes') as string || null,
    is_active:      fd.get('is_active') !== 'false',
  }
  const { error } = await db.from('materials').update(payload).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/nguyen-lieu')
  return {}
}

export async function deleteMaterial(id: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('materials').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/nguyen-lieu')
  return {}
}

// ── Products ─────────────────────────────────────────────────

export async function createProduct(
  fd: FormData,
): Promise<{ error?: string; product?: { id: string; code: string; name: string } }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const db = createAdminClient()
  const payload = {
    code:            await genCode('TP', 'products'),
    name:            (fd.get('name') as string)?.trim(),
    unit_id:         fd.get('unit_id') || null,
    reg_number:      fd.get('reg_number') as string || null,
    batch_size:      fd.get('batch_size') ? Number(fd.get('batch_size')) : null,
    shelf_life_days: fd.get('shelf_life_days') ? Number(fd.get('shelf_life_days')) : null,
    specifications:  fd.get('specifications') as string || null,
    notes:           fd.get('notes') as string || null,
  }
  const { data, error } = await db.from('products').insert(payload).select('id, code, name').single()
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/thanh-pham')
  return { product: data }
}

export async function updateProduct(id: string, fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const db = createAdminClient()
  const payload = {
    name:            (fd.get('name') as string)?.trim(),
    unit_id:         fd.get('unit_id') || null,
    reg_number:      fd.get('reg_number') as string || null,
    batch_size:      fd.get('batch_size') ? Number(fd.get('batch_size')) : null,
    shelf_life_days: fd.get('shelf_life_days') ? Number(fd.get('shelf_life_days')) : null,
    specifications:  fd.get('specifications') as string || null,
    notes:           fd.get('notes') as string || null,
    is_active:       fd.get('is_active') !== 'false',
  }
  const { error } = await db.from('products').update(payload).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/thanh-pham')
  return {}
}

export async function deleteProduct(id: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('products').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/thanh-pham')
  return {}
}

// ── Semi Products ─────────────────────────────────────────────

export async function createSemiProduct(fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const db = createAdminClient()
  const payload = {
    code:           await genCode('BTP', 'semi_products'),
    name:           (fd.get('name') as string)?.trim(),
    unit_id:        fd.get('unit_id') || null,
    specifications: fd.get('specifications') as string || null,
    notes:          fd.get('notes') as string || null,
  }
  const { error } = await db.from('semi_products').insert(payload)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/ban-thanh-pham')
  return {}
}

export async function updateSemiProduct(id: string, fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const db = createAdminClient()
  const payload = {
    name:           (fd.get('name') as string)?.trim(),
    unit_id:        fd.get('unit_id') || null,
    specifications: fd.get('specifications') as string || null,
    notes:          fd.get('notes') as string || null,
    is_active:      fd.get('is_active') !== 'false',
  }
  const { error } = await db.from('semi_products').update(payload).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/ban-thanh-pham')
  return {}
}

export async function deleteSemiProduct(id: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('semi_products').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/ban-thanh-pham')
  return {}
}

// ── Packaging Materials ───────────────────────────────────────

export async function createPackaging(fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const db = createAdminClient()
  const payload = {
    code:           await genCode('BB', 'packaging_materials'),
    name:           (fd.get('name') as string)?.trim(),
    unit_id:        fd.get('unit_id') || null,
    supplier_id:    fd.get('supplier_id') || null,
    specifications: fd.get('specifications') as string || null,
    notes:          fd.get('notes') as string || null,
  }
  const { error } = await db.from('packaging_materials').insert(payload)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/bao-bi')
  return {}
}

export async function updatePackaging(id: string, fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const db = createAdminClient()
  const payload = {
    name:           (fd.get('name') as string)?.trim(),
    unit_id:        fd.get('unit_id') || null,
    supplier_id:    fd.get('supplier_id') || null,
    specifications: fd.get('specifications') as string || null,
    notes:          fd.get('notes') as string || null,
    is_active:      fd.get('is_active') !== 'false',
  }
  const { error } = await db.from('packaging_materials').update(payload).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/bao-bi')
  return {}
}

export async function deletePackaging(id: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('packaging_materials').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/bao-bi')
  return {}
}

// ── Units ─────────────────────────────────────────────────────

export async function createUnit(name: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('units').insert({ name: name.trim() })
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/don-vi')
  return {}
}

export async function deleteUnit(id: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('units').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/danh-muc/don-vi')
  return {}
}
