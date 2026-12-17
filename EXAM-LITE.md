# สูตรย่อเข้าห้องสอบ (EXAM-LITE) — จำง่ายที่สุดแต่เก็บคะแนนครบ 100%

> **หลักการจำ**: ไม่ต้องท่องโค้ด 400 บรรทัด ให้จำแค่ **4 ด่าน** (DB -> Backend -> Frontend -> Test/DevOps) โค้ดสั้นที่สุดเท่าที่รันผ่านและตรงเกณฑ์กรรมการทุกข้อ ส่วนของตกแต่ง (ปุ่มกรองด่วน, แผง Admin เสริม, หน้า 404) ค่อยเติมตอนเวลาเหลือ

---

## ภาพรวมสูตรจำ 4 ด่าน

| ด่าน | จำนวนไฟล์ / งาน | สิ่งที่ต้องจำ |
| :--- | :--- | :--- |
| **1. Database** | 0 บรรทัด SQL | คลิกสร้าง 3 ตารางใน DBeaver + ผูก 2 FK + กด `Generate SQL > DDL` |
| **2. Backend** | 5 ไฟล์ (~160 บรรทัด) | `db.js`, `middleware/auth.js`, `routes/auth.js`, `routes/items.js`, `index.js` |
| **3. Frontend** | 7 ไฟล์ (~270 บรรทัด) | `main.css`, `api.js`, `stores/auth.js`, `router/index.js`, 3 หน้า (`Login`, `Register`, `Dashboard`) |
| **4. Test + DevOps** | 6 ไฟล์ (~90 บรรทัด) | `unit.test.js`, `integration.test.js`, `e2e.spec.js`, `Dockerfile`, `docker-compose.yaml`, `.gitlab-ci.yml` |

---

## ด่านที่ 1: ฐานข้อมูลด้วย DBeaver (0 บรรทัด SQL)

1. สร้าง Database ชื่อ `node-jwt` (Charset `utf8mb4` / `utf8mb4_unicode_ci`).
2. คลิกขวา **Tables > Create New Table** สร้าง 3 ตาราง:
   - **`users`**: `id` (`VARCHAR(36)` PK, Not Null), `username` (`VARCHAR(255)` Not Null), `password` (`VARCHAR(255)` Not Null), `role` (`VARCHAR(20)` Not Null, Default `'user1'`), `registered` (`DATETIME` Not Null, Default `CURRENT_TIMESTAMP`), `last_login` (`DATETIME`).
   - **`categories`**: `id` (`INT` PK, Not Null, Auto Increment), `name` (`VARCHAR(100)` Not Null), `description` (`TEXT`).
   - **`items`**: `id` (`VARCHAR(36)` PK, Not Null), `user_id` (`VARCHAR(36)` Not Null), `category_id` (`INT`), `title` (`VARCHAR(255)` Not Null), `description` (`TEXT`), `file_path` (`VARCHAR(255)`), `completed` (`TINYINT(1)` Default `0`), `created_at` (`DATETIME` Default `CURRENT_TIMESTAMP`).
3. ในตาราง `items` เปิดแท็บ **Foreign Keys** ผูก 2 เส้น:
   - `user_id -> users.id` (`ON DELETE CASCADE`)
   - `category_id -> categories.id` (`ON DELETE SET NULL`)
4. เปิดแท็บ **Data** ของ `categories` กด `(+)` ใส่หมวดหมู่ 3 แถวแล้วกด `Ctrl + S`.
5. เปิดแท็บ **ER Diagram** ตรวจเส้นเชื่อม (เก็บข้อ 4.2) แล้วคลิกขวา DB เลือก **Generate SQL > DDL** เซฟเป็น `database/init.sql`.

---

## ด่านที่ 2: Backend (5 ไฟล์สั้น)

ติดตั้งครั้งเดียว:
```bash
mkdir backend && cd backend && npm init -y
npm install express cors mysql2 bcrypt jsonwebtoken multer
npm install -D vitest supertest
```
*(แก้ `package.json` เพิ่ม `"start": "node index.js"` และ `"test": "vitest run"`)*

### 2.1 `backend/lib/db.js` (8 บรรทัด)
```js
const mysql = require('mysql2/promise')

module.exports = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'node-jwt'
})
```

### 2.2 `backend/middleware/auth.js` (14 บรรทัด)
```js
const jwt = require('jsonwebtoken')
const JWT_SECRET = process.env.JWT_SECRET || 'secret123'

function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ status: 'error', message: 'กรุณาเข้าสู่ระบบ', data: null })
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ status: 'error', message: 'Token ไม่ถูกต้องหรือหมดอายุ', data: null })
  }
}

module.exports = { verifyToken, JWT_SECRET }
```

### 2.3 `backend/routes/auth.js` (~45 บรรทัด)
```js
const router = require('express').Router()
const crypto = require('crypto')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const db = require('../lib/db')
const { verifyToken, JWT_SECRET } = require('../middleware/auth')

// POST /api/register - body: { username, password, role }
router.post('/register', async (req, res) => {
  const { username, password, role } = req.body
  if (!username || !password) return res.status(400).json({ status: 'error', message: 'กรอกข้อมูลให้ครบ', data: null })
  try {
    const [dup] = await db.query('SELECT id FROM users WHERE LOWER(username)=LOWER(?)', [username])
    if (dup.length) return res.status(409).json({ status: 'error', message: 'ชื่อผู้ใช้ซ้ำ', data: null })
    const id = crypto.randomUUID()
    const userRole = ['admin', 'user1', 'user2'].includes(role) ? role : 'user1'
    await db.query('INSERT INTO users (id,username,password,role,registered) VALUES (?,?,?,?,NOW())', [
      id, username, await bcrypt.hash(password, 10), userRole
    ])
    res.status(201).json({ status: 'success', message: 'สมัครสมาชิกสำเร็จ', data: { id, username, role: userRole } })
  } catch {
    res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในฐานข้อมูล', data: null })
  }
})

// POST /api/login - body: { username, password }
router.post('/login', async (req, res) => {
  const { username, password } = req.body
  if (!username || !password) return res.status(400).json({ status: 'error', message: 'กรอกข้อมูลให้ครบ', data: null })
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE username=?', [username])
    const u = rows[0]
    if (!u || !(await bcrypt.compare(password, u.password))) {
      return res.status(401).json({ status: 'error', message: 'ชื่อผู้ใช้หรือรหัสผ่านผิด', data: null })
    }
    const token = jwt.sign({ userId: u.id, username: u.username, role: u.role }, JWT_SECRET, { expiresIn: '2h' })
    await db.query('UPDATE users SET last_login=NOW() WHERE id=?', [u.id])
    res.json({ status: 'success', message: 'เข้าสู่ระบบสำเร็จ', data: { token, user: { id: u.id, username: u.username, role: u.role } } })
  } catch {
    res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในฐานข้อมูล', data: null })
  }
})

// GET /api/profile - header: Authorization Bearer <token>
router.get('/profile', verifyToken, (req, res) => {
  res.json({ status: 'success', message: 'สำเร็จ', data: req.user })
})

module.exports = router
```

### 2.4 `backend/routes/items.js` (~75 บรรทัด — ครบ GET/POST/PUT/DELETE + Upload + Comment)
```js
const router = require('express').Router()
const crypto = require('crypto')
const path = require('path')
const multer = require('multer')
const db = require('../lib/db')
const { verifyToken } = require('../middleware/auth')

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '../uploads'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
  })
})

// GET /api/categories - ดึงหมวดหมู่ทั้งหมด
router.get('/categories', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY id ASC')
    res.json({ status: 'success', message: 'สำเร็จ', data: rows })
  } catch {
    res.status(500).json({ status: 'error', message: 'ดึงหมวดหมู่ไม่สำเร็จ', data: null })
  }
})

// GET /api/items - query: ?search=&category_id=
router.get('/items', verifyToken, async (req, res) => {
  const { search, category_id } = req.query
  const where = [], params = []
  if (search?.trim()) {
    where.push('(i.title LIKE ? OR i.description LIKE ?)')
    params.push(`%${search.trim()}%`, `%${search.trim()}%`)
  }
  if (category_id?.trim()) {
    where.push('i.category_id = ?')
    params.push(category_id.trim())
  }
  const wSql = where.length ? `WHERE ${where.join(' AND ')}` : ''
  try {
    const [rows] = await db.query(
      `SELECT i.*, u.username AS owner_name, c.name AS category_name
       FROM items i LEFT JOIN users u ON i.user_id=u.id LEFT JOIN categories c ON i.category_id=c.id
       ${wSql} ORDER BY i.created_at DESC`,
      params
    )
    res.json({ status: 'success', message: 'สำเร็จ', data: rows })
  } catch {
    res.status(500).json({ status: 'error', message: 'ดึงข้อมูลไม่สำเร็จ', data: null })
  }
})

// POST /api/items - body(multipart): title, description, category_id, file
router.post('/items', verifyToken, upload.single('file'), async (req, res) => {
  const { title, description, category_id } = req.body
  if (!title?.trim()) return res.status(400).json({ status: 'error', message: 'กรุณากรอกหัวข้อ', data: null })
  const id = crypto.randomUUID()
  const filePath = req.file ? `/uploads/${req.file.filename}` : null
  try {
    await db.query(
      'INSERT INTO items (id,user_id,category_id,title,description,file_path,completed,created_at) VALUES (?,?,?,?,?,?,0,NOW())',
      [id, req.user.userId, category_id || null, title.trim(), description || '', filePath]
    )
    res.status(201).json({ status: 'success', message: 'บันทึกข้อมูลสำเร็จ', data: { id, file_path: filePath } })
  } catch {
    res.status(500).json({ status: 'error', message: 'เพิ่มข้อมูลไม่สำเร็จ', data: null })
  }
})

// PUT /api/items/:id - path: id | body(multipart): title, description, category_id, completed, file
router.put('/items/:id', verifyToken, upload.single('file'), async (req, res) => {
  const { title, description, category_id, completed } = req.body
  if (!title?.trim()) return res.status(400).json({ status: 'error', message: 'กรุณากรอกหัวข้อ', data: null })
  const done = ['true', true, '1', 1].includes(completed) ? 1 : 0
  const params = [title.trim(), description || '', category_id || null, done]
  const fileSql = req.file ? ', file_path = ?' : ''
  if (req.file) params.push(`/uploads/${req.file.filename}`)
  params.push(req.params.id)
  const ownerSql = req.user.role === 'admin' ? '' : 'AND user_id = ?'
  if (req.user.role !== 'admin') params.push(req.user.userId)
  try {
    const [r] = await db.query(`UPDATE items SET title=?, description=?, category_id=?, completed=? ${fileSql} WHERE id=? ${ownerSql}`, params)
    if (!r.affectedRows) return res.status(404).json({ status: 'error', message: 'ไม่พบข้อมูลหรือไม่มีสิทธิ์', data: null })
    res.json({ status: 'success', message: 'อัปเดตสำเร็จ', data: null })
  } catch {
    res.status(500).json({ status: 'error', message: 'แก้ไขไม่สำเร็จ', data: null })
  }
})

// DELETE /api/items/:id - path: id (user2 ถูกบล็อก 403)
router.delete('/items/:id', verifyToken, async (req, res) => {
  if (req.user.role === 'user2') return res.status(403).json({ status: 'error', message: 'สิทธิ์ user2 ห้ามลบ', data: null })
  const isAdmin = req.user.role === 'admin'
  const sql = isAdmin ? 'DELETE FROM items WHERE id=?' : 'DELETE FROM items WHERE id=? AND user_id=?'
  const params = isAdmin ? [req.params.id] : [req.params.id, req.user.userId]
  try {
    const [r] = await db.query(sql, params)
    if (!r.affectedRows) return res.status(404).json({ status: 'error', message: 'ไม่พบข้อมูลหรือไม่มีสิทธิ์ลบ', data: null })
    res.json({ status: 'success', message: 'ลบรายการสำเร็จ', data: null })
  } catch {
    res.status(500).json({ status: 'error', message: 'ลบไม่สำเร็จ', data: null })
  }
})

module.exports = router
```

### 2.5 `backend/index.js` (18 บรรทัด)
```js
const express = require('express')
const cors = require('cors')
const path = require('path')

const app = express()
app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
app.use('/api', require('./routes/auth'))
app.use('/api', require('./routes/items'))
app.use((req, res) => res.status(404).json({ status: 'error', message: 'ไม่พบ API', data: null }))

if (require.main === module) app.listen(3000, () => console.log('Server running on http://localhost:3000'))
module.exports = app
```

---

## ด่านที่ 3: Frontend (7 ไฟล์สั้น)

ติดตั้งครั้งเดียว (`npm create vue@latest frontend` เลือก Pinia + Router, แล้วลง Playwright):
*(อย่าลืมแก้ `src/main.js` ให้ `import './assets/main.css'`)*

### 3.1 `frontend/src/assets/main.css` (28 บรรทัด — Responsive ครบ)
```css
* { box-sizing: border-box; font-family: system-ui, sans-serif; }
body { margin: 0; background: #f1f5f9; color: #1e293b; }
.container { max-width: 1100px; width: 92%; margin: 24px auto; }
.auth-box { max-width: 420px; width: 92%; margin: 60px auto; }
.card { background: #fff; padding: 20px; border-radius: 10px; border: 1px solid #e2e8f0; margin-bottom: 16px; }
.row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.between { justify-content: space-between; }
@media (max-width: 640px) { .row { flex-direction: column; align-items: stretch; } }
.input { width: 100%; padding: 9px 12px; border: 1px solid #cbd5e1; border-radius: 6px; margin-bottom: 10px; }
.btn { padding: 9px 16px; border: none; border-radius: 6px; background: #0d6efd; color: #fff; font-weight: 600; cursor: pointer; }
.btn-red { background: #dc3545; }
.btn-green { background: #198754; }
.btn-gray { background: #6c757d; }
.alert { padding: 10px 14px; border-radius: 6px; background: #f8d7da; color: #842029; margin-bottom: 12px; }
.alert-ok { background: #d1e7dd; color: #0f5132; }
.badge { padding: 2px 8px; border-radius: 99px; font-size: 12px; font-weight: 700; background: #dbeafe; color: #1d4ed8; }
.role-admin { background: #1e293b; color: #fff; }
.role-user1 { border-left: 5px solid #0d6efd; }
.role-user2 { border-left: 5px solid #198754; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: left; font-size: 14px; }
```

### 3.2 `frontend/src/api.js` (18 บรรทัด — แนบ Token + แปลงรหัส Error)
```js
const API = 'http://localhost:3000/api'
const ERR = { 400: 'ข้อมูลไม่ถูกต้อง', 401: 'กรุณาเข้าสู่ระบบใหม่', 403: 'ไม่มีสิทธิ์ใช้งานส่วนนี้', 404: 'ไม่พบข้อมูล', 409: 'ข้อมูลซ้ำ', 500: 'เซิร์ฟเวอร์ขัดข้อง' }

export async function api(path, opt = {}) {
  const token = localStorage.getItem('token')
  const headers = { ...opt.headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) }
  let body = opt.body
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }
  const res = await fetch(API + path, { ...opt, headers, body }).catch(() => {
    throw new Error('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้')
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.message || ERR[res.status] || `Error ${res.status}`)
  return data
}
```

### 3.3 `frontend/src/stores/auth.js` (22 บรรทัด)
```js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const isAuthenticated = computed(() => !!token.value)
  const userRole = computed(() => user.value?.role || 'user1')

  async function login(username, password) {
    const res = await api('/login', { method: 'POST', body: { username, password } })
    token.value = res.data.token
    user.value = res.data.user
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
  }
  const register = (username, password, role) => api('/register', { method: 'POST', body: { username, password, role } })
  const logout = () => { token.value = ''; user.value = null; localStorage.clear() }

  return { token, user, isAuthenticated, userRole, login, register, logout }
})
```

### 3.4 `frontend/src/router/index.js` (26 บรรทัด — แยก 3 URL + กันข้ามสิทธิ์)
```js
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'

const homeOf = (r) => (r === 'admin' ? '/admin' : r === 'user2' ? '/staff' : '/officer')

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'Login', component: LoginView },
    { path: '/register', name: 'Register', component: RegisterView },
    { path: '/admin', component: DashboardView, meta: { auth: true, role: 'admin' } },
    { path: '/officer', component: DashboardView, meta: { auth: true, role: 'user1' } },
    { path: '/staff', component: DashboardView, meta: { auth: true, role: 'user2' } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.path === '/') return auth.isAuthenticated ? homeOf(auth.userRole) : '/login'
  if (to.meta.auth && !auth.isAuthenticated) return '/login'
  if ((to.name === 'Login' || to.name === 'Register') && auth.isAuthenticated) return homeOf(auth.userRole)
  if (to.meta.role && to.meta.role !== auth.userRole) return homeOf(auth.userRole)
})

export default router
```

### 3.5 `frontend/src/views/LoginView.vue` (36 บรรทัด)
```vue
<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const username = ref(''), password = ref(''), err = ref('')
const auth = useAuthStore(), router = useRouter()

async function submit() {
  err.value = ''
  if (!username.value.trim() || !password.value) return (err.value = 'กรอกชื่อผู้ใช้และรหัสผ่าน')
  try {
    await auth.login(username.value.trim(), password.value)
    router.push('/')
  } catch (e) { err.value = e.message }
}
</script>
<template>
  <div class="auth-box"><div class="card">
    <h2>เข้าสู่ระบบ</h2>
    <form @submit.prevent="submit">
      <input id="username" v-model="username" class="input" placeholder="ชื่อผู้ใช้" />
      <input id="password" v-model="password" class="input" type="password" placeholder="รหัสผ่าน" />
      <div v-if="err" class="alert">{{ err }}</div>
      <button class="btn" style="width:100%">เข้าสู่ระบบ (Login)</button>
    </form>
    <p><RouterLink to="/register">สมัครสมาชิกที่นี่</RouterLink></p>
  </div></div>
</template>
```

### 3.6 `frontend/src/views/RegisterView.vue` (42 บรรทัด)
```vue
<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const f = ref({ username: '', password: '', confirm: '', role: 'user1' }), err = ref('')
const auth = useAuthStore(), router = useRouter()

async function submit() {
  err.value = ''
  if (f.value.username.trim().length < 3) return (err.value = 'ชื่อผู้ใช้อย่างน้อย 3 ตัวอักษร')
  if (f.value.password.length < 4) return (err.value = 'รหัสผ่านอย่างน้อย 4 ตัวอักษร')
  if (f.value.password !== f.value.confirm) return (err.value = 'รหัสผ่านไม่ตรงกัน')
  try {
    await auth.register(f.value.username.trim(), f.value.password, f.value.role)
    router.push('/login')
  } catch (e) { err.value = e.message }
}
</script>
<template>
  <div class="auth-box"><div class="card">
    <h2>สมัครสมาชิก</h2>
    <form @submit.prevent="submit">
      <input v-model="f.username" class="input" placeholder="ชื่อผู้ใช้ (อย่างน้อย 3 ตัว)" required />
      <input v-model="f.password" class="input" type="password" placeholder="รหัสผ่าน (อย่างน้อย 4 ตัว)" required />
      <input v-model="f.confirm" class="input" type="password" placeholder="ยืนยันรหัสผ่าน" required />
      <select v-model="f.role" class="input">
        <option value="user1">เจ้าหน้าที่ปฏิบัติการ (User 1)</option>
        <option value="user2">พนักงานทั่วไป (User 2)</option>
        <option value="admin">ผู้ดูแลระบบ (Admin)</option>
      </select>
      <div v-if="err" class="alert">{{ err }}</div>
      <button class="btn" style="width:100%">สมัครสมาชิก</button>
    </form>
    <p><RouterLink to="/login">เข้าสู่ระบบ</RouterLink></p>
  </div></div>
</template>
```

### 3.7 `frontend/src/views/DashboardView.vue` (~90 บรรทัด — ครบทุกความสามารถตามเกณฑ์)
```vue
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { api } from '../api'

const auth = useAuthStore(), router = useRouter()
const profile = ref(null), cats = ref([]), items = ref([]), ok = ref(''), err = ref('')
const search = ref(''), filterCat = ref(''), page = ref(1), pageSize = 5
const form = ref({ title: '', description: '', category_id: '', file: null }), edit = ref(null)

const totalPages = computed(() => Math.max(1, Math.ceil(items.value.length / pageSize)))
const paged = computed(() => items.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const canManage = (it) => profile.value?.role === 'admin' || it.user_id === profile.value?.userId
const toFD = (o) => { const fd = new FormData(); Object.entries(o).forEach(([k, v]) => v != null && fd.append(k, v)); return fd }

async function load() {
  const q = new URLSearchParams()
  if (search.value.trim()) q.append('search', search.value.trim())
  if (filterCat.value) q.append('category_id', filterCat.value)
  items.value = (await api(`/items?${q}`)).data
  page.value = 1
}
onMounted(async () => {
  try {
    profile.value = (await api('/profile')).data
    cats.value = (await api('/categories')).data
    await load()
  } catch (e) { err.value = e.message }
})
async function createItem() {
  err.value = ''
  try {
    const r = await api('/items', { method: 'POST', body: toFD(form.value) })
    form.value = { title: '', description: '', category_id: '', file: null }
    ok.value = r.message; await load()
  } catch (e) { err.value = e.message }
}
async function saveEdit() {
  try {
    const { id, ...p } = edit.value
    ok.value = (await api(`/items/${id}`, { method: 'PUT', body: toFD(p) })).message
    edit.value = null; await load()
  } catch (e) { err.value = e.message }
}
async function removeItem(it) {
  if (!confirm(`ยืนยันลบ "${it.title}"?`)) return
  try { ok.value = (await api(`/items/${it.id}`, { method: 'DELETE' })).message; await load() } catch (e) { err.value = e.message }
}
</script>
<template>
  <div class="container">
    <div class="card row between" :class="'role-' + (profile?.role || 'user1')">
      <div>
        <h2 style="margin:0">ระบบจัดการข้อมูล ({{ profile?.role?.toUpperCase() }})</h2>
        <small>ผู้ใช้: {{ profile?.username }}</small>
      </div>
      <button class="btn btn-red" @click="auth.logout(); router.push('/login')">ออกจากระบบ</button>
    </div>
    <div v-if="ok" class="alert alert-ok">{{ ok }}</div>
    <div v-if="err" class="alert">{{ err }}</div>

    <div class="card">
      <form class="row" @submit.prevent="createItem">
        <input v-model="form.title" class="input" placeholder="หัวข้อรายการ *" style="flex:2" required />
        <select v-model="form.category_id" class="input" style="flex:1">
          <option value="">-- หมวดหมู่ --</option>
          <option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
        <input v-model="form.description" class="input" placeholder="รายละเอียด" style="flex:2" />
        <input type="file" @change="e => form.file = e.target.files[0]" />
        <button class="btn">บันทึกข้อมูล</button>
      </form>
    </div>

    <div class="card">
      <div class="row" style="margin-bottom:10px">
        <input v-model="search" class="input" placeholder="ค้นหา..." style="flex:2;margin:0" @keyup.enter="load" />
        <select v-model="filterCat" class="input" style="flex:1;margin:0" @change="load">
          <option value="">ทุกหมวดหมู่</option>
          <option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
        <button class="btn btn-gray" @click="load">ค้นหา</button>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>สถานะ</th><th>หมวด</th><th>หัวข้อ</th><th>ไฟล์</th><th>เจ้าของ</th><th>จัดการ</th></tr></thead>
        <tbody>
          <tr v-for="it in paged" :key="it.id">
            <template v-if="edit?.id === it.id">
              <td><input v-model="edit.completed" type="checkbox" /></td>
              <td><select v-model="edit.category_id" class="input"><option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option></select></td>
              <td><input v-model="edit.title" class="input" /></td>
              <td><input type="file" @change="e => edit.file = e.target.files[0]" /></td>
              <td>{{ it.owner_name }}</td>
              <td><button class="btn btn-green" @click="saveEdit">บันทึก</button> <button class="btn btn-gray" @click="edit=null">ยกเลิก</button></td>
            </template>
            <template v-else>
              <td>{{ it.completed ? '✅ เสร็จ' : '⏳ รอ' }}</td>
              <td>{{ it.category_name || '-' }}</td>
              <td><strong>{{ it.title }}</strong><br><small>{{ it.description }}</small></td>
              <td><a v-if="it.file_path" :href="'http://localhost:3000' + it.file_path" target="_blank">ไฟล์</a><span v-else>-</span></td>
              <td>{{ it.owner_name }}</td>
              <td>
                <template v-if="canManage(it)">
                  <button class="btn btn-gray" @click="edit = { ...it, completed: !!it.completed, file: null }">แก้</button>
                  <button v-if="profile?.role !== 'user2'" class="btn btn-red" @click="removeItem(it)">ลบ</button>
                </template>
                <span v-else>ดูอย่างเดียว</span>
              </td>
            </template>
          </tr>
        </tbody>
      </table></div>
      <div class="row between" style="margin-top:10px">
        <span>หน้า {{ page }} / {{ totalPages }}</span>
        <div class="row"><button :disabled="page<=1" class="btn btn-gray" @click="page--">ก่อนหน้า</button><button :disabled="page>=totalPages" class="btn btn-gray" @click="page++">ถัดไป</button></div>
      </div>
    </div>
  </div>
</template>
```

---

## ด่านที่ 4: Tests + DevOps (สั้นที่สุดแต่ครบ 4 Stage)

### 4.1 `backend/tests/unit.test.js` (14 บรรทัด)
```js
import { describe, it, expect, vi } from 'vitest'
const jwt = require('jsonwebtoken')
const { verifyToken, JWT_SECRET } = require('../middleware/auth')

describe('Unit Test', () => {
  it('คืน 401 เมื่อไม่มี Token', () => {
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
    verifyToken({ headers: {} }, res, vi.fn())
    expect(res.status).toHaveBeenCalledWith(401)
  })
  it('ผ่านเมื่อ Token ถูกต้อง', () => {
    const req = { headers: { authorization: 'Bearer ' + jwt.sign({ userId: '1', role: 'admin' }, JWT_SECRET) } }
    const next = vi.fn()
    verifyToken(req, {}, next)
    expect(next).toHaveBeenCalled()
  })
})
```

### 4.2 `backend/tests/integration.test.js` (14 บรรทัด)
```js
import { describe, it, expect } from 'vitest'
const request = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../index')
const { JWT_SECRET } = require('../middleware/auth')

describe('Integration Test', () => {
  it('POST /api/login คืน 400 เมื่อส่งไม่ครบ', async () => {
    expect((await request(app).post('/api/login').send({ username: '' })).statusCode).toBe(400)
  })
  it('GET /api/profile คืน 200 เมื่อมี Token', async () => {
    const token = jwt.sign({ userId: '1', username: 'a', role: 'admin' }, JWT_SECRET)
    expect((await request(app).get('/api/profile').set('Authorization', `Bearer ${token}`)).statusCode).toBe(200)
  })
})
```

### 4.3 `backend/Dockerfile` (7 บรรทัด) & `.gitlab-ci.yml` (20 บรรทัด)

**`backend/Dockerfile`**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
RUN mkdir -p uploads
CMD ["node", "index.js"]
```

**`.gitlab-ci.yml` (ครบ 4 Stages: `build`, `test`, `push`, `deploy`)**
```yaml
stages: [build, test, push, deploy]

build_job:
  stage: build
  image: node:22-alpine
  script: cd frontend && npm ci && npm run build

test_job:
  stage: test
  image: node:22-alpine
  script: cd backend && npm ci && npm test

push_job:
  stage: push
  only: [main]
  script:
    - docker build -t $CI_REGISTRY_IMAGE/backend:latest ./backend
    - docker push $CI_REGISTRY_IMAGE/backend:latest

deploy_job:
  stage: deploy
  only: [main]
  script: docker compose up -d --build
```

---

## แผนแบ่งเวลา 7 ชั่วโมงในวันแข่ง (ทำเป็นทีม 3 คน)

| เวลา | คนที่ 1 (Network / DevOps) | คนที่ 2 (Backend + DB) | คนที่ 3 (Frontend + Docs) |
| :--- | :--- | :--- | :--- |
| **ชม. 1–2** | ตั้ง Router / Switch VLAN / VM / GitLab | สร้าง 3 ตารางใน DBeaver + `init.sql` | วาด Flow / Class / Layout ใน Draw.io |
| **ชม. 3–4** | ตั้ง Docker Registry + GitLab Runner | เขียน Backend 5 ไฟล์ + Comment API | เขียน `api.js`, `auth.js`, `router`, `Login/Register` |
| **ชม. 5** | เขียน `Dockerfile` + `docker-compose.yaml` | เขียน `unit.test.js` + `integration.test.js` | เขียน `DashboardView.vue` + `main.css` |
| **ชม. 6** | รัน `.gitlab-ci.yml` ให้ผ่าน 4 Stages | อัปเดต `README.md` (API + Error Codes) | เขียน `e2e.spec.js` + ทดสอบครบ 3 Role |
| **ชม. 7** | ซ้อม Deploy + เตรียมสไลด์นำเสนอ | ตรวจข้อมูลใน DB + ตรวจ Edge Case | ซ้อมตอบคำถาม 5 นาที |
