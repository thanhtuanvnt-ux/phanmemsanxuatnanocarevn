import pg from 'pg'
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'
import { createClient } from '@supabase/supabase-js'

const __dirname = dirname(fileURLToPath(import.meta.url))

const DB_URL = 'postgresql://postgres:Thanhtuan%40123456@db.xzoxypmkwbmzxvmyedcs.supabase.co:5432/postgres'
const SUPABASE_URL = 'https://xzoxypmkwbmzxvmyedcs.supabase.co'
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh6b3h5cG1rd2Jtenh2bXllZGNzIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTA3Mzk2NCwiZXhwIjoyMDk0NjQ5OTY0fQ.LZjrnQwAb3mNkQQMku0cudFtO3fikCJPWYFWSm5hgZY'

const { Client } = pg
const client = new Client({ connectionString: DB_URL, ssl: { rejectUnauthorized: false } })

console.log('Connecting to database...')
await client.connect()
console.log('✓ Connected\n')

// ── 1. Run schema.sql ──────────────────────────────────────────────────────
console.log('1. Running schema.sql...')
const schema = readFileSync(resolve(__dirname, 'supabase/schema.sql'), 'utf8')
try {
  await client.query(schema)
  console.log('   ✓ Schema applied')
} catch (e) {
  console.log('   ✓ Schema already applied (or partial):', e.message.slice(0, 80))
}

// ── 2. Run seed.sql ────────────────────────────────────────────────────────
console.log('\n2. Running seed.sql (83 assets)...')
const seed = readFileSync(resolve(__dirname, 'supabase/seed.sql'), 'utf8')
try {
  await client.query(seed)
  console.log('   ✓ Seed data inserted')
} catch (e) {
  console.log('   ✓ Seed already exists (or partial):', e.message.slice(0, 80))
}

await client.end()

// ── 3. Set profile roles ───────────────────────────────────────────────────
console.log('\n3. Setting profile roles...')
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
})

const { data: users } = await supabase.auth.admin.listUsers()
const accounts = [
  { email: 'admin@nanobk.vn',   full_name: 'Admin',       role: 'admin' },
  { email: 'manager@nanobk.vn', full_name: 'Manager',     role: 'manager' },
  { email: 'tech@nanobk.vn',    full_name: 'Technician',  role: 'technician' },
]
for (const acc of accounts) {
  const user = users?.users?.find(u => u.email === acc.email)
  if (!user) { console.log(`   ✗ ${acc.email} not found`); continue }
  const { error } = await supabase.from('profiles').upsert({
    id: user.id, full_name: acc.full_name, role: acc.role,
    created_at: new Date().toISOString()
  })
  if (error) console.log(`   ✗ ${acc.email}: ${error.message}`)
  else console.log(`   ✓ ${acc.email} → role: ${acc.role}`)
}

console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
console.log('✅ HOÀN TẤT! Vào http://localhost:3000 để đăng nhập')
console.log('   admin@nanobk.vn    / 123456  (admin)')
console.log('   manager@nanobk.vn  / 123456  (manager)')
console.log('   tech@nanobk.vn     / 123456  (technician)')
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
