import fs from 'fs'
import path from 'path'
import { createClient } from '@supabase/supabase-js'

function parseDotEnv(filePath) {
  const env = {}
  if (!fs.existsSync(filePath)) return env
  const text = fs.readFileSync(filePath, 'utf8')
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const [key, ...rest] = line.split('=')
    env[key.trim()] = rest.join('=').trim()
  }
  return env
}

const env = parseDotEnv(path.resolve(process.cwd(), '.env'))
const url = env.VITE_SUPABASE_URL
const anonKey = env.VITE_SUPABASE_ANON_KEY
const email = env.BOOTSTRAP_ADMIN_EMAIL
const password = env.BOOTSTRAP_ADMIN_PASSWORD

if (!url || !anonKey || !email || !password) {
  console.error('Missing required env values')
  process.exit(1)
}

const supabase = createClient(url, anonKey)

async function run() {
  console.log('Attempting login for', email)
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  console.log('signIn error:', error?.message ?? null)
  console.log('signIn data:', data)
}

run().catch((err) => console.error('Unexpected error', err))
