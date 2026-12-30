import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

dotenv.config()

const supabaseUrl = process.env.SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in backend/.env')
  process.exit(1)
}

const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@shopease.ng').trim().toLowerCase()
const adminName = process.env.SEED_ADMIN_NAME || 'Super Admin'
const providedPassword = process.env.SEED_ADMIN_PASSWORD
const adminPassword =
  providedPassword && providedPassword.length >= 8
    ? providedPassword
    : `ShopEase#${crypto.randomBytes(6).toString('hex')}`

async function seedAdmin() {
  const supabase = createClient(supabaseUrl!, serviceRoleKey!, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { data: existing } = await supabase
    .from('admin_users')
    .select('id, email, role')
    .eq('email', adminEmail)
    .maybeSingle()

  if (existing) {
    console.log(`Admin already exists: ${existing.email} (${existing.role})`)
    return
  }

  const passwordHash = await bcrypt.hash(adminPassword, 12)

  const { data, error } = await supabase
    .from('admin_users')
    .insert({
      full_name: adminName,
      email: adminEmail,
      password_hash: passwordHash,
      role: 'super_admin',
      is_active: true,
    })
    .select('id, full_name, email, role')
    .single()

  if (error || !data) {
    console.error('Failed to seed super admin:', error?.message)
    process.exit(1)
  }

  console.log('Seeded Super Admin successfully!')
  console.log(`  Email:    ${data.email}`)
  console.log(`  Role:     ${data.role}`)
  if (!providedPassword) {
    console.log(`  Password: ${adminPassword}`)
    console.log('  (Save this password now and change it after first login.)')
  }
}

seedAdmin().catch((err) => {
  console.error('Seed script failed:', err)
  process.exit(1)
})
