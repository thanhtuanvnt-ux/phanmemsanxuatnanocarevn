import { createAdminClient } from './supabase/admin'

export async function genCode(prefix: string, table: string): Promise<string> {
  const { data } = await createAdminClient()
    .from(table)
    .select('code')
    .like('code', `${prefix}-%`)

  let maxNum = 0
  for (const row of data ?? []) {
    const match = (row.code as string | null)?.match(/(\d+)$/)
    if (match) {
      const n = parseInt(match[1], 10)
      if (n > maxNum) maxNum = n
    }
  }

  return `${prefix}-${String(maxNum + 1).padStart(4, '0')}`
}
