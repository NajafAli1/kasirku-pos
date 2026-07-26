import fs from 'fs'
import path from 'path'
import { createClient } from '@supabase/supabase-js'

function parseDotEnv(filePath) {
  if (!fs.existsSync(filePath)) return {}
  const text = fs.readFileSync(filePath, 'utf8')
  return text.split(/\r?\n/).reduce((acc, line) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) return acc
    const [key, ...rest] = line.split('=')
    const value = rest.join('=').trim()
    acc[key.trim()] = value
    return acc
  }, {})
}

const env = parseDotEnv(path.resolve(process.cwd(), '.env'))
const url = env.VITE_SUPABASE_URL
const anonKey = env.VITE_SUPABASE_ANON_KEY
const email = env.BOOTSTRAP_ADMIN_EMAIL
const password = env.BOOTSTRAP_ADMIN_PASSWORD

console.log({ url, anonKey: !!anonKey, email, password: password ? '***' : null })

const supabase = createClient(url, anonKey)

async function run() {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  })
  console.log('RESULT', { data, error })
}

run().catch((err) => console.error('ERR', err))
