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


function calcNextDue(base: string, type: string, val: number): string {
  const d = new Date(base)
  if (type === 'daily')     d.setDate(d.getDate() + val)
  if (type === 'weekly')    d.setDate(d.getDate() + val * 7)
  if (type === 'monthly')   d.setMonth(d.getMonth() + val)
  if (type === 'quarterly') d.setMonth(d.getMonth() + val * 3)
  if (type === 'yearly')    d.setFullYear(d.getFullYear() + val)
  return d.toISOString().split('T')[0]
}

// ── Equipment ─────────────────────────────────────────────────

export async function createEquipment(fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    code:          await genCode('TB', 'equipment'),
    name:          (fd.get('name') as string)?.trim(),
    model:         fd.get('model') as string || null,
    manufacturer:  fd.get('manufacturer') as string || null,
    serial_number: fd.get('serial_number') as string || null,
    location:      fd.get('location') as string || null,
    purchase_date: fd.get('purchase_date') as string || null,
    status:        fd.get('status') as string || 'active',
    notes:         fd.get('notes') as string || null,
  }
  const { error } = await createAdminClient().from('equipment').insert(payload)
  if (error) return { error: error.message }
  revalidatePath('/thiet-bi')
  return {}
}

export async function updateEquipment(id: string, fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    name:          (fd.get('name') as string)?.trim(),
    model:         fd.get('model') as string || null,
    manufacturer:  fd.get('manufacturer') as string || null,
    serial_number: fd.get('serial_number') as string || null,
    location:      fd.get('location') as string || null,
    purchase_date: fd.get('purchase_date') as string || null,
    status:        fd.get('status') as string || 'active',
    notes:         fd.get('notes') as string || null,
    updated_at:    new Date().toISOString(),
  }
  const { error } = await createAdminClient().from('equipment').update(payload).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/thiet-bi')
  revalidatePath(`/thiet-bi/${id}`)
  return {}
}

export async function deleteEquipment(id: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('equipment').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/thiet-bi')
  return {}
}

export async function createEquipmentLog(equipmentId: string, fd: FormData): Promise<{ error?: string }> {
  let user: { id: string }
  try { user = await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    equipment_id:   equipmentId,
    log_type:       fd.get('log_type') as string || 'maintenance',
    performed_date: fd.get('performed_date') as string,
    performed_by:   fd.get('performed_by') as string || null,
    description:    (fd.get('description') as string)?.trim(),
    result:         fd.get('result') as string || null,
    next_date:      fd.get('next_date') as string || null,
    cost:           fd.get('cost') ? Number(fd.get('cost')) : null,
    downtime_hours: fd.get('downtime_hours') ? Number(fd.get('downtime_hours')) : null,
    notes:          fd.get('notes') as string || null,
    created_by:     user.id,
  }
  const admin = createAdminClient()
  const newStatus = fd.get('update_status') as string | null
  if (newStatus) {
    await admin.from('equipment').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('id', equipmentId)
  }
  const { error } = await admin.from('equipment_logs').insert(payload)
  if (error) return { error: error.message }
  revalidatePath(`/thiet-bi/${equipmentId}`)
  revalidatePath('/thiet-bi')
  return {}
}

// ── Maintenance Schedules ─────────────────────────────────────

export async function createSchedule(fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const freqType  = fd.get('frequency_type') as string
  const freqVal   = Number(fd.get('frequency_value') || 1)
  const startDate = fd.get('start_date') as string || new Date().toISOString().split('T')[0]
  const payload = {
    equipment_id:    fd.get('equipment_id') as string,
    name:            (fd.get('name') as string)?.trim(),
    frequency_type:  freqType,
    frequency_value: freqVal,
    description:     fd.get('description') as string || null,
    assigned_to:     fd.get('assigned_to') as string || null,
    next_due_date:   calcNextDue(startDate, freqType, freqVal),
  }
  const { error } = await createAdminClient().from('maintenance_schedules').insert(payload)
  if (error) return { error: error.message }
  revalidatePath('/thiet-bi/lich-bao-duong')
  return {}
}

export async function updateSchedule(id: string, fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    name:            (fd.get('name') as string)?.trim(),
    frequency_type:  fd.get('frequency_type') as string,
    frequency_value: Number(fd.get('frequency_value') || 1),
    description:     fd.get('description') as string || null,
    assigned_to:     fd.get('assigned_to') as string || null,
    next_due_date:   fd.get('next_due_date') as string || null,
    is_active:       fd.get('is_active') !== 'false',
  }
  const { error } = await createAdminClient().from('maintenance_schedules').update(payload).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/thiet-bi/lich-bao-duong')
  return {}
}

export async function deleteSchedule(id: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('maintenance_schedules').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/thiet-bi/lich-bao-duong')
  return {}
}

// ── Work Orders ───────────────────────────────────────────────

export async function createWorkOrder(fd: FormData): Promise<{ error?: string; id?: string }> {
  let user: { id: string }
  try { user = await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    code:           await genCode('WO', 'equipment_work_orders'),
    equipment_id:   fd.get('equipment_id') as string,
    schedule_id:    fd.get('schedule_id') as string || null,
    wo_type:        fd.get('wo_type') as string || 'corrective',
    priority:       fd.get('priority') as string || 'normal',
    title:          (fd.get('title') as string)?.trim(),
    description:    fd.get('description') as string || null,
    reported_by:    fd.get('reported_by') as string || null,
    assigned_to:    fd.get('assigned_to') as string || null,
    scheduled_date: fd.get('scheduled_date') as string || null,
    created_by:     user.id,
  }
  const { data, error } = await createAdminClient().from('equipment_work_orders').insert(payload).select('id').single()
  if (error) return { error: error.message }
  revalidatePath('/thiet-bi/phieu-cong-viec')
  return { id: data.id }
}

export async function updateWorkOrderStatus(
  id: string,
  status: string,
  extra?: { resolution?: string; root_cause?: string; downtime_hours?: number; total_cost?: number }
): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload: Record<string, unknown> = { status, updated_at: new Date().toISOString() }
  if (status === 'in_progress') payload.started_at = new Date().toISOString()
  if (status === 'completed')   payload.completed_at = new Date().toISOString()
  if (extra?.resolution)     payload.resolution     = extra.resolution
  if (extra?.root_cause)     payload.root_cause      = extra.root_cause
  if (extra?.downtime_hours != null) payload.downtime_hours = extra.downtime_hours
  if (extra?.total_cost != null)     payload.total_cost     = extra.total_cost

  const { error } = await createAdminClient().from('equipment_work_orders').update(payload).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/thiet-bi/phieu-cong-viec')
  revalidatePath(`/thiet-bi/phieu-cong-viec/${id}`)
  return {}
}

export async function completeWorkOrder(id: string, fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const admin = createAdminClient()

  // Update WO status
  const { error } = await admin.from('equipment_work_orders').update({
    status:         'completed',
    completed_at:   new Date().toISOString(),
    resolution:     fd.get('resolution') as string || null,
    root_cause:     fd.get('root_cause') as string || null,
    downtime_hours: fd.get('downtime_hours') ? Number(fd.get('downtime_hours')) : null,
    total_cost:     fd.get('total_cost') ? Number(fd.get('total_cost')) : null,
    updated_at:     new Date().toISOString(),
  }).eq('id', id)
  if (error) return { error: error.message }

  // Update equipment status if specified
  const eqId     = fd.get('equipment_id') as string
  const eqStatus = fd.get('equipment_status') as string
  if (eqId && eqStatus) {
    await admin.from('equipment').update({ status: eqStatus, updated_at: new Date().toISOString() }).eq('id', eqId)
  }

  // Update schedule last_done if linked
  const scheduleId    = fd.get('schedule_id') as string
  const completedDate = new Date().toISOString().split('T')[0]
  if (scheduleId) {
    const { data: sched } = await admin.from('maintenance_schedules').select('frequency_type,frequency_value').eq('id', scheduleId).single()
    if (sched) {
      const nextDue = calcNextDue(completedDate, sched.frequency_type, sched.frequency_value)
      await admin.from('maintenance_schedules').update({ last_done_date: completedDate, next_due_date: nextDue }).eq('id', scheduleId)
    }
  }

  revalidatePath('/thiet-bi/phieu-cong-viec')
  revalidatePath(`/thiet-bi/phieu-cong-viec/${id}`)
  revalidatePath('/thiet-bi/lich-bao-duong')
  revalidatePath('/thiet-bi')
  return {}
}

export async function addPartsToWorkOrder(
  woId: string,
  parts: { spare_part_id: string; quantity: number; unit_cost?: number | null; notes?: string }[]
): Promise<{ error?: string }> {
  let user: { id: string }
  try { user = await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  if (!parts.length) return {}
  const admin = createAdminClient()

  // Insert wo_parts_used rows
  const rows = parts.map(p => ({ wo_id: woId, ...p }))
  const { error } = await admin.from('wo_parts_used').insert(rows)
  if (error) return { error: error.message }

  // Deduct stock + log movements
  for (const p of parts) {
    const { data: sp } = await admin.from('spare_parts').select('stock').eq('id', p.spare_part_id).single()
    if (sp) {
      await admin.from('spare_parts').update({ stock: sp.stock - p.quantity }).eq('id', p.spare_part_id)
    }
    await admin.from('spare_parts_movements').insert({
      spare_part_id: p.spare_part_id,
      change_qty:    -p.quantity,
      reason:        `Sử dụng cho phiếu ${woId}`,
      wo_id:         woId,
      created_by:    user.id,
    })
  }

  revalidatePath(`/thiet-bi/phieu-cong-viec/${woId}`)
  revalidatePath('/thiet-bi/phu-tung')
  return {}
}

// ── Spare Parts ───────────────────────────────────────────────

export async function createSparePart(fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    code:      await genCode('PT', 'spare_parts'),
    name:      (fd.get('name') as string)?.trim(),
    unit:      fd.get('unit') as string || null,
    stock:     Number(fd.get('stock') || 0),
    min_stock: Number(fd.get('min_stock') || 0),
    location:  fd.get('location') as string || null,
    supplier:  fd.get('supplier') as string || null,
    unit_cost: fd.get('unit_cost') ? Number(fd.get('unit_cost')) : null,
    notes:     fd.get('notes') as string || null,
  }
  const { error } = await createAdminClient().from('spare_parts').insert(payload)
  if (error) return { error: error.message }
  revalidatePath('/thiet-bi/phu-tung')
  return {}
}

export async function updateSparePart(id: string, fd: FormData): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const payload = {
    name:       (fd.get('name') as string)?.trim(),
    unit:       fd.get('unit') as string || null,
    min_stock:  Number(fd.get('min_stock') || 0),
    location:   fd.get('location') as string || null,
    supplier:   fd.get('supplier') as string || null,
    unit_cost:  fd.get('unit_cost') ? Number(fd.get('unit_cost')) : null,
    notes:      fd.get('notes') as string || null,
    updated_at: new Date().toISOString(),
  }
  const { error } = await createAdminClient().from('spare_parts').update(payload).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/thiet-bi/phu-tung')
  return {}
}

export async function adjustSparePartStock(
  id: string, changeQty: number, reason: string
): Promise<{ error?: string }> {
  let user: { id: string }
  try { user = await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const admin = createAdminClient()
  const { data: sp } = await admin.from('spare_parts').select('stock').eq('id', id).single()
  if (!sp) return { error: 'Không tìm thấy phụ tùng' }
  const newStock = sp.stock + changeQty
  if (newStock < 0) return { error: 'Tồn kho không đủ' }
  const [r1, r2] = await Promise.all([
    admin.from('spare_parts').update({ stock: newStock, updated_at: new Date().toISOString() }).eq('id', id),
    admin.from('spare_parts_movements').insert({ spare_part_id: id, change_qty: changeQty, reason, created_by: user.id }),
  ])
  if (r1.error) return { error: r1.error.message }
  if (r2.error) return { error: r2.error.message }
  revalidatePath('/thiet-bi/phu-tung')
  return {}
}

export async function deleteSparePart(id: string): Promise<{ error?: string }> {
  try { await requireAuth() } catch { return { error: 'Chưa đăng nhập' } }
  const { error } = await createAdminClient().from('spare_parts').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/thiet-bi/phu-tung')
  return {}
}
