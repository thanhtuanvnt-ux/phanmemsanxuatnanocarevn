import { createClient } from '@supabase/supabase-js'
import { readFileSync } from 'fs'
import { resolve } from 'path'

const SUPABASE_URL = 'https://xzoxypmkwbmzxvmyedcs.supabase.co'
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh6b3h5cG1rd2Jtenh2bXllZGNzIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3OTA3Mzk2NCwiZXhwIjoyMDk0NjQ5OTY0fQ.LZjrnQwAb3mNkQQMku0cudFtO3fikCJPWYFWSm5hgZY'
const PROJECT_REF = 'xzoxypmkwbmzxvmyedcs'

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
})

// ── 1. Check if schema exists ──────────────────────────────────────────────
console.log('1. Checking database schema...')
const { data: tableCheck, error: tableErr } = await supabase
  .from('profiles')
  .select('id')
  .limit(1)

const schemaExists = !tableErr || !tableErr.message.includes('does not exist')

if (!schemaExists) {
  console.log('   ⚠️  Tables not found — need to run schema.sql first')
  console.log('   See instructions below.')
} else {
  console.log('   ✓ Schema already applied')
}

// ── 2. Create admin user ───────────────────────────────────────────────────
console.log('\n2. Creating admin user admin@nanobk.vn...')
const { data: userData, error: userErr } = await supabase.auth.admin.createUser({
  email: 'admin@nanobk.vn',
  password: '123456',
  email_confirm: true,
  user_metadata: { full_name: 'Admin' }
})

if (userErr) {
  if (userErr.message.includes('already been registered') || userErr.message.includes('already exists')) {
    console.log('   ✓ User already exists, updating password...')
    // Find user by email
    const { data: listData } = await supabase.auth.admin.listUsers()
    const existing = listData?.users?.find(u => u.email === 'admin@nanobk.vn')
    if (existing) {
      await supabase.auth.admin.updateUserById(existing.id, { password: '123456', email_confirm: true })
      console.log('   ✓ Password reset to 123456')
      // Update profile role
      if (schemaExists) {
        const { error: pErr } = await supabase.from('profiles').upsert({
          id: existing.id,
          full_name: 'Admin',
          role: 'admin',
          created_at: new Date().toISOString()
        })
        if (!pErr) console.log('   ✓ Profile role set to admin')
        else console.log('   Profile update:', pErr.message)
      }
    }
  } else {
    console.log('   ✗ Error:', userErr.message)
  }
} else {
  console.log(`   ✓ User created: ${userData.user.id}`)
  // Update profile role
  if (schemaExists) {
    const { error: pErr } = await supabase.from('profiles').upsert({
      id: userData.user.id,
      full_name: 'Admin',
      role: 'admin',
      created_at: new Date().toISOString()
    })
    if (!pErr) console.log('   ✓ Profile role set to admin')
    else console.log('   Profile update:', pErr.message)
  }
}

// ── 3. Create test manager + technician ───────────────────────────────────
console.log('\n3. Creating manager + technician accounts...')
const testUsers = [
  { email: 'manager@nanobk.vn',    password: '123456', full_name: 'Manager',    role: 'manager' },
  { email: 'tech@nanobk.vn',       password: '123456', full_name: 'Technician', role: 'technician' },
]
for (const u of testUsers) {
  const { data: d, error: e } = await supabase.auth.admin.createUser({
    email: u.email, password: u.password, email_confirm: true,
    user_metadata: { full_name: u.full_name }
  })
  if (e && (e.message.includes('already been registered') || e.message.includes('already exists'))) {
    console.log(`   ✓ ${u.email} already exists`)
  } else if (e) {
    console.log(`   ✗ ${u.email}: ${e.message}`)
  } else {
    console.log(`   ✓ ${u.email} created`)
    if (schemaExists) {
      await supabase.from('profiles').upsert({
        id: d.user.id, full_name: u.full_name, role: u.role,
        created_at: new Date().toISOString()
      })
    }
  }
}

// ── Result ─────────────────────────────────────────────────────────────────
console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
if (!schemaExists) {
  console.log('⚠️  CHƯA XONG — cần chạy schema.sql trước:')
  console.log('   1. Vào https://supabase.com/dashboard/project/xzoxypmkwbmzxvmyedcs/sql/new')
  console.log('   2. Copy toàn bộ nội dung file supabase/schema.sql')
  console.log('   3. Paste vào SQL Editor → Run')
  console.log('   4. Làm tương tự với supabase/seed.sql')
  console.log('   5. Sau đó chạy lại script này: node /tmp/nanomaint-setup.mjs')
} else {
  console.log('✅ XONG! Đăng nhập tại http://localhost:3000')
  console.log('   admin@nanobk.vn    / 123456  (admin)')
  console.log('   manager@nanobk.vn  / 123456  (manager)')
  console.log('   tech@nanobk.vn     / 123456  (technician)')
}
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
