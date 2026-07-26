import fs from 'fs'
import path from 'path'
import { createClient } from '@supabase/supabase-js'

// Seeds realistic minimarket demo data (categories, suppliers, customers, products, sales)
// for portfolio/demo purposes. Uses the Supabase service role key, mirroring bootstrap-admin.js.
// Safe to re-run: categories/products upsert on their unique columns (name/barcode), while
// suppliers/customers/sales are skipped entirely if the table already has data, to avoid
// piling up duplicate demo rows on every run.
//
// Simplification: product `stock` is seeded as its final realistic value. It is NOT
// retroactively decremented to reconcile against the 50 generated historical sales -
// reconciling 100 products against 50 historical multi-item sales isn't worth the
// complexity for demo data.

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

if (!SUPABASE_URL) {
  console.error('Missing VITE_SUPABASE_URL in .env or environment.')
  process.exit(1)
}

if (!SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_SERVICE_ROLE_KEY in .env or environment. Seeding requires a valid Supabase service role key.')
  process.exit(1)
}

const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

// ---------- helpers ----------

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function pickRandom(arr) {
  return arr[randomInt(0, arr.length - 1)]
}

function pickDistinct(arr, count) {
  const pool = [...arr]
  const picked = []
  const n = Math.min(count, pool.length)
  for (let i = 0; i < n; i++) {
    const index = randomInt(0, pool.length - 1)
    picked.push(pool[index])
    pool.splice(index, 1)
  }
  return picked
}

function randomRecentTimestamp(maxDaysAgo) {
  // weighted towards more recent days so weekly/monthly charts look realistic
  const daysAgo = Math.floor(Math.pow(Math.random(), 1.5) * maxDaysAgo)
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(randomInt(8, 21), randomInt(0, 59), randomInt(0, 59), 0)
  return date
}

// ---------- seed data ----------

const CATEGORY_SEEDS = [
  { name: 'Makanan Instan', description: 'Mie instan dan makanan siap saji.', icon: 'food' },
  { name: 'Minuman', description: 'Air mineral, minuman ringan, dan isotonik.', icon: 'drink' },
  { name: 'Snack', description: 'Keripik dan camilan ringan.', icon: 'snack' },
  { name: 'Biskuit', description: 'Biskuit dan wafer.', icon: 'biscuit' },
  { name: 'Permen', description: 'Permen dan gula-gula.', icon: 'candy' },
  { name: 'Susu', description: 'Susu cair, kental manis, dan bubuk.', icon: 'milk' },
  { name: 'Roti', description: 'Roti tawar dan roti isi.', icon: 'bakery' },
  { name: 'Frozen Food', description: 'Nugget, sosis, dan makanan beku.', icon: 'frozen' },
  { name: 'Bumbu Dapur', description: 'Penyedap rasa dan bumbu masak.', icon: 'spice' },
  { name: 'Kebersihan', description: 'Deterjen dan produk pembersih rumah.', icon: 'cleaning' },
  { name: 'Perawatan Tubuh', description: 'Sabun, sampo, dan perawatan diri.', icon: 'personal-care' },
  { name: 'Bayi', description: 'Popok dan kebutuhan bayi.', icon: 'baby' },
  { name: 'Rokok', description: 'Produk tembakau.', icon: 'tobacco' },
  { name: 'ATK', description: 'Alat tulis kantor dan sekolah.', icon: 'stationery' },
]

const SUPPLIER_SEEDS = [
  { name: 'PT Indofood CBP Sukses Makmur', city: 'Jakarta' },
  { name: 'PT Wings Food', city: 'Surabaya' },
  { name: 'PT Mayora Indah', city: 'Tangerang' },
  { name: 'PT Garudafood Putra Putri Jaya', city: 'Jakarta' },
  { name: 'PT Unilever Indonesia', city: 'Tangerang' },
  { name: 'PT Nestle Indonesia', city: 'Jakarta' },
  { name: 'PT Ultra Jaya Milk Industry', city: 'Bandung' },
  { name: 'PT Kalbe Nutritionals', city: 'Jakarta' },
  { name: 'PT Coca-Cola Europacific Partners Indonesia', city: 'Bekasi' },
  { name: 'PT Danone Indonesia', city: 'Jakarta' },
  { name: 'PT Nippon Indosari Corpindo (Sari Roti)', city: 'Cikarang' },
  { name: 'PT Orang Tua Group', city: 'Jakarta' },
  { name: 'PT Kino Indonesia', city: 'Jakarta' },
  { name: 'PT ABC President Indonesia', city: 'Bekasi' },
  { name: 'PT Siantar Top', city: 'Sidoarjo' },
].map((s, index) => ({
  ...s,
  email: `sales@${s.name.toLowerCase().replace(/^pt\s+/, '').replace(/[^a-z0-9]+/g, '')}.co.id`,
  phone: `021-55${String(100 + index).padStart(5, '0')}`,
  address: `Kawasan Industri ${s.city} Blok ${String.fromCharCode(65 + (index % 6))}-${index + 1}`,
  is_active: index !== 6, // one inactive supplier for demo variety
}))

const CUSTOMER_NAMES = [
  'Budi Santoso', 'Siti Aminah', 'Andi Wijaya', 'Dewi Lestari', 'Agus Setiawan',
  'Rina Kartika', 'Eko Prasetyo', 'Fitri Handayani', 'Hendra Gunawan', 'Maya Sari',
  'Rudi Hartono', 'Nur Aisyah', 'Bambang Sutrisno', 'Wulan Ramadhani', 'Joko Susilo',
  'Indah Permata', 'Dedi Kurniawan', 'Yuni Astuti', 'Fajar Nugroho', 'Lina Marlina',
  'Arief Rahman', 'Sri Wahyuni', 'Taufik Hidayat', 'Ratna Sari', 'Hadi Wijaya',
  'Melati Putri', 'Iwan Setiadi', 'Dian Puspita', 'Rizki Ramadhan', 'Ayu Lestari',
]

const CUSTOMER_SEEDS = CUSTOMER_NAMES.map((name, index) => {
  const slug = name.toLowerCase().replace(/\s+/g, '.')
  const memberSince = new Date()
  memberSince.setDate(memberSince.getDate() - randomInt(30, 730))
  return {
    name,
    email: `${slug}@gmail.com`,
    phone: `08${randomInt(11, 99)}${String(randomInt(1000000, 9999999))}`,
    address: `Jl. ${pickRandom(['Merdeka', 'Sudirman', 'Diponegoro', 'Ahmad Yani', 'Gatot Subroto', 'Kartini'])} No. ${index + 1}`,
    member_since: memberSince.toISOString().slice(0, 10),
    status: index % 9 === 0 ? 'inactive' : 'active',
  }
})

const PRODUCT_SEEDS = [
  // Makanan Instan
  { name: 'Indomie Goreng 85g', category: 'Makanan Instan', cost: 2500, sell: 3000, stock: 120 },
  { name: 'Indomie Soto 75g', category: 'Makanan Instan', cost: 2500, sell: 3000, stock: 100 },
  { name: 'Indomie Ayam Bawang 70g', category: 'Makanan Instan', cost: 2500, sell: 3000, stock: 90 },
  { name: 'Mie Sedaap Goreng 82g', category: 'Makanan Instan', cost: 2400, sell: 2900, stock: 80 },
  { name: 'Mie Sedaap Soto 82g', category: 'Makanan Instan', cost: 2400, sell: 2900, stock: 75 },
  { name: 'Supermi Goreng 80g', category: 'Makanan Instan', cost: 2300, sell: 2800, stock: 60 },
  { name: 'Sarimi Isi 2 Ayam Bawang', category: 'Makanan Instan', cost: 2600, sell: 3200, stock: 50 },
  { name: 'Pop Mie Ayam 75g', category: 'Makanan Instan', cost: 3500, sell: 4500, stock: 45 },
  // Minuman
  { name: 'Aqua Botol 600ml', category: 'Minuman', cost: 2500, sell: 3500, stock: 150 },
  { name: 'Aqua Gelas 240ml (isi 24)', category: 'Minuman', cost: 18000, sell: 24000, stock: 30 },
  { name: 'Le Minerale Botol 600ml', category: 'Minuman', cost: 2600, sell: 3500, stock: 100 },
  { name: 'Teh Botol Sosro 450ml', category: 'Minuman', cost: 3500, sell: 5000, stock: 90 },
  { name: 'Pocari Sweat 350ml', category: 'Minuman', cost: 5500, sell: 7500, stock: 70 },
  { name: 'Coca Cola Kaleng 330ml', category: 'Minuman', cost: 5000, sell: 7000, stock: 80 },
  { name: 'Sprite Kaleng 330ml', category: 'Minuman', cost: 5000, sell: 7000, stock: 70 },
  { name: 'Fanta Kaleng 330ml', category: 'Minuman', cost: 5000, sell: 7000, stock: 4 },
  { name: 'Sprite Botol 390ml', category: 'Minuman', cost: 4000, sell: 5500, stock: 45 },
  // Snack
  { name: 'Chitato Sapi Panggang 68g', category: 'Snack', cost: 8500, sell: 11000, stock: 60 },
  { name: 'Chitato Rasa Keju 68g', category: 'Snack', cost: 8500, sell: 11000, stock: 55 },
  { name: 'Qtela Singkong Balado 62g', category: 'Snack', cost: 6500, sell: 9000, stock: 40 },
  { name: 'Taro Net Rasa Sapi Panggang', category: 'Snack', cost: 4500, sell: 6000, stock: 50 },
  { name: 'Lays Rumput Laut 68g', category: 'Snack', cost: 9000, sell: 12000, stock: 3 },
  { name: 'Kusuka Potato Chips Original', category: 'Snack', cost: 8000, sell: 11000, stock: 45 },
  { name: 'Chiki Balls Jagung Bakar', category: 'Snack', cost: 3000, sell: 4000, stock: 70 },
  { name: 'Piattos Sapi Panggang', category: 'Snack', cost: 8500, sell: 11000, stock: 40 },
  // Biskuit
  { name: 'Roma Kelapa 300g', category: 'Biskuit', cost: 9500, sell: 12000, stock: 60 },
  { name: 'Oreo Original 137g', category: 'Biskuit', cost: 7500, sell: 10000, stock: 80 },
  { name: 'Better Cheese 90g', category: 'Biskuit', cost: 4500, sell: 6000, stock: 55 },
  { name: 'Beng Beng 20g', category: 'Biskuit', cost: 1500, sell: 2000, stock: 100 },
  { name: 'Good Time Cookies Chocochips', category: 'Biskuit', cost: 8500, sell: 11000, stock: 45 },
  { name: 'Roma Malkist Coklat', category: 'Biskuit', cost: 6500, sell: 8500, stock: 40 },
  { name: 'Nissin Wafers Chocolate', category: 'Biskuit', cost: 5500, sell: 7500, stock: 35 },
  // Permen
  { name: 'Mentos Mint Roll', category: 'Permen', cost: 3000, sell: 4000, stock: 80 },
  { name: 'Relaxa Peppermint', category: 'Permen', cost: 2500, sell: 3500, stock: 60 },
  { name: 'Kopiko Kopi Susu', category: 'Permen', cost: 2500, sell: 3500, stock: 90 },
  { name: 'Alpenliebe Cappuccino', category: 'Permen', cost: 2000, sell: 3000, stock: 70 },
  { name: 'Kopiko Original', category: 'Permen', cost: 2500, sell: 3500, stock: 65 },
  { name: 'Frutella Rasa Jeruk', category: 'Permen', cost: 2200, sell: 3000, stock: 4 },
  { name: 'Yupi Gummy Candy', category: 'Permen', cost: 6000, sell: 8000, stock: 30 },
  // Susu
  { name: 'Ultra Milk Coklat 250ml', category: 'Susu', cost: 5000, sell: 6500, stock: 90 },
  { name: 'Ultra Milk Full Cream 250ml', category: 'Susu', cost: 5000, sell: 6500, stock: 85 },
  { name: 'Indomilk Kental Manis 370g', category: 'Susu', cost: 9500, sell: 12000, stock: 50 },
  { name: 'Bear Brand Susu Steril 189ml', category: 'Susu', cost: 8500, sell: 11000, stock: 60 },
  { name: 'Milo Activ-Go 200ml', category: 'Susu', cost: 5500, sell: 7000, stock: 70 },
  { name: 'Indomilk UHT Stroberi 190ml', category: 'Susu', cost: 4500, sell: 6000, stock: 55 },
  { name: 'Frisian Flag Full Cream 1kg', category: 'Susu', cost: 45000, sell: 55000, stock: 20 },
  { name: 'Cimory Yogurt Drink 250ml', category: 'Susu', cost: 6500, sell: 8500, stock: 35 },
  // Roti
  { name: 'Sari Roti Tawar Spesial', category: 'Roti', cost: 12000, sell: 15000, stock: 30 },
  { name: 'Sari Roti Sobek Coklat', category: 'Roti', cost: 9500, sell: 12000, stock: 35 },
  { name: 'Roti O Original', category: 'Roti', cost: 8000, sell: 11000, stock: 25 },
  { name: 'Sari Roti Isi Coklat', category: 'Roti', cost: 2500, sell: 3500, stock: 40 },
  { name: 'Roti Coklat Kasur', category: 'Roti', cost: 6500, sell: 9000, stock: 3 },
  { name: 'Sari Roti Burger Bun', category: 'Roti', cost: 8500, sell: 11000, stock: 20 },
  // Frozen Food
  { name: 'Nugget Fiesta Ayam 500g', category: 'Frozen Food', cost: 22000, sell: 28000, stock: 25 },
  { name: 'So Good Sosis Ayam 500g', category: 'Frozen Food', cost: 20000, sell: 26000, stock: 30 },
  { name: 'Kanzler Sosis Sapi 280g', category: 'Frozen Food', cost: 18000, sell: 23000, stock: 28 },
  { name: 'So Good Bakso Sapi 500g', category: 'Frozen Food', cost: 21000, sell: 27000, stock: 22 },
  { name: 'Fiesta Chicken Katsu 250g', category: 'Frozen Food', cost: 16000, sell: 21000, stock: 18 },
  { name: 'Kanzler Nugget Ayam 250g', category: 'Frozen Food', cost: 14000, sell: 19000, stock: 20 },
  // Bumbu Dapur
  { name: 'Royco Ayam 8g (renceng)', category: 'Bumbu Dapur', cost: 6000, sell: 8000, stock: 60 },
  { name: 'Masako Ayam 8g (renceng)', category: 'Bumbu Dapur', cost: 6000, sell: 8000, stock: 55 },
  { name: 'Sasa Bumbu Racik Rendang', category: 'Bumbu Dapur', cost: 3500, sell: 5000, stock: 40 },
  { name: 'Ladaku Lada Bubuk 20g', category: 'Bumbu Dapur', cost: 4000, sell: 5500, stock: 35 },
  { name: 'Royco Sapi 8g (renceng)', category: 'Bumbu Dapur', cost: 6000, sell: 8000, stock: 50 },
  { name: 'Sasa MSG 250g', category: 'Bumbu Dapur', cost: 8000, sell: 10000, stock: 30 },
  { name: 'Masako Sapi 8g (renceng)', category: 'Bumbu Dapur', cost: 6000, sell: 8000, stock: 4 },
  // Kebersihan
  { name: 'Rinso Anti Noda 800g', category: 'Kebersihan', cost: 15000, sell: 19000, stock: 40 },
  { name: 'Attack Clean Maximizer 800g', category: 'Kebersihan', cost: 16000, sell: 20000, stock: 38 },
  { name: 'So Klin Matic Front Load 800g', category: 'Kebersihan', cost: 15500, sell: 19500, stock: 30 },
  { name: 'Sunlight Jeruk Nipis 755ml', category: 'Kebersihan', cost: 12000, sell: 15000, stock: 45 },
  { name: 'Mama Lemon Pencuci Piring 800ml', category: 'Kebersihan', cost: 11500, sell: 14500, stock: 42 },
  { name: 'Rinso Molto Ultra 770ml', category: 'Kebersihan', cost: 14000, sell: 18000, stock: 25 },
  { name: 'Attack Softener 900ml', category: 'Kebersihan', cost: 13000, sell: 17000, stock: 20 },
  { name: 'So Klin Pewangi Pakaian 900ml', category: 'Kebersihan', cost: 12500, sell: 16000, stock: 30 },
  // Perawatan Tubuh
  { name: 'Lifebuoy Sabun Batang 85g', category: 'Perawatan Tubuh', cost: 3000, sell: 4000, stock: 70 },
  { name: 'Lux Sabun Batang 85g', category: 'Perawatan Tubuh', cost: 3200, sell: 4200, stock: 60 },
  { name: 'Dove Sabun Batang 90g', category: 'Perawatan Tubuh', cost: 5500, sell: 7000, stock: 55 },
  { name: 'Pantene Shampoo 170ml', category: 'Perawatan Tubuh', cost: 15000, sell: 19000, stock: 35 },
  { name: 'Clear Shampoo Men 170ml', category: 'Perawatan Tubuh', cost: 15000, sell: 19000, stock: 30 },
  { name: 'Sunsilk Shampoo 170ml', category: 'Perawatan Tubuh', cost: 14000, sell: 18000, stock: 3 },
  { name: 'Lifebuoy Body Wash 250ml', category: 'Perawatan Tubuh', cost: 16000, sell: 20000, stock: 28 },
  // Bayi
  { name: 'Pampers Popok S 34pcs', category: 'Bayi', cost: 55000, sell: 68000, stock: 20 },
  { name: 'Sweety Popok M 30pcs', category: 'Bayi', cost: 48000, sell: 60000, stock: 22 },
  { name: 'Zwitsal Baby Cologne 100ml', category: 'Bayi', cost: 12000, sell: 16000, stock: 25 },
  { name: 'Pampers Popok M 32pcs', category: 'Bayi', cost: 58000, sell: 72000, stock: 18 },
  { name: 'Sweety Popok L 26pcs', category: 'Bayi', cost: 50000, sell: 63000, stock: 15 },
  { name: 'Zwitsal Baby Oil 100ml', category: 'Bayi', cost: 11000, sell: 15000, stock: 20 },
  // Rokok
  { name: 'Gudang Garam Filter 12', category: 'Rokok', cost: 20000, sell: 24000, stock: 40 },
  { name: 'Djarum Super 12', category: 'Rokok', cost: 20500, sell: 24500, stock: 38 },
  { name: 'Sampoerna A Mild 16', category: 'Rokok', cost: 24000, sell: 28000, stock: 35 },
  { name: 'Marlboro Merah 20', category: 'Rokok', cost: 30000, sell: 35000, stock: 25 },
  { name: 'Djarum 76 Filter 12', category: 'Rokok', cost: 17000, sell: 21000, stock: 30 },
  { name: 'Gudang Garam Surya 16', category: 'Rokok', cost: 22000, sell: 26000, stock: 5 },
  // ATK
  { name: 'Pulpen Standard AE7', category: 'ATK', cost: 1500, sell: 2500, stock: 100 },
  { name: 'Pensil 2B Faber Castell', category: 'ATK', cost: 1800, sell: 3000, stock: 90 },
  { name: 'Buku Tulis Sinar Dunia 38 Lembar', category: 'ATK', cost: 2500, sell: 4000, stock: 80 },
  { name: 'Penghapus Karet Joyko', category: 'ATK', cost: 1000, sell: 2000, stock: 70 },
  { name: 'Spidol Snowman Permanent', category: 'ATK', cost: 3500, sell: 5000, stock: 50 },
  { name: 'Penggaris 30cm Butterfly', category: 'ATK', cost: 2000, sell: 3500, stock: 40 },
  { name: 'Correction Pen Kenko', category: 'ATK', cost: 4000, sell: 6000, stock: 35 },
]

// ---------- seeding steps ----------

async function seedCategories() {
  const payload = CATEGORY_SEEDS.map((c) => ({ name: c.name, description: c.description, icon: c.icon }))
  const { data, error } = await supabaseAdmin.from('categories').upsert(payload, { onConflict: 'name' }).select('id, name')

  if (error) {
    console.error('Failed to seed categories:', error.message)
    process.exit(1)
  }

  console.log(`Categories ready: ${data.length}`)
  return data
}

async function seedSuppliers() {
  const { count } = await supabaseAdmin.from('suppliers').select('id', { count: 'exact', head: true })
  if ((count ?? 0) >= SUPPLIER_SEEDS.length) {
    console.log(`Suppliers already seeded (${count}), skipping.`)
    const { data } = await supabaseAdmin.from('suppliers').select('id, name')
    return data ?? []
  }

  const payload = SUPPLIER_SEEDS.map((s) => ({
    name: s.name,
    email: s.email,
    phone: s.phone,
    address: s.address,
    city: s.city,
    is_active: s.is_active,
  }))

  const { data, error } = await supabaseAdmin.from('suppliers').insert(payload).select('id, name')
  if (error) {
    console.error('Failed to seed suppliers:', error.message)
    process.exit(1)
  }

  console.log(`Suppliers inserted: ${data.length}`)
  return data
}

async function seedCustomers() {
  const { count } = await supabaseAdmin.from('customers').select('id', { count: 'exact', head: true })
  if ((count ?? 0) >= CUSTOMER_SEEDS.length) {
    console.log(`Customers already seeded (${count}), skipping.`)
    const { data } = await supabaseAdmin.from('customers').select('id, name')
    return data ?? []
  }

  const { data, error } = await supabaseAdmin.from('customers').insert(CUSTOMER_SEEDS).select('id, name')
  if (error) {
    console.error('Failed to seed customers:', error.message)
    process.exit(1)
  }

  console.log(`Customers inserted: ${data.length}`)
  return data
}

async function seedProducts(categories, suppliers) {
  const categoryIdByName = new Map(categories.map((c) => [c.name, c.id]))

  const payload = PRODUCT_SEEDS.map((p, index) => ({
    name: p.name,
    barcode: `899${String(index + 1).padStart(10, '0')}`,
    cost_price: p.cost,
    sell_price: p.sell,
    stock: p.stock,
    category_id: categoryIdByName.get(p.category) ?? null,
    supplier_id: suppliers.length ? pickRandom(suppliers).id : null,
    description: null,
  }))

  const { data, error } = await supabaseAdmin.from('products').upsert(payload, { onConflict: 'barcode' }).select('id, name, sell_price')
  if (error) {
    console.error('Failed to seed products:', error.message)
    process.exit(1)
  }

  console.log(`Products ready: ${data.length}`)
  return data
}

async function getAdminUserId() {
  const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1 })
  if (error || !data?.users?.length) {
    console.warn('No admin user found (run bootstrap-admin first for a proper "Kasir" name in Riwayat). Sales will be created without created_by.')
    return null
  }
  return data.users[0].id
}

async function seedSales(products, customers, adminUserId) {
  const SALE_COUNT = 50
  const { count } = await supabaseAdmin.from('sales').select('id', { count: 'exact', head: true })
  if ((count ?? 0) >= SALE_COUNT) {
    console.log(`Sales already seeded (${count}), skipping.`)
    return
  }

  let created = 0
  for (let i = 0; i < SALE_COUNT; i++) {
    const itemCount = randomInt(1, 5)
    const chosenProducts = pickDistinct(products, itemCount)
    const items = chosenProducts.map((product) => ({
      product_id: product.id,
      quantity: randomInt(1, 3),
      price: product.sell_price,
      discount: 0,
    }))

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
    const discountAmount = Math.random() < 0.2 ? Math.round(subtotal * 0.05) : 0
    const totalAmount = Math.max(0, subtotal - discountAmount)
    const createdAt = randomRecentTimestamp(35)
    const statusRoll = Math.random()
    const status = statusRoll < 0.9 ? 'completed' : statusRoll < 0.96 ? 'pending' : 'cancelled'
    const useCustomer = Math.random() < 0.8

    const { data: sale, error: saleError } = await supabaseAdmin
      .from('sales')
      .insert({
        customer_id: useCustomer && customers.length ? pickRandom(customers).id : null,
        total_amount: totalAmount,
        total_items: totalItems,
        discount_amount: discountAmount,
        tax_amount: 0,
        note: null,
        payment_method: Math.random() < 0.55 ? 'cash' : 'qris',
        status,
        created_by: adminUserId,
        created_at: createdAt.toISOString(),
      })
      .select('id')
      .single()

    if (saleError || !sale) {
      console.warn('Skipping a sale due to insert error:', saleError?.message)
      continue
    }

    const itemsPayload = items.map((item) => ({ ...item, sale_id: sale.id }))
    const { error: itemsError } = await supabaseAdmin.from('sale_items').insert(itemsPayload)
    if (itemsError) {
      console.warn('Sale created but sale_items failed:', itemsError.message)
      continue
    }

    created += 1
  }

  console.log(`Sales inserted: ${created}`)
}

async function run() {
  const categories = await seedCategories()
  const suppliers = await seedSuppliers()
  const customers = await seedCustomers()
  const products = await seedProducts(categories, suppliers)
  const adminUserId = await getAdminUserId()
  await seedSales(products, customers, adminUserId)

  console.log('Demo data seeding complete.')
}

run().catch((error) => {
  console.error('Unexpected seeding error:', error)
  process.exit(1)
})
