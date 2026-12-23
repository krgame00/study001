# คู่มือซ้อมทำระบบฉบับย่อและเข้าใจง่าย (`EXAM-LITE.md`)

> คู่มือนี้คัดเฉพาะโค้ดที่ **สั้นที่สุด อ่านง่าย ไม่บีบโค้ดเป็นบรรทัดเดียว** และบอก **ทุกคำสั่งทุกคลิก** ตั้งแต่โฟลเดอร์เปล่าจนรันใช้งานได้จริง อ่านคู่กับ [`STUDY-EXPLAIN.md`](STUDY-EXPLAIN.md) หากอยากรู้ความหมายของแต่ละคำศัพท์ครับ

---

## เตรียมตัวก่อนเริ่ม (สร้างโฟลเดอร์โปรเจกต์)

1. เปิด **PowerShell** (หรือ Terminal ใน VS Code) แล้วพิมพ์คำสั่งสร้างโฟลเดอร์หลักของโปรเจกต์:
```powershell
mkdir my-project
cd my-project
mkdir database
code .
```
*(คำสั่ง `code .` จะเปิดโปรแกรม VS Code ขึ้นมาที่โฟลเดอร์ `my-project` อัตโนมัติ)*

---

## ด่านที่ 1 สร้างฐานข้อมูลด้วย DBeaver (ไม่ต้องเขียนโค้ด SQL เอง)

### 1.1 เชื่อมต่อ DBeaver กับ MariaDB (หรือ MySQL)
1. เปิดโปรแกรม **DBeaver** > คลิกเมนู **Database** > **New Database Connection**.
2. เลือก **MariaDB** (หรือ MySQL หากเครื่องใช้ MySQL) > กด **Next**.
3. กรอกข้อมูล:
   - **Server Host**: `localhost`
   - **Port**: `3306`
   - **Username**: `root`
   - **Password**: `1234` (และติ๊ก `Save password`)
4. *(ถ้าใช้ MySQL 8 แล้วกด Test Connection ไม่ผ่าน)* ให้คลิกแท็บ **Driver properties** > หา `allowPublicKeyRetrieval` เปลี่ยนเป็น `TRUE` และ `useSSL` เปลี่ยนเป็น `FALSE`.
5. กด **Test Connection ...** ให้ขึ้นสีเขียวว่า `Connected` แล้วกด **Finish**.

### 1.2 สร้างฐานข้อมูล `node-jwt`
1. ในแถบซ้ายมือ (Connections) คลิกขวาที่ **Databases** > เลือก **Create New Database**.
2. ช่อง **Database Name**: พิมพ์ `node-jwt`
3. ช่อง **Charset**: เลือก `utf8mb4`
4. ช่อง **Collation**: เลือก `utf8mb4_unicode_ci`
5. กดปุ่ม **OK**.

### 1.3 สร้างตารางที่ 1 `categories` (หมวดหมู่งาน)
1. ดับเบิลคลิกเปิดฐานข้อมูล `node-jwt` > คลิกขวาที่โฟลเดอร์ **Tables** > เลือก **Create New Table**.
2. ช่อง **Table Name** ด้านบนพิมพ์: `categories`.
3. คลิกขวาในตารางว่างของแท็บ **Columns** > เลือก **Create New Column** เพิ่มทีละคอลัมน์ (กด OK หลังจบแต่ละตัว):
   - **ตัวที่ 1**: Name `id`, Type `INT`, ติ๊ก **Not Null**, ติ๊ก **Auto Increment**
   - **ตัวที่ 2**: Name `name`, Type `VARCHAR`, Length `100`, ติ๊ก **Not Null**
   - **ตัวที่ 3**: Name `description`, Type `TEXT`, ไม่ต้องติ๊ก Not Null
4. คลิกขวาที่แถว `id` > เลือก **Create New Constraint** > เลือก **Primary Key** > กด **OK**.
5. กด **Save (`Ctrl + S`)** ด้านล่างขวา > กดปุ่ม **Persist**.

### 1.4 สร้างตารางที่ 2 `users` (ผู้ใช้งาน)
1. คลิกขวาที่ **Tables** > **Create New Table** > ตั้งชื่อ: `users`.
2. คลิกขวาเพิ่มคอลัมน์ทีละตัว:
   - **`id`**: Type `VARCHAR`, Length `36`, ติ๊ก **Not Null**
   - **`username`**: Type `VARCHAR`, Length `255`, ติ๊ก **Not Null**
   - **`password`**: Type `VARCHAR`, Length `255`, ติ๊ก **Not Null**
   - **`role`**: Type `VARCHAR`, Length `20`, ติ๊ก **Not Null**, Default Value ใส่ `'user1'`
   - **`registered`**: Type `DATETIME`, ติ๊ก **Not Null**, Default Value ใส่ `CURRENT_TIMESTAMP`
   - **`last_login`**: Type `DATETIME`, ไม่ต้องติ๊ก Not Null (ปล่อย NULL)
3. คลิกขวาที่แถว `id` > **Create New Constraint** > **Primary Key** > **OK**.
4. กด **Save (`Ctrl + S`)** > กด **Persist**.

### 1.5 สร้างตารางที่ 3 `items` (รายการงาน) และผูก Foreign Key
1. คลิกขวาที่ **Tables** > **Create New Table** > ตั้งชื่อ: `items`.
2. คลิกขวาเพิ่มคอลัมน์ทีละตัว:
   - **`id`**: Type `VARCHAR`, Length `36`, ติ๊ก **Not Null**
   - **`user_id`**: Type `VARCHAR`, Length `36`, ติ๊ก **Not Null**
   - **`category_id`**: Type `INT`, **ไม่ต้องติ๊ก Not Null** (สำคัญมาก เพราะเผื่อผู้ใช้ไม่เลือกหมวดหมู่)
   - **`title`**: Type `VARCHAR`, Length `255`, ติ๊ก **Not Null**
   - **`description`**: Type `TEXT`, ไม่ต้องติ๊ก Not Null
   - **`file_path`**: Type `VARCHAR`, Length `255`, ไม่ต้องติ๊ก Not Null
   - **`completed`**: Type `TINYINT`, Default Value ใส่ `0`
   - **`created_at`**: Type `DATETIME`, Default Value ใส่ `CURRENT_TIMESTAMP`
3. คลิกขวาที่แถว `id` > **Create New Constraint** > **Primary Key** > **OK**.
4. กดที่แท็บ **Foreign Keys** ด้านซ้าย > คลิกขวาเลือก **Create New Foreign Key** เพิ่ม 2 เส้น **(ต้องพิมพ์ชื่อในช่อง Name เสมอ ห้ามเว้นว่าง)**:
   - **เส้นที่ 1**: ช่อง Name พิมพ์ `fk_items_user`, Reference Table เลือก `users`, จับคู่ `user_id` กับ `id`, ช่อง **On Delete** เลือก `CASCADE`, กด **OK**.
   - **เส้นที่ 2**: ช่อง Name พิมพ์ `fk_items_category`, Reference Table เลือก `categories`, จับคู่ `category_id` กับ `id`, ช่อง **On Delete** เลือก `SET NULL`, กด **OK**.
5. กด **Save (`Ctrl + S`)** > กด **Persist**.

### 1.6 เติมข้อมูลหมวดหมู่, ตรวจ ER Diagram, และเซฟ `database/init.sql`
1. ดับเบิลคลิกตาราง `categories` > แท็บ **Data** > กดปุ่ม `(+)` ด้านล่าง เพิ่ม 3 แถวในช่อง `name`: `งานด่วน`, `งานธรรมดา`, `งานพิเศษ` > กด `Ctrl + S`.
2. คลิกขวาที่ `node-jwt` > **Refresh (`F5`)** > ดับเบิลคลิก `node-jwt` > แท็บ **ER Diagram** เพื่อตรวจว่ามีเส้นเชื่อมครบ 3 ตาราง.
3. กด `Ctrl` ค้างไว้แล้วคลิกเลือกทั้ง 3 ตาราง (`categories`, `items`, `users`) > คลิกขวาเลือก **Generate SQL > DDL** > กด **Copy**.
4. นำมาสร้างเป็นไฟล์ `database/init.sql` ใน VS Code โดยเติมหัวและท้ายไฟล์ดังนี้ *(ต้องวางโค้ด `CREATE TABLE` ทั้ง 3 ตารางที่ Copy มาด้วย ไม่อย่างนั้น Docker จะไม่สร้างตารางให้)*:
```sql
CREATE DATABASE IF NOT EXISTS `node-jwt` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `node-jwt`;

-- วางโค้ด CREATE TABLE ทั้ง 3 ตารางที่ Copy จาก DBeaver ตรงนี้

INSERT INTO categories (name) VALUES ('งานด่วน'), ('งานธรรมดา'), ('งานพิเศษ');
```
*(เช็กให้ชื่อฐานข้อมูล `node-jwt` ตรงกันทั้ง 3 ไฟล์ ได้แก่ `database/init.sql`, `backend/lib/db.js`, และ `docker-compose.yaml`)*

---

## ด่านที่ 2 สร้างระบบ Backend (Node.js + Express)

### 2.1 สร้างโฟลเดอร์และติดตั้งแพ็กเกจ
เปิด Terminal ใน VS Code แล้วพิมพ์ทีละคำสั่ง:
```powershell
mkdir backend
cd backend
mkdir lib, middleware, routes, uploads, tests
npm init -y
npm install express cors mysql2 bcrypt jsonwebtoken multer
npm install -D vitest supertest
```

เปิดไฟล์ `backend/package.json` แล้วแก้ส่วน `"scripts"` ให้มี 3 คำสั่งนี้:
```json
  "scripts": {
    "start": "node index.js",
    "dev": "node index.js",
    "test": "vitest run"
  },
```

### 2.2 สร้างไฟล์ `backend/lib/db.js`
**หน้าที่**: สร้างตัวเชื่อมต่อไปยังฐานข้อมูล MariaDB/MySQL
```js
const mysql = require('mysql2/promise')

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'node-jwt'
})

module.exports = db
```

### 2.3 สร้างไฟล์ `backend/middleware/auth.js`
**หน้าที่**: ด่านตรวจบัตรผ่าน JWT Token ก่อนอนุญาตให้เข้า API
```js
const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'secret123'

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ status: 'error', message: 'กรุณาเข้าสู่ระบบ', data: null })
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ status: 'error', message: 'Token ไม่ถูกต้องหรือหมดอายุ', data: null })
  }
}

module.exports = { verifyToken, JWT_SECRET }
```

### 2.4 สร้างไฟล์ `backend/routes/auth.js`
**หน้าที่**: API สำหรับสมัครสมาชิก (`register`), เข้าสู่ระบบ (`login`), และดึงข้อมูลผู้ใช้ (`profile`)
```js
const express = require('express')
const crypto = require('crypto')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const db = require('../lib/db')
const { verifyToken, JWT_SECRET } = require('../middleware/auth')

const router = express.Router()

// POST /api/register | Body: { username, password, role }
router.post('/register', async (req, res) => {
  const { username, password, role } = req.body
  if (!username || !password) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกข้อมูลให้ครบ', data: null })
  }

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE LOWER(username) = LOWER(?)', [username])
    if (existing.length > 0) {
      return res.status(409).json({ status: 'error', message: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว', data: null })
    }

    const id = crypto.randomUUID()
    const userRole = ['admin', 'user1', 'user2'].includes(role) ? role : 'user1'
    const hashedPassword = await bcrypt.hash(password, 10)

    await db.query(
      'INSERT INTO users (id, username, password, role, registered) VALUES (?, ?, ?, ?, NOW())',
      [id, username, hashedPassword, userRole]
    )

    res.status(201).json({ status: 'success', message: 'สมัครสมาชิกสำเร็จ', data: { id, username, role: userRole } })
  } catch {
    res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในฐานข้อมูล', data: null })
  }
})

// POST /api/login | Body: { username, password }
router.post('/login', async (req, res) => {
  const { username, password } = req.body
  if (!username || !password) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกข้อมูลให้ครบ', data: null })
  }

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username])
    const user = rows[0]

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ status: 'error', message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', data: null })
    }

    const payload = { userId: user.id, username: user.username, role: user.role }
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' })
    await db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id])

    res.json({
      status: 'success',
      message: 'เข้าสู่ระบบสำเร็จ',
      data: { token, user: { id: user.id, username: user.username, role: user.role } }
    })
  } catch {
    res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในฐานข้อมูล', data: null })
  }
})

// GET /api/profile | Header: Authorization Bearer <token>
router.get('/profile', verifyToken, (req, res) => {
  res.json({ status: 'success', message: 'ยืนยันตัวตนสำเร็จ', data: req.user })
})

module.exports = router
```

### 2.5 สร้างไฟล์ `backend/routes/items.js`
**หน้าที่**: API ดึงหมวดหมู่, ค้นหางาน, เพิ่มงานพร้อมแนบไฟล์, แก้ไขงาน, และลบงาน (แยกสิทธิ์ 3 ระดับ)
```js
const express = require('express')
const crypto = require('crypto')
const path = require('path')
const multer = require('multer')
const db = require('../lib/db')
const { verifyToken } = require('../middleware/auth')

const router = express.Router()

const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
})
const upload = multer({ storage })

// GET /api/categories | Header: Authorization Bearer <token>
router.get('/categories', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY id ASC')
    res.json({ status: 'success', message: 'ดึงข้อมูลหมวดหมู่สำเร็จ', data: rows })
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถดึงข้อมูลหมวดหมู่ได้', data: null })
  }
})

// GET /api/items | Query: ?search=...&category_id=...
router.get('/items', verifyToken, async (req, res) => {
  const { search, category_id } = req.query
  const where = []
  const params = []

  if (search && search.trim()) {
    const kw = `%${search.trim()}%`
    where.push('(i.title LIKE ? OR i.description LIKE ?)')
    params.push(kw, kw)
  }

  if (category_id && category_id.trim()) {
    where.push('i.category_id = ?')
    params.push(category_id.trim())
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
  const sql = `
    SELECT i.*, u.username AS owner_name, c.name AS category_name
    FROM items i
    LEFT JOIN users u ON i.user_id = u.id
    LEFT JOIN categories c ON i.category_id = c.id
    ${whereSql}
    ORDER BY i.created_at DESC
  `

  try {
    const [rows] = await db.query(sql, params)
    res.json({ status: 'success', message: 'ดึงข้อมูลรายการสำเร็จ', data: rows })
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถดึงข้อมูลรายการได้', data: null })
  }
})

// POST /api/items | Body (multipart/form-data): title, description, category_id, file
router.post('/items', verifyToken, upload.single('file'), async (req, res) => {
  const { title, description, category_id } = req.body
  if (!title || !title.trim()) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกหัวข้อรายการ', data: null })
  }

  const id = crypto.randomUUID()
  const filePath = req.file ? `/uploads/${req.file.filename}` : null

  try {
    await db.query(
      'INSERT INTO items (id, user_id, category_id, title, description, file_path, completed, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, NOW())',
      [id, req.user.userId, category_id || null, title.trim(), description || '', filePath]
    )
    res.status(201).json({ status: 'success', message: 'บันทึกข้อมูลสำเร็จ', data: { id, file_path: filePath } })
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถเพิ่มรายการได้', data: null })
  }
})

// PUT /api/items/:id | Path: id | Body: title, description, category_id, completed, file
router.put('/items/:id', verifyToken, upload.single('file'), async (req, res) => {
  const { title, description, category_id, completed } = req.body
  if (!title || !title.trim()) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกหัวข้อรายการ', data: null })
  }

  const completedVal = ['true', true, '1', 1].includes(completed) ? 1 : 0
  const params = [title.trim(), description || '', category_id || null, completedVal]
  const fileSql = req.file ? ', file_path = ?' : ''
  if (req.file) {
    params.push(`/uploads/${req.file.filename}`)
  }

  params.push(req.params.id)
  const ownerSql = req.user.role === 'admin' ? '' : 'AND user_id = ?'
  if (req.user.role !== 'admin') {
    params.push(req.user.userId)
  }

  try {
    const [result] = await db.query(
      `UPDATE items SET title = ?, description = ?, category_id = ?, completed = ? ${fileSql} WHERE id = ? ${ownerSql}`,
      params
    )
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'ไม่พบรายการหรือไม่มีสิทธิ์แก้ไข', data: null })
    }
    res.json({ status: 'success', message: 'อัปเดตรายการสำเร็จ', data: null })
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถแก้ไขรายการได้', data: null })
  }
})

// DELETE /api/items/:id | Path: id (user2 ถูกบล็อกด้วย 403)
router.delete('/items/:id', verifyToken, async (req, res) => {
  if (req.user.role === 'user2') {
    return res.status(403).json({ status: 'error', message: 'สิทธิ์ user2 ไม่อนุญาตให้ลบข้อมูล', data: null })
  }

  const isAdmin = req.user.role === 'admin'
  const sql = isAdmin ? 'DELETE FROM items WHERE id = ?' : 'DELETE FROM items WHERE id = ? AND user_id = ?'
  const params = isAdmin ? [req.params.id] : [req.params.id, req.user.userId]

  try {
    const [result] = await db.query(sql, params)
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'ไม่พบรายการหรือไม่มีสิทธิ์ลบ', data: null })
    }
    res.json({ status: 'success', message: 'ลบรายการสำเร็จ', data: null })
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถลบรายการได้', data: null })
  }
})

module.exports = router
```

### 2.6 สร้างไฟล์ `backend/index.js`
**หน้าที่**: ไฟล์หลักสำหรับเปิดเซิร์ฟเวอร์ Express บนพอร์ต `3000`
```js
const express = require('express')
const cors = require('cors')
const path = require('path')
const authRoutes = require('./routes/auth')
const itemRoutes = require('./routes/items')

const app = express()
const PORT = 3000

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

app.use('/api', authRoutes)
app.use('/api', itemRoutes)

app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'ไม่พบ API เส้นทางนี้', data: null })
})

if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
}

module.exports = app
```

### เช็กผลด่านที่ 2 (ต้องผ่านก่อนไปด่านที่ 3)
ในโฟลเดอร์ `backend` พิมพ์:
```powershell
npm start
```
**ผลที่ต้องเห็น**: `Server running on http://localhost:3000` (เปิดหน้าต่าง Terminal นี้ทิ้งไว้เลยครับ)

---

## ด่านที่ 3 สร้างระบบ Frontend (Vue 3 + Pinia + Router)

### 3.1 สร้างโปรเจกต์ Frontend ด้วยคำสั่งสำเร็จรูป
เปิด Terminal **ช่องใหม่** ที่โฟลเดอร์หลัก `my-project` แล้วพิมพ์:
```powershell
npm create vue@latest frontend
```
เมื่อระบบถามตัวเลือก ให้ตอบ: TypeScript `No`, JSX `No`, **Vue Router `Yes`**, **Pinia `Yes`**, Vitest `No`, End-to-End Testing `No` (หรือ `Playwright`), ESLint/Prettier `No`.
*(ถ้าเจอ `create-vue` เวอร์ชันใหม่ ให้กด `Space` เลือก **`Router`** กับ **`Pinia`** แล้วกด `Enter`, หน้า `Select experimental features` กด `Enter` ข้ามได้เลยไม่ต้องติ๊กอะไร และถ้าถาม `Skip all example code and start with a blank Vue project?` ให้เลือก **`Yes`**)*

จากนั้นเข้าไปลงแพ็กเกจ:
```powershell
cd frontend
npm install
```

### 3.2 ปรับไฟล์เริ่มต้น 3 ไฟล์ให้สะอาด
1. เปิด `frontend/index.html` แก้ `<title>Vite App</title>` เป็น `<title>ระบบบริหารจัดการงาน</title>`.
2. เปิด `frontend/src/App.vue` ลบของเดิมทั้งหมด แล้วใส่แค่ 6 บรรทัดนี้:
```vue
<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView />
</template>
```
3. เปิด `frontend/src/main.js` ตรวจให้แน่ใจว่ามีบรรทัด `import './assets/main.css'` อยู่ด้านบน:
```js
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/main.css'

createApp(App).use(createPinia()).use(router).mount('#app')
```

### 3.3 สร้าง/แก้ไข `frontend/src/assets/main.css`
**หน้าที่**: ตกแต่งหน้าเว็บให้สวยและยืดหดตามจอมือถือ/คอมพิวเตอร์ (Responsive) *(ถ้าเลือกโปรเจกต์เปล่าแล้วไม่มีโฟลเดอร์ `src/assets/` หรือ `src/views/` ให้สร้างโฟลเดอร์ขึ้นมาก่อน)*
```css
* { box-sizing: border-box; font-family: system-ui, sans-serif; }
body { margin: 0; background: #f1f5f9; color: #1e293b; }
.container { max-width: 1100px; width: 92%; margin: 20px auto; }
.auth-box { max-width: 400px; width: 92%; margin: 60px auto; }
.card { background: #fff; padding: 18px; border-radius: 10px; border: 1px solid #e2e8f0; box-shadow: 0 2px 8px #0001; margin-bottom: 14px; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.stats .card { text-align: center; font-size: 14px; }
.stats b { display: block; font-size: 22px; margin-top: 4px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.between { justify-content: space-between; }
@media (max-width: 640px) { .row { flex-direction: column; align-items: stretch; } .stats { grid-template-columns: 1fr; } }
.input { width: 100%; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 6px; margin-bottom: 10px; }
.btn { padding: 8px 14px; border: none; border-radius: 6px; background: #0d6efd; color: #fff; font-weight: 600; cursor: pointer; }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-red { background: #dc3545; } .btn-green { background: #198754; } .btn-gray { background: #6c757d; }
.alert { padding: 10px 12px; border-radius: 6px; background: #f8d7da; color: #842029; margin-bottom: 12px; }
.alert-ok { background: #d1e7dd; color: #0f5132; }
.notice { padding: 10px 12px; border-radius: 6px; background: #eff6ff; color: #1e40af; margin-bottom: 12px; font-size: 13px; }
.badge { padding: 3px 9px; border-radius: 99px; font-size: 12px; font-weight: 600; }
.badge-cat { background: #e0f2fe; color: #0369a1; } .badge-done { background: #dcfce7; color: #166534; } .badge-wait { background: #fef3c7; color: #92400e; }
.role-admin { background: #1e293b; color: #fff; }
.role-user1 { border-left: 5px solid #0d6efd; } .role-user2 { border-left: 5px solid #198754; }
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 9px; border-bottom: 1px solid #e2e8f0; text-align: left; font-size: 14px; }
th { background: #f8fafc; }
```

### 3.4 สร้างไฟล์ `frontend/src/api.js`
**หน้าที่**: ตัวกลางยิงคำขอไปหา Backend พร้อมแนบ Token และแปลรหัส Error เป็นภาษาไทยให้อัตโนมัติ
```js
const API_URL = 'http://localhost:3000/api'

const STATUS_MESSAGES = {
  400: 'ข้อมูลที่ส่งไม่ถูกต้อง',
  401: 'กรุณาเข้าสู่ระบบใหม่อีกครั้ง',
  403: 'คุณไม่มีสิทธิ์ใช้งานส่วนนี้',
  404: 'ไม่พบข้อมูลที่ต้องการ',
  409: 'ข้อมูลนี้มีอยู่ในระบบแล้ว',
  500: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์'
}

export async function api(path, options = {}) {
  const token = localStorage.getItem('token')
  const headers = { ...options.headers }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  let body = options.body
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(API_URL + path, { ...options, headers, body })
  } catch {
    throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Backend ได้')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.message || STATUS_MESSAGES[res.status] || `เกิดข้อผิดพลาด (${res.status})`)
  }
  return data
}
```

### 3.5 สร้างไฟล์ `frontend/src/stores/auth.js`
**หน้าที่**: เก็บ Token และข้อมูลผู้ใช้ส่วนกลางด้วย Pinia + `localStorage`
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

  function register(username, password, role = 'user1') {
    return api('/register', { method: 'POST', body: { username, password, role } })
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, isAuthenticated, userRole, login, register, logout }
})
```

### 3.6 แก้ไขไฟล์ `frontend/src/router/index.js`
**หน้าที่**: แยกหน้าจอ 3 เส้นทาง (`/admin`, `/officer`, `/staff`) และป้องกันคนแอบเข้าหน้าข้ามสิทธิ์
```js
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'

function homeByRole(role) {
  if (role === 'admin') return '/admin'
  if (role === 'user2') return '/staff'
  return '/officer'
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'Login', component: LoginView },
    { path: '/register', name: 'Register', component: RegisterView },
    { path: '/admin', component: DashboardView, meta: { requiresAuth: true, role: 'admin' } },
    { path: '/officer', component: DashboardView, meta: { requiresAuth: true, role: 'user1' } },
    { path: '/staff', component: DashboardView, meta: { requiresAuth: true, role: 'user2' } },
    { path: '/', component: DashboardView, meta: { requiresAuth: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

router.beforeEach((to) => {
  const auth = useAuthStore()

  if (to.path === '/') {
    return auth.isAuthenticated ? homeByRole(auth.userRole) : '/login'
  }
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return '/login'
  }
  if ((to.name === 'Login' || to.name === 'Register') && auth.isAuthenticated) {
    return homeByRole(auth.userRole)
  }
  if (to.meta.role && to.meta.role !== auth.userRole) {
    return homeByRole(auth.userRole)
  }
})

export default router
```

### 3.7 สร้างไฟล์ `frontend/src/views/LoginView.vue`
**หน้าที่**: หน้าจอเข้าสู่ระบบ
```vue
<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const username = ref('')
const password = ref('')
const errorMessage = ref('')

const authStore = useAuthStore()
const router = useRouter()

async function handleLogin() {
  errorMessage.value = ''
  if (!username.value.trim() || !password.value) {
    errorMessage.value = 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน'
    return
  }

  try {
    await authStore.login(username.value.trim(), password.value)
    router.push('/')
  } catch (err) {
    errorMessage.value = err.message
  }
}
</script>

<template>
  <div class="auth-box">
    <div class="card">
      <h2 style="text-align: center; margin-top: 0">TaskOps | เข้าสู่ระบบ</h2>
      <form @submit.prevent="handleLogin">
        <label>ชื่อผู้ใช้</label>
        <input id="username" v-model="username" class="input" placeholder="กรอกชื่อผู้ใช้" />

        <label>รหัสผ่าน</label>
        <input id="password" v-model="password" class="input" type="password" placeholder="กรอกรหัสผ่าน" />

        <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>
        <button type="submit" class="btn" style="width: 100%">เข้าสู่ระบบ (Login)</button>
      </form>
      <p style="text-align: center; margin-bottom: 0">
        ยังไม่มีบัญชี? <RouterLink to="/register">สมัครสมาชิกที่นี่</RouterLink>
      </p>
    </div>
  </div>
</template>
```

### 3.8 สร้างไฟล์ `frontend/src/views/RegisterView.vue`
**หน้าที่**: หน้าจอสมัครสมาชิกพร้อม Validate และตัวเลือกสิทธิ์ 3 ระดับ
```vue
<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const form = ref({
  username: '',
  password: '',
  confirm: '',
  role: 'user1'
})
const errorMessage = ref('')

const authStore = useAuthStore()
const router = useRouter()

async function handleRegister() {
  errorMessage.value = ''
  if (form.value.username.trim().length < 3) {
    errorMessage.value = 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร'
    return
  }
  if (form.value.password.length < 4) {
    errorMessage.value = 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร'
    return
  }
  if (form.value.password !== form.value.confirm) {
    errorMessage.value = 'รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน'
    return
  }

  try {
    await authStore.register(form.value.username.trim(), form.value.password, form.value.role)
    alert('สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ')
    router.push('/login')
  } catch (err) {
    errorMessage.value = err.message
  }
}
</script>

<template>
  <div class="auth-box">
    <div class="card">
      <h2 style="text-align: center; margin-top: 0">TaskOps | สมัครสมาชิก</h2>
      <form @submit.prevent="handleRegister">
        <label>ชื่อผู้ใช้</label>
        <input v-model="form.username" class="input" placeholder="อย่างน้อย 3 ตัวอักษร" required />

        <label>รหัสผ่าน</label>
        <input v-model="form.password" class="input" type="password" placeholder="อย่างน้อย 4 ตัวอักษร" required />

        <label>ยืนยันรหัสผ่าน</label>
        <input v-model="form.confirm" class="input" type="password" placeholder="กรอกรหัสผ่านอีกครั้ง" required />

        <label>ระดับผู้ใช้งาน (Role)</label>
        <select v-model="form.role" class="input">
          <option value="user1">เจ้าหน้าที่ปฏิบัติการ (User 1)</option>
          <option value="user2">พนักงานทั่วไป (User 2)</option>
          <option value="admin">ผู้ดูแลระบบ (Admin)</option>
        </select>

        <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>
        <button type="submit" class="btn" style="width: 100%">สมัครสมาชิก</button>
      </form>
      <p style="text-align: center; margin-bottom: 0">
        มีบัญชีอยู่แล้ว? <RouterLink to="/login">เข้าสู่ระบบ</RouterLink>
      </p>
    </div>
  </div>
</template>
```

### 3.9 สร้างไฟล์ `frontend/src/views/DashboardView.vue`
**หน้าที่**: หน้าหลักจัดการข้อมูล (เพิ่ม + แนบไฟล์ + ค้นหา + กรองหมวดหมู่ + แก้ไข + ลบ + แบ่งหน้า + แยกหน้าตา 3 สิทธิ์) — ใช้ฟอร์มเดียวทั้งเพิ่มและแก้ไข ถ้า `form.id` มีค่าแปลว่ากำลังแก้ไข
```vue
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { api } from '../api'

const authStore = useAuthStore()
const router = useRouter()

const profile = ref(null)
const categories = ref([])
const items = ref([])
const okMessage = ref('')
const errorMessage = ref('')

const search = ref('')
const filterCat = ref('')
const page = ref(1)
const pageSize = 5

const emptyForm = () => ({ id: null, title: '', description: '', category_id: '', completed: false, file: null })
const form = ref(emptyForm())
const showForm = ref(false)
const roleMap = { admin: 'ผู้ดูแลระบบ (ADMIN)', user1: 'เจ้าหน้าที่ (OFFICER)', user2: 'พนักงาน (STAFF)' }

const totalPages = computed(() => Math.max(1, Math.ceil(items.value.length / pageSize)))
const pagedItems = computed(() => items.value.slice((page.value - 1) * pageSize, page.value * pageSize))

function canManage(item) {
  return profile.value?.role === 'admin' || item.user_id === profile.value?.userId
}

function toFormData(obj) {
  const fd = new FormData()
  for (const [key, val] of Object.entries(obj)) {
    if (val !== null && val !== undefined) fd.append(key, val)
  }
  return fd
}

async function fetchItems() {
  errorMessage.value = ''
  try {
    const q = new URLSearchParams()
    if (search.value.trim()) q.append('search', search.value.trim())
    if (filterCat.value) q.append('category_id', filterCat.value)
    const res = await api(`/items?${q}`)
    items.value = res.data
    page.value = 1
  } catch (err) {
    errorMessage.value = err.message
  }
}

onMounted(async () => {
  try {
    profile.value = (await api('/profile')).data
    categories.value = (await api('/categories')).data
    await fetchItems()
  } catch (err) {
    errorMessage.value = err.message
  }
})

function openCreate() {
  form.value = emptyForm()
  showForm.value = true
}

function startEdit(item) {
  form.value = {
    id: item.id,
    title: item.title,
    description: item.description || '',
    category_id: item.category_id || '',
    completed: Boolean(item.completed),
    file: null
  }
  showForm.value = true
}

function closeForm() {
  form.value = emptyForm()
  showForm.value = false
}

async function handleSubmit() {
  errorMessage.value = ''
  const { id, completed, ...rest } = form.value
  try {
    const res = id
      ? await api(`/items/${id}`, { method: 'PUT', body: toFormData({ ...rest, completed }) })
      : await api('/items', { method: 'POST', body: toFormData(rest) })
    okMessage.value = res.message
    closeForm()
    await fetchItems()
  } catch (err) {
    errorMessage.value = err.message
  }
}

async function handleDelete(item) {
  if (!confirm(`ยืนยันการลบรายการ "${item.title}"?`)) return
  try {
    const res = await api(`/items/${item.id}`, { method: 'DELETE' })
    okMessage.value = res.message
    await fetchItems()
  } catch (err) {
    errorMessage.value = err.message
  }
}

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="container">
    <div class="card row between" :class="'role-' + (profile?.role || 'user1')">
      <div>
        <h2 style="margin: 0">{{ roleMap[profile?.role] || 'ระบบจัดการงาน' }}</h2>
        <small>ผู้ใช้: {{ profile?.username }}</small>
      </div>
      <div class="row">
        <button class="btn btn-green" @click="openCreate">+ เพิ่มงานใหม่</button>
        <button class="btn btn-red" @click="handleLogout">ออกจากระบบ</button>
      </div>
    </div>

    <div v-if="profile?.role === 'user2'" class="notice">
      สิทธิ์ Staff: ดูได้ทั้งหมด เพิ่มและแก้ไขงานตนเองได้ แต่ลบรายการไม่ได้
    </div>
    <div v-if="okMessage" class="alert alert-ok">{{ okMessage }}</div>
    <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>

    <div class="stats">
      <div class="card">ทั้งหมด <b>{{ items.length }}</b></div>
      <div class="card">รอดำเนินการ <b>{{ items.filter((i) => !i.completed).length }}</b></div>
      <div class="card">เสร็จสิ้นแล้ว <b>{{ items.filter((i) => i.completed).length }}</b></div>
    </div>

    <div v-if="showForm" class="card">
      <h3 style="margin-top: 0">{{ form.id ? 'แก้ไขข้อมูล' : 'เพิ่มข้อมูลใหม่' }}</h3>
      <form class="row" @submit.prevent="handleSubmit">
        <input v-model="form.title" class="input" placeholder="หัวข้อรายการ *" style="flex: 2" required />
        <select v-model="form.category_id" class="input" style="flex: 1">
          <option value="">-- เลือกหมวดหมู่ --</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
        <input v-model="form.description" class="input" placeholder="รายละเอียดเพิ่มเติม" style="flex: 2" />
        <label v-if="form.id"><input v-model="form.completed" type="checkbox" /> เสร็จสิ้น</label>
        <input :key="form.id || 'new'" type="file" @change="(e) => (form.file = e.target.files[0] || null)" />
        <button type="button" class="btn btn-gray" @click="closeForm">ยกเลิก</button>
        <button type="submit" class="btn btn-green">บันทึกข้อมูล</button>
      </form>
    </div>

    <div class="card">
      <h3 style="margin-top: 0">รายการข้อมูลทั้งหมด</h3>
      <div class="row" style="margin-bottom: 12px">
        <input v-model="search" class="input" placeholder="ค้นหาตามหัวข้อหรือรายละเอียด..." style="flex: 2; margin: 0" @keyup.enter="fetchItems" />
        <select v-model="filterCat" class="input" style="flex: 1; margin: 0" @change="fetchItems">
          <option value="">ทุกหมวดหมู่</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
        <button class="btn btn-gray" @click="fetchItems">ค้นหา</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>สถานะ</th><th>หมวดหมู่</th><th>หัวข้อ</th><th>ไฟล์แนบ</th><th>เจ้าของ</th><th>จัดการ</th></tr>
          </thead>
          <tbody>
            <tr v-if="pagedItems.length === 0">
              <td colspan="6" style="text-align: center; color: #64748b">ไม่พบข้อมูลรายการ</td>
            </tr>
            <tr v-for="item in pagedItems" :key="item.id">
              <td><span class="badge" :class="item.completed ? 'badge-done' : 'badge-wait'">{{ item.completed ? 'เสร็จสิ้น' : 'รอดำเนินการ' }}</span></td>
              <td><span v-if="item.category_name" class="badge badge-cat">{{ item.category_name }}</span><span v-else>-</span></td>
              <td><strong>{{ item.title }}</strong><br /><small style="color: #64748b">{{ item.description }}</small></td>
              <td><a v-if="item.file_path" :href="`http://localhost:3000${item.file_path}`" target="_blank">เปิดไฟล์</a><span v-else>-</span></td>
              <td>{{ item.owner_name }}</td>
              <td>
                <template v-if="canManage(item)">
                  <button class="btn btn-gray" @click="startEdit(item)">แก้ไข</button>
                  <button v-if="profile?.role !== 'user2'" class="btn btn-red" @click="handleDelete(item)">ลบ</button>
                </template>
                <span v-else style="color: #64748b">ดูได้อย่างเดียว</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="row between" style="margin-top: 12px">
        <span>แสดงหน้า {{ page }} จาก {{ totalPages }}</span>
        <div class="row">
          <button :disabled="page <= 1" class="btn btn-gray" @click="page--">ก่อนหน้า</button>
          <button :disabled="page >= totalPages" class="btn btn-gray" @click="page++">ถัดไป</button>
        </div>
      </div>
    </div>
  </div>
</template>
```

### เช็กผลด่านที่ 3 (ทดสอบหน้าเว็บจริง)
ในโฟลเดอร์ `frontend` พิมพ์:
```powershell
npm run dev
```
1. เปิดเบราว์เซอร์ไปที่ `http://localhost:5173`.
2. สมัครสมาชิกให้ครบทั้ง 3 สิทธิ์ (`admin`, `user1`, `user2`).
3. ลองล็อกอินแต่ละคนแล้วสังเกต URL ด้านบน (`/admin`, `/officer`, `/staff`) และปุ่มลบของ `user2` ที่ถูกซ่อนไว้.

---

## ด่านที่ 4 เขียน Test และ DevOps (Docker + CI/CD)

### 4.1 Unit Test (`backend/tests/unit.test.js`)
```js
import { describe, it, expect, vi } from 'vitest'
const jwt = require('jsonwebtoken')
const { verifyToken, JWT_SECRET } = require('../middleware/auth')

describe('Unit Test: verifyToken', () => {
  it('คืนค่า 401 เมื่อไม่มี Token', () => {
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
    verifyToken({ headers: {} }, res, vi.fn())
    expect(res.status).toHaveBeenCalledWith(401)
  })

  it('เรียก next() เมื่อ Token ถูกต้อง', () => {
    const token = jwt.sign({ userId: '1', role: 'admin' }, JWT_SECRET)
    const req = { headers: { authorization: `Bearer ${token}` } }
    const next = vi.fn()
    verifyToken(req, {}, next)
    expect(next).toHaveBeenCalled()
  })
})
```

### 4.2 Integration Test (`backend/tests/integration.test.js`)
```js
import { describe, it, expect } from 'vitest'
const request = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../index')
const { JWT_SECRET } = require('../middleware/auth')

describe('Integration Test: RESTful API', () => {
  it('POST /api/login คืนค่า 400 เมื่อส่งข้อมูลไม่ครบ', async () => {
    const res = await request(app).post('/api/login').send({ username: '' })
    expect(res.statusCode).toBe(400)
  })

  it('GET /api/profile คืนค่า 200 เมื่อแนบ Token ถูกต้อง', async () => {
    const token = jwt.sign({ userId: '1', username: 'test', role: 'admin' }, JWT_SECRET)
    const res = await request(app).get('/api/profile').set('Authorization', `Bearer ${token}`)
    expect(res.statusCode).toBe(200)
  })
})
```

**เช็กผล Test**: ในโฟลเดอร์ `backend` พิมพ์ `npm test` -> ต้องขึ้น `4 passed (4)`.

### 4.3 E2E Test (`frontend/tests/e2e.spec.js`)
*(ต้องเปิด Backend ด้วย `cd backend` -> `npm start`, เปิด Frontend ด้วย `cd frontend` -> `npm run dev`, และสมัครผู้ใช้ `off01` รหัสผ่าน `1234` สิทธิ์ `user1` ไว้ก่อน)*
```js
import { test, expect } from '@playwright/test'

async function login(page) {
  await page.goto('http://localhost:5173/login')
  await page.locator('#username').fill('off01')
  await page.locator('#password').fill('1234')
  await page.locator('button[type="submit"]').click()
}

test.describe('E2E Workflow Tests', () => {
  test('E2E-001: ผู้ใช้เข้าสู่ระบบสำเร็จ', async ({ page }) => {
    await login(page)
    await expect(page).toHaveURL(/.*\/(admin|officer|staff)/)
  })

  test('E2E-002: ผู้ใช้ส่งข้อมูลสำเร็จ', async ({ page }) => {
    await login(page)
    await page.getByRole('button', { name: '+ เพิ่มงานใหม่' }).click()
    await page.getByPlaceholder('หัวข้อรายการ *').fill(`ทดสอบระบบ ${Date.now()}`)
    await page.getByRole('button', { name: 'บันทึกข้อมูล' }).click()

    await expect(page.getByText('บันทึกข้อมูลสำเร็จ')).toBeVisible()
  })
})
```
**เช็กผล E2E**: ในโฟลเดอร์ `frontend` พิมพ์ 3 คำสั่งนี้เรียงกัน *(ใช้ `chromium` อย่างเดียวเพื่อให้โหลดไว)*:
```powershell
npm install -D @playwright/test
npx playwright install chromium
npx playwright test
```

### 4.4 `backend/Dockerfile`
*(เปลี่ยนเลขเวอร์ชัน Node ให้ตรงกับ Image ใน Central Registry วันแข่ง เช่น `node:18-alpine` หรือ `node:22-alpine`)*
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
RUN mkdir -p uploads
EXPOSE 3000
CMD ["node", "index.js"]
```

### 4.5 `docker-compose.yaml` (วางที่โฟลเดอร์หลัก `my-project`)
```yaml
services:
  db:
    image: mariadb:11
    environment:
      MARIADB_ROOT_PASSWORD: 1234
      MARIADB_DATABASE: node-jwt
    ports:
      - "3306:3306"
    volumes:
      - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql:ro

  backend:
    build: ./backend
    depends_on:
      - db
    environment:
      DB_HOST: db
      DB_USER: root
      DB_PASSWORD: 1234
      DB_NAME: node-jwt
    ports:
      - "3000:3000"
```

### 4.6 `.gitlab-ci.yml` (วางที่โฟลเดอร์หลัก `my-project` — ครบ 4 Stages)
```yaml
stages:
  - build
  - test
  - push
  - deploy

build_frontend:
  stage: build
  image: node:22-alpine
  script:
    - cd frontend
    - npm ci
    - npm run build

test_backend:
  stage: test
  image: node:22-alpine
  script:
    - cd backend
    - npm ci
    - npm test

push_image:
  stage: push
  only:
    - main
  script:
    - docker build -t $CI_REGISTRY_IMAGE/backend:latest ./backend
    - docker push $CI_REGISTRY_IMAGE/backend:latest

deploy_app:
  stage: deploy
  only:
    - main
  script:
    - docker compose up -d --build
```

### 4.7 Git Branch Strategy (เก็บคะแนนข้อ 4.6-18)
แยกทำงาน 3 กิ่งตามหน้าที่ แล้วค่อย `merge` กลับเข้า `main` (แต่ละกิ่งทำตามลำดับ: `git checkout -b <กิ่ง>` -> `git add` -> `git commit` -> `git push -u origin <กิ่ง>`):
- [ ] กิ่ง `backend`: `git add backend database`, commit `feat(backend): add API routes and database schema`
- [ ] กิ่ง `frontend` (แยกจาก `main`): `git add frontend`, commit `feat(frontend): add Vue views, Pinia store, and router`
- [ ] กิ่ง `devops` (แยกจาก `main`): `git add backend/Dockerfile docker-compose.yaml .gitlab-ci.yml`, commit `feat(devops): add Docker and GitLab CI pipeline`
- [ ] กลับ `main` แล้ว `git merge backend`, `git merge frontend`, `git merge devops`, จากนั้น `git push origin main`

### 4.8 เอกสารและแผนภาพเก็บเพิ่ม 16 คะแนน (ห้ามลืมในส่วนที่ 4)
- [ ] **`README.md` (ข้อ 4.4 = 5 คะแนน)** สรุป Endpoint, Method, ตัวอย่าง Response, Error Status Code, และวิธีป้องกันด้วย JWT.
- [ ] **`docs/diagrams/4.1-flows-and-usecase.drawio` (ข้อ 4.1 = 5 คะแนน)** แผนภาพ Login Flow, Admin Flow, User1 Flow, User2 Flow, และ Usecase Diagram.
- [ ] **`docs/diagrams/4.2-class-diagram.drawio` (ข้อ 4.2 = 1 คะแนน)** และ **`docs/diagrams/4.3-ui-wireframes.drawio` (ข้อ 4.3 = 5 คะแนน)** Class Diagram และ Wireframe หน้าจอทั้ง 5 หน้า.

---

## แผนแบ่งเวลา 7 ชั่วโมงในวันแข่ง (ทีม 3 คน)

| เวลา | คนที่ 1 (Network / DevOps) | คนที่ 2 (Backend + DB) | คนที่ 3 (Frontend + Docs) |
| :--- | :--- | :--- | :--- |
| **ชม. 1–2** | ตั้ง Router / Switch VLAN / VM / GitLab | สร้าง 3 ตารางใน DBeaver + `init.sql` | วาด Flow / Class / Layout ใน Draw.io |
| **ชม. 3–4** | ตั้ง Docker Registry + GitLab Runner | เขียน Backend 5 ไฟล์ + Comment API | สร้างโปรเจกต์ Vue + `api.js` + `auth.js` + `router` |
| **ชม. 5** | เขียน `Dockerfile` + `docker-compose.yaml` | เขียน `unit.test.js` + `integration.test.js` | เขียน `Login`, `Register`, `Dashboard` |
| **ชม. 6** | รัน `.gitlab-ci.yml` ให้ผ่าน 4 Stages | อัปเดต `README.md` (API + Error Codes) | เขียน E2E Test + ทดสอบครบ 3 Role |
| **ชม. 7** | ซ้อม Deploy + เตรียมสไลด์นำเสนอ | ตรวจข้อมูลใน DB + ตรวจ Edge Case | ซ้อมตอบคำถาม 5 นาที |
