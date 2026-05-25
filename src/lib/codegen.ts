import { createAdminClient } from './supabase/admin'

export async function genCode(prefix: string, table: string): Promise<string> {
  const { data } = await createAdminClient()
    .from(table)
    .select('code')
    .like('code', `${prefix}-%`)
    .order('code', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (!data?.code) return `${prefix}-0001`
  const match = (data.code as string).match(/(\d+)$/)
  const lastNum = match ? parseInt(match[1]) : 0
  return `${prefix}-${String(lastNum + 1).padStart(4, '0')}`
}
