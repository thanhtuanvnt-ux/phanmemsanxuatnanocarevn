'use server'

import { createClient } from '@/lib/supabase/server'
import { genCode } from '@/lib/codegen'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createOrder(data: {
  customer_id?: string
  delivery_date?: string
  notes?: string
  items: {
    product_id?: string
    quantity: number
    unit_id?: string
    reg_number?: string
    batch_size?: number
    notes?: string
  }[]
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const { data: order, error } = await supabase.from('orders').insert({
    code:          await genCode('DH', 'orders'),
    customer_id:   data.customer_id || null,
    delivery_date: data.delivery_date || null,
    notes:         data.notes || null,
    created_by:    user.id,
    status:        'draft',
  }).select('id').single()

  if (error) return { error: error.message }

  if (data.items.length > 0) {
    const items = data.items.map(i => ({ ...i, order_id: order.id }))
    const { error: itemErr } = await supabase.from('order_items').insert(items)
    if (itemErr) return { error: itemErr.message }
  }

  await supabase.from('order_history').insert({
    order_id: order.id, user_id: user.id, action: 'Tạo đơn hàng',
  })

  revalidatePath('/don-hang')
  redirect(`/don-hang/${order.id}`)
}

export async function updateOrderStatus(
  orderId: string,
  status: string,
  note?: string
): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Chưa đăng nhập' }

  const updateData: Record<string, unknown> = { status }
  if (status === 'approved') {
    updateData.approved_by = user.id
    updateData.approved_at = new Date().toISOString()
  }
  if (status === 'rejected' && note) {
    updateData.reject_reason = note
  }

  const { error } = await supabase.from('orders').update(updateData).eq('id', orderId)
  if (error) return { error: error.message }

  const actionMap: Record<string, string> = {
    pending_approval: 'Gửi duyệt đơn hàng',
    approved:         'Duyệt đơn hàng',
    rejected:         'Từ chối đơn hàng',
    cancelled:        'Huỷ đơn hàng',
    completed:        'Hoàn thành đơn hàng',
  }

  await supabase.from('order_history').insert({
    order_id: orderId,
    user_id:  user.id,
    action:   actionMap[status] ?? `Cập nhật trạng thái: ${status}`,
    note:     note || null,
  })

  revalidatePath('/don-hang')
  revalidatePath(`/don-hang/${orderId}`)
  return {}
}

export async function deleteOrder(orderId: string): Promise<{ error?: string }> {
  const supabase = await createClient()
  const { data: order } = await supabase.from('orders').select('status').eq('id', orderId).single()
  if (order?.status !== 'draft') return { error: 'Chỉ xoá được đơn nháp' }

  const { error } = await supabase.from('orders').delete().eq('id', orderId)
  if (error) return { error: error.message }

  revalidatePath('/don-hang')
  redirect('/don-hang')
}
