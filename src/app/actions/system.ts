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

// ── Customers ────────────────────────────────────────────────

export async function createCustomer(
  fd: FormData,
): Promise<{ error?: string; customer?: { id: string; name: string } }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    code:         await genCode('KH', 'customers'),
    name:         (fd.get('name') as string)?.trim(),
    address:      fd.get('address') as string || null,
    phone:        fd.get('phone') as string || null,
    email:        fd.get('email') as string || null,
    contact_name: fd.get('contact_name') as string || null,
    tax_code:     fd.get('tax_code') as string || null,
    notes:        fd.get('notes') as string || null,
  }
  const { data, error } = await createAdminClient()
    .from('customers').insert(payload).select('id, name').single()
  if (error) return { error: error.message }
  revalidatePath('/he-thong/khach-hang')
  return { customer: data }
}

export async function updateCustomer(id: string, fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    name:         (fd.get('name') as string)?.trim(),
    address:      fd.get('address') as string || null,
    phone:        fd.get('phone') as string || null,
    email:        fd.get('email') as string || null,
    contact_name: fd.get('contact_name') as string || null,
    tax_code:     fd.get('tax_code') as string || null,
    notes:        fd.get('notes') as string || null,
    is_active:    fd.get('is_active') !== 'false',
  }
  const { error } = await createAdminClient().from('customers').update(payload).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/he-thong/khach-hang')
  return {}
}

export async function deleteCustomer(id: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('customers').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/he-thong/khach-hang')
  return {}
}

// ── Suppliers ────────────────────────────────────────────────

export async function createSupplier(fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    code:         await genCode('NCC', 'suppliers'),
    name:         (fd.get('name') as string)?.trim(),
    address:      fd.get('address') as string || null,
    district:     fd.get('district') as string || null,
    ward:         fd.get('ward') as string || null,
    phone:        fd.get('phone') as string || null,
    email:        fd.get('email') as string || null,
    contact_name: fd.get('contact_name') as string || null,
    tax_code:     fd.get('tax_code') as string || null,
    notes:        fd.get('notes') as string || null,
  }
  const { error } = await createAdminClient().from('suppliers').insert(payload)
  if (error) return { error: error.message }
  revalidatePath('/he-thong/nha-cung-cap')
  return {}
}

export async function updateSupplier(id: string, fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    name:         (fd.get('name') as string)?.trim(),
    address:      fd.get('address') as string || null,
    district:     fd.get('district') as string || null,
    ward:         fd.get('ward') as string || null,
    phone:        fd.get('phone') as string || null,
    email:        fd.get('email') as string || null,
    contact_name: fd.get('contact_name') as string || null,
    tax_code:     fd.get('tax_code') as string || null,
    notes:        fd.get('notes') as string || null,
    is_active:    fd.get('is_active') !== 'false',
  }
  const { error } = await createAdminClient().from('suppliers').update(payload).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/he-thong/nha-cung-cap')
  return {}
}

export async function deleteSupplier(id: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('suppliers').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/he-thong/nha-cung-cap')
  return {}
}

// ── Production Teams ─────────────────────────────────────────

export async function createProductionTeam(fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    name:  (fd.get('name') as string)?.trim(),
    stage: fd.get('stage') as string || null,
    notes: fd.get('notes') as string || null,
  }
  const { error } = await createAdminClient().from('production_teams').insert(payload)
  if (error) return { error: error.message }
  revalidatePath('/he-thong/to-san-xuat')
  return {}
}

export async function updateProductionTeam(id: string, fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    name:  (fd.get('name') as string)?.trim(),
    stage: fd.get('stage') as string || null,
    notes: fd.get('notes') as string || null,
  }
  const { error } = await createAdminClient().from('production_teams').update(payload).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/he-thong/to-san-xuat')
  return {}
}

export async function deleteProductionTeam(id: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('production_teams').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/he-thong/to-san-xuat')
  return {}
}

// ── Users ─────────────────────────────────────────────────────

export async function inviteUser(
  email: string,
  password: string,
  fullName: string,
  role: string,
): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const admin = createAdminClient()
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role },
  })
  if (error) return { error: error.message }
  if (data.user) {
    await admin.from('profiles').upsert({
      id: data.user.id,
      email,
      full_name: fullName,
      role,
      is_active: true,
    }, { onConflict: 'id' })
  }
  revalidatePath('/he-thong/users')
  return {}
}

export async function updateUserRole(id: string, role: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('profiles').update({ role }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/he-thong/users')
  return {}
}

export async function toggleUserActive(id: string, isActive: boolean): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('profiles').update({ is_active: isActive }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/he-thong/users')
  return {}
}
