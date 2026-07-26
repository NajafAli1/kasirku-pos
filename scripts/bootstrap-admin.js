import fs from 'fs'
import path from 'path'
import { createClient } from '@supabase/supabase-js'

function parseDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return {}
  const text = fs.readFileSync(filePath, 'utf8')
  return text.split(/\r?\n/).reduce((acc, line) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) return acc
    const [key, ...rest] = trimmed.split('=')
    const value = rest.join('=').trim()
    acc[key.trim()] = value
    return acc
  }, {})
}

const env = parseDotEnv(path.resolve(process.cwd(), '.env'))
const SUPABASE_URL = env.VITE_SUPABASE_URL || process.env.VITE_SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
const ADMIN_EMAIL = env.BOOTSTRAP_ADMIN_EMAIL || process.env.BOOTSTRAP_ADMIN_EMAIL
const ADMIN_PASSWORD = env.BOOTSTRAP_ADMIN_PASSWORD || process.env.BOOTSTRAP_ADMIN_PASSWORD

if (!SUPABASE_URL) {
  console.error('Missing VITE_SUPABASE_URL in .env or environment.')
  process.exit(1)
}

if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error('Missing BOOTSTRAP_ADMIN_EMAIL or BOOTSTRAP_ADMIN_PASSWORD in .env or environment.')
  process.exit(1)
}

if (!SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_SERVICE_ROLE_KEY in .env or environment. Bootstrap requires a valid Supabase service role key.')
  process.exit(1)
}

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

async function adminCreateUser() {
  console.log('Using service role key for Supabase admin creation.')

  const { data: listData, error: listError } = await supabaseAdmin.auth.admin.listUsers({ limit: 1 })
  if (listError) {
    console.error('Failed to list Supabase users:', listError.message)
    return null
  }

  if (Array.isArray(listData?.users) && listData.users.length > 0) {
    console.log('Supabase already has an authenticated user. Bootstrap admin is disabled.')
    return { alreadyExists: true }
  }

  const { data: createData, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,
    user_metadata: {
      role: 'admin',
      full_name: 'Administrator',
    },
  })

  if (createError || !createData) {
    console.error('Failed to create admin user:', createError?.message)
    return null
  }

  return { id: createData.id, user: createData }
}

async function insertProfile(userId, metadata) {
  const profilePayload = {
    id: userId,
    full_name: metadata?.full_name ?? ADMIN_EMAIL,
    role: metadata?.role ?? 'admin',
    phone: metadata?.phone ?? null,
    avatar_url: metadata?.avatar_url ?? null,
  }

  const { error: profileError } = await supabaseAdmin.from('profiles').insert(profilePayload)

  if (profileError) {
    console.error('Failed to create profile for admin:', profileError.message)
    return false
  }
  return true
}

async function run() {
  const createResult = await adminCreateUser()

  if (!createResult) {
    console.error('Admin creation failed.')
    process.exit(1)
  }

  if (createResult.alreadyExists) {
    console.log('Bootstrap skipped because user already exists.')
    process.exit(0)
  }

  const profileCreated = await insertProfile(createResult.id, createResult.user.user_metadata)
  if (!profileCreated) {
    console.error('Failed to create admin profile.')
    process.exit(1)
  }

  console.log('Admin profile created.')
  console.log('Bootstrap complete. You may now login with the admin credentials:')
  console.log(`- email: ${ADMIN_EMAIL}`)
  console.log(`- password: ${ADMIN_PASSWORD}`)
}

run().catch((error) => {
  console.error('Unexpected bootstrap error:', error)
  process.exit(1)
})
