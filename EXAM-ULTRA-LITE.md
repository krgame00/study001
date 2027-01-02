# คู่มือสูตรสั้นสุด 25+ คะแนน (`EXAM-ULTRA-LITE.md`)

> สูตรคัดเฉพาะโค้ดที่ **สั้นและอ่านง่าย (14 ไฟล์ รวม 502 บรรทัด แบบ `if / else` ไม่ใช้ท่าลัด)** และ **ทดสอบรันจริงผ่านครบ 24 ข้อ** แล้ว (MariaDB + API + Vite Build + Playwright Chromium) โดยออกแบบสำหรับเกณฑ์ **กรณีมี IoT ส่วนที่ 4 (50 คะแนน)** เพื่อเก็บเป้า **43 / 50 คะแนน** อย่างปลอดภัยแม้โดนหักเผื่อไว้ 15 คะแนนก็ยังเกิน 25 คะแนนครับ *(ฉบับบีบย่อ 401 บรรทัดเดิมยังเก็บไว้ครบในประวัติ Git commit `5734c14` และ `947d327`)*

---

## สรุปคะแนนเป้าหมายและการตัดทอน

| หัวข้อตามเกณฑ์ (กรณีมี IoT) | สิ่งที่ทำจริง | คะแนนเป้าหมาย | หมายเหตุ |
| :--- | :--- | :---: | :--- |
| **4.1 ผังงาน (Draw.io)** | Flowchart 4 ภาพ + Usecase 1 ภาพ | **5 / 5** | วาดให้ตรงกับสิทธิ์จริงในระบบ |
| **4.2 ฐานข้อมูล + Class Diagram** | 3 ตาราง (14 คอลัมน์) + FK 2 เส้น + Class Diagram | **5 / 5** | ไม่มีคอลัมน์ส่วนเกิน |
| **4.3 ออกแบบหน้าจอ (Draw.io)** | Wireframe 5 หน้าจอ | **5 / 5** | ตรงกับหน้า Login/Register/3 สิทธิ์ |
| **4.4 ออกแบบ RESTful API (`README.md`)** | ตาราง Endpoint + JSON + Error 401/403/404 | **5 / 5** | คัดลอกจากด่านที่ 4 ได้เลย |
| **4.5 Back-end API (6 ไฟล์ / 197 บรรทัด)** | Auth JWT + CRUD JSON + กรองสิทธิ์ + คอมเมนต์ครบ 4 Method | **9 / 10** | ตัดเฉพาะอัปโหลดไฟล์ (-1) |
| **4.6 Front-end + Dockerfile + Git (8 ไฟล์ / 305 บรรทัด)** | Login/Register/Dashboard + Validate + Offline Error + Dockerfile + Git ทีม | **14 / 20** | ตัดไฟล์แนบ (-2), แบ่งหน้า (-1), เทสอัตโนมัติ (-2), ความสมบูรณ์รวมเผื่อหัก (-1) |
| **รวมคะแนนเป้าหมาย** | **14 ไฟล์ 502 บรรทัด** | **43 / 50** | เผื่อแต้มกันชนไว้ **+18 คะแนน** เหนือเป้า 25 |

### 3 กลุ่มที่ตัดทิ้งและ 5 กับดักกรรมการที่ปิดครบแล้ว

- **3 กลุ่มที่ตัดทิ้ง (หายรวม 6 คะแนนแต่โค้ดสั้นลงเกินครึ่ง)**: อัปโหลดและแก้ไฟล์แนบ (`multer`/`FormData`), แบ่งหน้า (`Pagination`), และชุดเทสอัตโนมัติ (`Vitest`/`Supertest`/`Playwright`).
- **5 กับดักกรรมการที่ปิดครบในสูตรนี้**:
  1. `GET /api/items` และ `?search=` กรอง `i.user_id = ?` สำหรับคนที่ไม่ใช่ `admin` (ข้อมูลไม่รั่วข้ามผู้ใช้).
  2. `backend/index.js` มี Error Middleware 4 พารามิเตอร์ คืน JSON 400 เมื่อยิง `{bad json` (ไม่คืน HTML หรือ Stack Trace).
  3. `DELETE /api/items/:id` บล็อก `user2` ด้วย `403` ที่ฝั่ง Backend จริง และเช็กความเป็นเจ้าของทุกครั้ง.
  4. ฟอร์มทุกหน้าใส่ `novalidate` และตรวจค่าว่างฝั่ง Frontend ก่อนส่ง (0 Network Request เมื่อกรอกผิด).
  5. ฝั่ง Frontend ใช้ `api.js` จับ Error ตอนปิด Backend ให้ขึ้นข้อความไทย `ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Backend ได้` และล้างป้ายเขียวเก่าใน `load()`.

---

## ตารางนับบรรทัดจริงทั้ง 14 ไฟล์ที่ผ่านทดสอบ

| ฝั่ง | ไฟล์ | บรรทัด (รวมบรรทัดว่าง) | หน้าที่หลัก |
| :--- | :--- | :---: | :--- |
| Back-end | `backend/Dockerfile` | 6 | สร้าง Docker Image ฝั่ง API |
| Back-end | `backend/lib/db.js` | 8 | เชื่อมต่อ MariaDB/MySQL ด้วย `mysql2` |
| Back-end | `backend/middleware/auth.js` | 16 | ด่านตรวจ JWT Token (`verifyToken`) |
| Back-end | `backend/index.js` | 22 | Express + CORS + 404/Error JSON |
| Back-end | `backend/routes/auth.js` | 46 | สมัครสมาชิก (`bcryptjs`), ล็อกอิน (JWT), โปรไฟล์ |
| Back-end | `backend/routes/items.js` | 99 | หมวดหมู่ + CRUD + ค้นหาตามสิทธิ์ (`if / else`) |
| Front-end | `frontend/src/App.vue` | 4 | กรอบวาง `<RouterView />` |
| Front-end | `frontend/src/main.js` | 6 | เริ่มแอป Vue + โหลด Router และ CSS (ไม่ใช้ Pinia) |
| Front-end | `frontend/src/api.js` | 14 | Helper เรียก API + แนบ Token + ดัก Offline |
| Front-end | `frontend/src/assets/main.css` | 16 | สไตล์ Responsive ใช้ชื่อสีมาตรฐาน CSS ล้วน |
| Front-end | `frontend/src/router/index.js` | 31 | เส้นทาง `/login`, `/register`, `/admin`, `/officer`, `/staff`, `/` |
| Front-end | `frontend/src/views/LoginView.vue` | 36 | หน้าเข้าสู่ระบบ + Validate ก่อนยิง API |
| Front-end | `frontend/src/views/RegisterView.vue` | 45 | หน้าสมัครสมาชิกเลือก 3 สิทธิ์ |
| Front-end | `frontend/src/views/DashboardView.vue` | 153 | ฟอร์มเพิ่ม/แก้, ค้นหา, ตาราง และยืนยันลบ (`if / else`) |
| **รวม** | **14 ไฟล์** | **502** | **13 ไฟล์ไม่เกิน 99 บรรทัด (`DashboardView` แบบ `if / else` 153 บรรทัด)** |

---

## เตรียมตัวก่อนเริ่ม (สร้างโฟลเดอร์และเริ่ม Git)

1. เปิด **PowerShell** แล้วสร้างโครงสร้างโฟลเดอร์หลัก, ฐานข้อมูล และ Backend ในคำสั่งเดียว:
```powershell
mkdir my-project
cd my-project
mkdir database, backend\lib, backend\middleware, backend\routes
code .
```

2. สร้างไฟล์ `.gitignore` ที่โฟลเดอร์หลัก `my-project` เพื่อกันไม่ให้ส่งโฟลเดอร์ใหญ่หรือไฟล์ความลับขึ้น Git:
```text
node_modules/
.env
frontend/dist/
```

3. เริ่มต้น Git และ Commit ตั้งต้นที่โฟลเดอร์หลัก `my-project`:
```powershell
git init
git branch -M main
git add .gitignore
git commit -m "chore(init): add gitignore"
# ถ้าผูก GitLab/GitHub ของทีมแล้ว ให้เอา # ออกแล้วใส่ URL จริง
# git remote add origin <URL_REPO>
# git push -u origin main
```

---

## ด่านที่ 1 สร้างฐานข้อมูล 3 ตารางใน DBeaver (14 คอลัมน์เท่านั้น)

### 1.1 เชื่อมต่อ DBeaver และสร้างฐานข้อมูล `node-jwt`
1. เปิด **DBeaver** > เมนู **Database** > **New Database Connection** > เลือก **MariaDB** (หรือ MySQL) > กด **Next**.
2. กรอก **Server Host** `localhost`, **Port** `3306`, **Username** `root`, **Password** `1234` (ติ๊ก Save password).
3. *(เฉพาะกรณีใช้ MySQL 8 แล้วเชื่อมต่อไม่ผ่าน)* แท็บ **Driver properties** > เปลี่ยน `allowPublicKeyRetrieval` เป็น `TRUE` และ `useSSL` เป็น `FALSE`.
4. กด **Test Connection** ให้ขึ้น `Connected` แล้วกด **Finish**.
5. คลิกขวา **Databases** > **Create New Database** > Name `node-jwt`, Charset `utf8mb4`, Collation `utf8mb4_unicode_ci` > กด **OK**.

### 1.2 ตารางที่ 1 `categories` (3 คอลัมน์)
1. ดับเบิลคลิก `node-jwt` > คลิกขวา **Tables** > **Create New Table** > Table Name `categories`.
2. เพิ่มคอลัมน์ในแท็บ **Columns**:
   - **`id`**: Type `INT`, ติ๊ก **Not Null**, ติ๊ก **Auto Increment**
   - **`name`**: Type `VARCHAR`, Length `100`, ติ๊ก **Not Null**
   - **`description`**: Type `TEXT`
3. คลิกขวาแถว `id` > **Create New Constraint** > **Primary Key** > กด **OK** > กด `Ctrl + S` > **Persist**.

### 1.3 ตารางที่ 2 `users` (5 คอลัมน์)
1. คลิกขวา **Tables** > **Create New Table** > Table Name `users`.
2. เพิ่มคอลัมน์:
   - **`id`**: Type `VARCHAR`, Length `36`, ติ๊ก **Not Null**
   - **`username`**: Type `VARCHAR`, Length `255`, ติ๊ก **Not Null**
   - **`password`**: Type `VARCHAR`, Length `255`, ติ๊ก **Not Null**
   - **`role`**: Type `VARCHAR`, Length `20`, ติ๊ก **Not Null**, Default `'user1'`
   - **`registered`**: Type `DATETIME`, ติ๊ก **Not Null**, Default `CURRENT_TIMESTAMP`
3. คลิกขวาแถว `id` > **Create New Constraint** > **Primary Key** > กด **OK** > กด `Ctrl + S` > **Persist**.

### 1.4 ตารางที่ 3 `items` (6 คอลัมน์) และผูก Foreign Key 2 เส้น
1. คลิกขวา **Tables** > **Create New Table** > Table Name `items`.
2. เพิ่มคอลัมน์:
   - **`id`**: Type `VARCHAR`, Length `36`, ติ๊ก **Not Null**
   - **`user_id`**: Type `VARCHAR`, Length `36`, ติ๊ก **Not Null**
   - **`category_id`**: Type `INT` (ปล่อย NULL)
   - **`title`**: Type `VARCHAR`, Length `255`, ติ๊ก **Not Null**
   - **`description`**: Type `TEXT`
   - **`created_at`**: Type `DATETIME`, ติ๊ก **Not Null**, Default `CURRENT_TIMESTAMP`
3. คลิกขวาแถว `id` > **Create New Constraint** > **Primary Key** > กด **OK**.
4. เมนูซ้ายเลือก **Foreign Keys** > คลิกขวาเพิ่ม 2 เส้น (ต้องตั้งชื่อ `Name` เสมอ):
   - **`fk_items_user`**: Reference Table `users`, จับคู่ `user_id` ไปหา `id`, On Delete เลือก `CASCADE`.
   - **`fk_items_category`**: Reference Table `categories`, จับคู่ `category_id` ไปหา `id`, On Delete เลือก `SET NULL`.
5. กด `Ctrl + S` > **Persist**. *(ถ้าติด Error หน้าต่าง GUI ให้เปิด SQL Editor บน `node-jwt` แล้วรัน 2 บรรทัดนี้แทน)*
```sql
ALTER TABLE items ADD CONSTRAINT fk_items_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE items ADD CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;
```

### 1.5 เติมหมวดหมู่, ตรวจ ER Diagram และเซฟ `database/init.sql`
1. ดับเบิลคลิกตาราง `categories` > แท็บ **Data** > กด `(+)` เพิ่ม 3 แถว: `งานด่วน`, `งานธรรมดา`, `งานพิเศษ` > กด `Ctrl + S`.
2. คลิกขวา `node-jwt` > **Refresh (`F5`)** > ดับเบิลคลิก `node-jwt` > แท็บ **ER Diagram** เพื่อตรวจเส้นเชื่อมครบ 3 ตาราง.
3. สร้างไฟล์ `database/init.sql` ในโปรเจกต์ (สามารถ Export DDL จาก DBeaver หรือใช้สคริปต์ 14 คอลัมน์ตรงกับคู่มือนี้ด้านล่าง):
```sql
CREATE DATABASE IF NOT EXISTS `node-jwt` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `node-jwt`;

CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL
);

CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `username` VARCHAR(255) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(20) NOT NULL DEFAULT 'user1',
  `registered` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS `items` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `user_id` VARCHAR(36) NOT NULL,
  `category_id` INT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_items_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_items_category` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL
);

INSERT IGNORE INTO `categories` (`name`, `description`) VALUES
('งานด่วน', 'รายการเร่งด่วน'),
('งานธรรมดา', 'รายการทั่วไป'),
('งานพิเศษ', 'รายการเฉพาะกิจ');
```

**ส่งขึ้น Git (แยกกิ่ง `backend`):**
```powershell
git checkout -b backend
git add database/init.sql
git commit -m "feat(db): add 3-table schema and seed categories"
git push -u origin backend
```

---

## ด่านที่ 2 Back-end (6 ไฟล์ รวม 197 บรรทัด)

### 2.1 ตั้งค่าแพ็กเกจ Backend
รันคำสั่งในโฟลเดอร์ `backend`:
```powershell
cd backend
npm init -y
npm install express cors mysql2 bcryptjs jsonwebtoken
```
> **ข้อควรระวังวันแข่ง (เกณฑ์ 3.4.2.6)**: ถ้าคณะกรรมการให้ Template Node.js ที่มี `express`, `cors`, `jsonwebtoken` มาแล้ว ให้ลงเพิ่มเฉพาะ `mysql2` กับ `bcryptjs` และใช้ `bcryptjs` แทน `bcrypt` เสมอเพื่อไม่ให้ติดปัญหาคอมไพล์ C++ บน Windows หรือ Docker Alpine.

### 2.2 สร้างไฟล์ `backend/lib/db.js` (8 บรรทัด)
หน้าที่: สร้าง Connection Pool ต่อฐานข้อมูล MariaDB/MySQL โดยรองรับตัวแปรสภาพแวดล้อมของ Docker
```js
const mysql = require('mysql2/promise')

module.exports = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'node-jwt'
})
```

**ส่งขึ้น Git (รันจากโฟลเดอร์หลัก `my-project`):**
```powershell
git add backend/package*.json backend/lib/db.js
git commit -m "feat(backend): init packages and mysql pool"
git push
```

### 2.3 สร้างไฟล์ `backend/middleware/auth.js` (16 บรรทัด)
หน้าที่: ด่านตรวจบัตรผ่าน JWT Token ก่อนอนุญาตเข้า API ที่ต้องล็อกอิน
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

**ส่งขึ้น Git:**
```powershell
git add backend/middleware/auth.js
git commit -m "feat(backend): add JWT verifyToken middleware"
git push
```

### 2.4 สร้างไฟล์ `backend/routes/auth.js` (46 บรรทัด)
หน้าที่: จัดการสมัครสมาชิก (`bcryptjs`), เข้าสู่ระบบ (ออก JWT อายุ 2 ชม.) และดึงโปรไฟล์ พร้อมคอมเมนต์ระบุ Method/Input ครบถ้วน และใส่ `NOW()` ให้คอลัมน์ `registered` เสมอ
```js
const express = require('express')
const crypto = require('crypto')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../lib/db')
const { verifyToken, JWT_SECRET } = require('../middleware/auth')

const router = express.Router()

// POST /api/register | สมัครสมาชิกใหม่ | Body: { username, password, role }
router.post('/register', async (req, res) => {
  const { username, password, role } = req.body || {}
  if (!username || !password) return res.status(400).json({ status: 'error', message: 'กรุณากรอกข้อมูลให้ครบ', data: null })
  try {
    const [dup] = await db.query('SELECT id FROM users WHERE LOWER(username) = LOWER(?)', [username])
    if (dup.length) return res.status(409).json({ status: 'error', message: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว', data: null })
    const id = crypto.randomUUID()
    const userRole = ['admin', 'user1', 'user2'].includes(role) ? role : 'user1'
    const hash = await bcrypt.hash(password, 10)
    await db.query('INSERT INTO users (id, username, password, role, registered) VALUES (?, ?, ?, ?, NOW())', [id, username, hash, userRole])
    res.status(201).json({ status: 'success', message: 'สมัครสมาชิกสำเร็จ', data: { id, username, role: userRole } })
  } catch { res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในฐานข้อมูล', data: null }) }
})

// POST /api/login | เข้าสู่ระบบและออก JWT Token | Body: { username, password }
router.post('/login', async (req, res) => {
  const { username, password } = req.body || {}
  if (!username || !password) return res.status(400).json({ status: 'error', message: 'กรุณากรอกข้อมูลให้ครบ', data: null })
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username])
    const user = rows[0]
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ status: 'error', message: 'ชื่อผู้ใช้หรือรหัสผ่านผิด', data: null })
    }
    const payload = { userId: user.id, username: user.username, role: user.role }
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' })
    res.json({ status: 'success', message: 'เข้าสู่ระบบสำเร็จ', data: { token, user: payload } })
  } catch { res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในฐานข้อมูล', data: null }) }
})

// GET /api/profile | ดึงข้อมูลผู้ใช้ปัจจุบันจาก Token | Header: Authorization Bearer
router.get('/profile', verifyToken, (req, res) => {
  res.json({ status: 'success', message: 'ยืนยันตัวตนสำเร็จ', data: req.user })
})

module.exports = router
```

**ส่งขึ้น Git:**
```powershell
git add backend/routes/auth.js
git commit -m "feat(backend): add register, login, and profile routes"
git push
```

### 2.5 สร้างไฟล์ `backend/routes/items.js` (99 บรรทัด)
หน้าที่: ดึงหมวดหมู่และทำ CRUD รายการงานครบ 4 Method (`GET`, `POST`, `PUT`, `DELETE`) ด้วยรูปแบบ `if (req.user.role !== 'admin')` ที่จำง่ายเหมือนกันทุกเส้น กันข้อมูลรั่ว บล็อก `user2` ลบด้วย `403` และใส่ `NOW()` ให้ `created_at` เสมอ
```js
const express = require('express')
const crypto = require('crypto')
const db = require('../lib/db')
const { verifyToken } = require('../middleware/auth')

const router = express.Router()

// GET /api/categories | ดึงหมวดหมู่ทั้งหมด | Header: Authorization Bearer
router.get('/categories', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY id')
    res.json({ status: 'success', message: 'ดึงข้อมูลหมวดหมู่สำเร็จ', data: rows })
  } catch {
    res.status(500).json({ status: 'error', message: 'ดึงข้อมูลไม่สำเร็จ', data: null })
  }
})

// GET /api/items | ดึงและค้นหารายการตามสิทธิ์ | Query: ?search=คำค้นหา
router.get('/items', verifyToken, async (req, res) => {
  const kw = '%' + (req.query.search || '').trim() + '%'
  let sql = 'SELECT i.*, u.username AS owner_name, c.name AS category_name FROM items i LEFT JOIN users u ON i.user_id = u.id LEFT JOIN categories c ON i.category_id = c.id WHERE (i.title LIKE ? OR i.description LIKE ?)'
  const params = [kw, kw]
  if (req.user.role !== 'admin') {
    sql += ' AND i.user_id = ?'
    params.push(req.user.userId)
  }
  sql += ' ORDER BY i.created_at DESC'
  try {
    const [rows] = await db.query(sql, params)
    res.json({ status: 'success', message: 'ดึงข้อมูลรายการสำเร็จ', data: rows })
  } catch {
    res.status(500).json({ status: 'error', message: 'ดึงข้อมูลไม่สำเร็จ', data: null })
  }
})

// POST /api/items | เพิ่มรายการใหม่ | Body: { title, description, category_id }
router.post('/items', verifyToken, async (req, res) => {
  const { title, description, category_id } = req.body || {}
  if (!title || !title.trim()) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกหัวข้อ', data: null })
  }
  const id = crypto.randomUUID()
  try {
    await db.query(
      'INSERT INTO items (id, user_id, category_id, title, description, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
      [id, req.user.userId, category_id || null, title.trim(), description || '']
    )
    res.status(201).json({ status: 'success', message: 'บันทึกข้อมูลสำเร็จ', data: { id } })
  } catch {
    res.status(500).json({ status: 'error', message: 'เพิ่มรายการไม่สำเร็จ', data: null })
  }
})

// PUT /api/items/:id | แก้ไขรายการ | Path: id | Body: { title, description, category_id }
router.put('/items/:id', verifyToken, async (req, res) => {
  const { title, description, category_id } = req.body || {}
  if (!title || !title.trim()) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกหัวข้อ', data: null })
  }
  let sql = 'UPDATE items SET title = ?, description = ?, category_id = ? WHERE id = ?'
  const params = [title.trim(), description || '', category_id || null, req.params.id]
  if (req.user.role !== 'admin') {
    sql += ' AND user_id = ?'
    params.push(req.user.userId)
  }
  try {
    const [result] = await db.query(sql, params)
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'ไม่พบรายการหรือไม่มีสิทธิ์', data: null })
    }
    res.json({ status: 'success', message: 'อัปเดตสำเร็จ', data: null })
  } catch {
    res.status(500).json({ status: 'error', message: 'แก้ไขรายการไม่สำเร็จ', data: null })
  }
})

// DELETE /api/items/:id | ลบรายการ (user2 ห้ามลบ) | Path: id
router.delete('/items/:id', verifyToken, async (req, res) => {
  if (req.user.role === 'user2') {
    return res.status(403).json({ status: 'error', message: 'สิทธิ์ user2 ห้ามลบข้อมูล', data: null })
  }
  let sql = 'DELETE FROM items WHERE id = ?'
  const params = [req.params.id]
  if (req.user.role !== 'admin') {
    sql += ' AND user_id = ?'
    params.push(req.user.userId)
  }
  try {
    const [result] = await db.query(sql, params)
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'ไม่พบรายการหรือไม่มีสิทธิ์', data: null })
    }
    res.json({ status: 'success', message: 'ลบรายการสำเร็จ', data: null })
  } catch {
    res.status(500).json({ status: 'error', message: 'ลบรายการไม่สำเร็จ', data: null })
  }
})

module.exports = router
```

**ส่งขึ้น Git:**
```powershell
git add backend/routes/items.js
git commit -m "feat(backend): add categories and role-scoped items CRUD"
git push
```

### 2.6 สร้างไฟล์ `backend/index.js` (22 บรรทัด)
หน้าที่: จุดเริ่มเซิร์ฟเวอร์ Express พร้อมดัก 404 JSON และ Error Middleware 4 พารามิเตอร์สำหรับ `{bad json`
```js
const express = require('express')
const cors = require('cors')
const authRoutes = require('./routes/auth')
const itemRoutes = require('./routes/items')

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())
app.use('/api', authRoutes)
app.use('/api', itemRoutes)

app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'ไม่พบ API เส้นทางนี้', data: null })
})

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ status: 'error', message: 'รูปแบบข้อมูลหรือคำขอไม่ถูกต้อง', data: null })
})

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
```
*(หมายเหตุวันแข่ง: ถ้าโจทย์บังคับใช้ไฟล์ `.env` ให้ลง `npm install dotenv` และเติม `require('dotenv').config()` ที่บรรทัดแรกของไฟล์นี้)*

**ส่งขึ้น Git:**
```powershell
git add backend/index.js
git commit -m "feat(backend): add express entrypoint and JSON error handler"
git push
```

### 2.7 สร้างไฟล์ `backend/Dockerfile` (6 บรรทัด)
หน้าที่: สูตรสร้าง Docker Image ฝั่ง Back-end (เก็บคะแนนข้อ 4.6-15)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY . .
CMD ["node", "index.js"]
```

**ทดสอบด่านที่ 2 แล้วรวมกิ่ง `backend` เข้า `main` (กันโฟลเดอร์ `backend/` หายตอนสลับกิ่ง):**
```powershell
git add backend/Dockerfile
git commit -m "feat(devops): add minimal backend Dockerfile"
git push
cd backend
node index.js
```
เห็นข้อความ `Server running on http://localhost:3000` ให้ปล่อยเปิดทิ้งไว้ แล้วเปิด Terminal อีกบานที่โฟลเดอร์หลัก `my-project` เพื่อ Merge เข้า `main`:
```powershell
git checkout main
git merge backend
git push origin main
```

---

## ด่านที่ 3 Front-end (8 ไฟล์ รวม 305 บรรทัด)

### 3.1 สร้างโปรเจกต์ Vue 3 (เลือกเฉพาะ Router ไม่ใช้ Pinia)
ตรวจเวอร์ชัน Node ก่อนเสมอ:
```powershell
node -v
```
> **ข้อควรระวังวันแข่ง (เกณฑ์ 3.4.2.7)**: ถ้าเครื่องสอบเป็น Node 18 หรือ 20 ให้ใช้ Template Vue.js ที่กรรมการเตรียมให้แล้วนำไฟล์ใน `src/` ด้านล่างไปวางแทนได้เลย. ถ้าเป็น Node 22+ ให้รันคำสั่งด้านล่างที่โฟลเดอร์หลัก `my-project`:
```powershell
git checkout -b frontend
npm create vue@latest frontend
```
เลือกเฉพาะ **Router** (ไม่เอา TypeScript, ไม่เอา Pinia, ไม่เอา ESLint/Prettier). จากนั้นติดตั้งแพ็กเกจ:
```powershell
cd frontend
npm install
```
ลบไฟล์ตัวอย่างใน `frontend/src/` ที่ไม่ใช้ออกแล้วสร้างโฟลเดอร์ `frontend/src/views` กับ `frontend/src/assets` ให้พร้อมก่อนวางโค้ด 8 ไฟล์.

### 3.2 สร้างไฟล์ `frontend/src/App.vue` (4 บรรทัด)
หน้าที่: กรอบหลักสำหรับแสดงหน้าเว็บตามเส้นทางใน Vue Router
```vue
<script setup>
import { RouterView } from 'vue-router'
</script>
<template><RouterView /></template>
```

**ส่งขึ้น Git (รันจากโฟลเดอร์หลัก `my-project`):**
```powershell
git add frontend/src/App.vue
git commit -m "feat(frontend): simplify App.vue root view"
git push -u origin frontend
```

### 3.3 สร้างไฟล์ `frontend/src/assets/main.css` (16 บรรทัด)
หน้าที่: ตกแต่งหน้าจอแบบ Responsive ใช้เฉพาะชื่อสีมาตรฐาน CSS (ไม่มีรหัสสี Hex ให้ต้องจำ)
```css
* { box-sizing: border-box; font-family: system-ui, sans-serif; }
body { margin: 0; background: whitesmoke; color: darkslategray; }
.container { max-width: 1000px; width: 92%; margin: 20px auto; }
.auth-box { max-width: 380px; width: 92%; margin: 60px auto; }
.card { background: white; padding: 16px; border-radius: 8px; border: 1px solid lightgray; margin-bottom: 12px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.between { justify-content: space-between; }
.input { width: 100%; padding: 8px; border: 1px solid silver; border-radius: 6px; margin-bottom: 8px; }
.btn { padding: 8px 12px; border: none; border-radius: 6px; background: royalblue; color: white; font-weight: 600; cursor: pointer; }
.btn-red { background: crimson; } .btn-green { background: seagreen; } .btn-gray { background: gray; }
.alert { padding: 8px 12px; border-radius: 6px; background: mistyrose; color: darkred; margin-bottom: 10px; }
.alert-ok { background: honeydew; color: darkgreen; border: 1px solid seagreen; }
.role-admin { background: navy; color: white; } .role-user1 { border-left: 5px solid royalblue; } .role-user2 { border-left: 5px solid seagreen; }
.table-wrap { overflow-x: auto; } table { width: 100%; border-collapse: collapse; }
th, td { padding: 8px; border-bottom: 1px solid lightgray; text-align: left; } th { background: whitesmoke; }
@media (max-width: 640px) { .row { flex-direction: column; align-items: stretch; } }
```

**ส่งขึ้น Git:**
```powershell
git add frontend/src/assets/main.css
git commit -m "feat(frontend): add responsive named-color stylesheet"
git push
```

### 3.4 สร้างไฟล์ `frontend/src/main.js` (6 บรรทัด)
หน้าที่: จุดเริ่มแอป Vue 3 ผูก Router และ CSS โดยไม่ต้องตั้ง Pinia
```js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './assets/main.css'

createApp(App).use(router).mount('#app')
```

**ส่งขึ้น Git:**
```powershell
git add frontend/src/main.js
git commit -m "feat(frontend): bootstrap app with router and styles"
git push
```

### 3.5 สร้างไฟล์ `frontend/src/api.js` (14 บรรทัด)
หน้าที่: ตัวกลางเรียก Backend API แนบ JWT Token อัตโนมัติ และแปลง Error ทั้งกรณีปิดเซิร์ฟเวอร์และข้อความจาก Backend
```js
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export async function api(path, options = {}) {
  const token = localStorage.getItem('token')
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (token) headers.Authorization = `Bearer ${token}`
  const body = options.body ? JSON.stringify(options.body) : undefined
  let res
  try { res = await fetch(API_URL + path, { ...options, headers, body }) }
  catch { throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Backend ได้') }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.message || `เกิดข้อผิดพลาด (${res.status})`)
  return data
}
```

**ส่งขึ้น Git:**
```powershell
git add frontend/src/api.js
git commit -m "feat(frontend): add fetch API helper with JWT and offline catch"
git push
```

### 3.6 สร้างไฟล์ `frontend/src/router/index.js` (31 บรรทัด)
หน้าที่: แยกเส้นทาง 3 สิทธิ์ (`/admin`, `/officer`, `/staff`), มีเส้นทาง `/` ชัดเจนกันจอขาว และมี `getUser()` กัน JSON พังใน `localStorage`
```js
import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'

const getUser = () => { try { return JSON.parse(localStorage.getItem('user') || '{}') } catch { return {} } }
const home = (role) => (role === 'admin' ? '/admin' : role === 'user2' ? '/staff' : '/officer')

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: LoginView },
    { path: '/register', component: RegisterView },
    { path: '/admin', component: DashboardView, meta: { auth: true, role: 'admin' } },
    { path: '/officer', component: DashboardView, meta: { auth: true, role: 'user1' } },
    { path: '/staff', component: DashboardView, meta: { auth: true, role: 'user2' } },
    { path: '/', component: DashboardView, meta: { auth: true } },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

router.beforeEach((to) => {
  const token = localStorage.getItem('token')
  const role = getUser()?.role || 'user1'
  if (to.path === '/') return token ? home(role) : '/login'
  if (to.meta.auth && !token) return '/login'
  if ((to.path === '/login' || to.path === '/register') && token) return home(role)
  if (to.meta.role && to.meta.role !== role) return home(role)
})

export default router
```

**ส่งขึ้น Git:**
```powershell
git add frontend/src/router/index.js
git commit -m "feat(frontend): add role-based routes and navigation guard"
git push
```

### 3.7 สร้างไฟล์ `frontend/src/views/LoginView.vue` (36 บรรทัด)
หน้าที่: หน้าเข้าสู่ระบบ ตรวจช่องว่างก่อนยิง API (`novalidate`) และเก็บ Token กับข้อมูลผู้ใช้ลง `localStorage`
```vue
<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { api } from '../api'

const router = useRouter()
const username = ref('')
const password = ref('')
const err = ref('')

async function submit() {
  err.value = ''
  if (!username.value.trim() || !password.value) { err.value = 'กรุณากรอกข้อมูลให้ครบ'; return }
  try {
    const res = await api('/login', { method: 'POST', body: { username: username.value.trim(), password: password.value } })
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    router.push('/')
  } catch (e) { err.value = e.message }
}
</script>

<template>
  <div class="auth-box">
    <form class="card" novalidate @submit.prevent="submit">
      <h2 style="text-align: center; margin-top: 0">เข้าสู่ระบบ</h2>
      <label>ชื่อผู้ใช้</label>
      <input v-model="username" class="input" placeholder="กรอกชื่อผู้ใช้" />
      <label>รหัสผ่าน</label>
      <input v-model="password" class="input" type="password" placeholder="กรอกรหัสผ่าน" />
      <div v-if="err" class="alert">{{ err }}</div>
      <button type="submit" class="btn" style="width: 100%">เข้าสู่ระบบ</button>
      <p style="text-align: center; margin-bottom: 0">ยังไม่มีบัญชี? <RouterLink to="/register">สมัครสมาชิก</RouterLink></p>
    </form>
  </div>
</template>
```

**ส่งขึ้น Git:**
```powershell
git add frontend/src/views/LoginView.vue
git commit -m "feat(frontend): add login view with client-side validation"
git push
```

### 3.8 สร้างไฟล์ `frontend/src/views/RegisterView.vue` (45 บรรทัด)
หน้าที่: หน้าสมัครสมาชิกพร้อมเลือกสิทธิ์ 3 ระดับ ตรวจเงื่อนไข 3 ข้อก่อนส่ง และขึ้นป้ายเขียวเมื่อสำเร็จ
```vue
<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '../api'

const f = ref({ username: '', password: '', confirm: '', role: 'user1' })
const ok = ref('')
const err = ref('')

async function submit() {
  ok.value = ''; err.value = ''
  if (f.value.username.trim().length < 3) { err.value = 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร'; return }
  if (f.value.password.length < 4) { err.value = 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร'; return }
  if (f.value.password !== f.value.confirm) { err.value = 'รหัสผ่านไม่ตรงกัน'; return }
  try {
    const res = await api('/register', { method: 'POST', body: { username: f.value.username.trim(), password: f.value.password, role: f.value.role } })
    ok.value = res.message
    f.value = { username: '', password: '', confirm: '', role: f.value.role }
  } catch (e) { err.value = e.message }
}
</script>

<template>
  <div class="auth-box">
    <form class="card" novalidate @submit.prevent="submit">
      <h2 style="text-align: center; margin-top: 0">สมัครสมาชิก</h2>
      <label>ชื่อผู้ใช้</label>
      <input v-model="f.username" class="input" placeholder="อย่างน้อย 3 ตัวอักษร" />
      <label>รหัสผ่าน</label>
      <input v-model="f.password" class="input" type="password" placeholder="อย่างน้อย 4 ตัวอักษร" />
      <label>ยืนยันรหัสผ่าน</label>
      <input v-model="f.confirm" class="input" type="password" placeholder="กรอกอีกครั้ง" />
      <label>สิทธิ์ผู้ใช้</label>
      <select v-model="f.role" class="input">
        <option value="user1">Officer (user1)</option>
        <option value="user2">Staff (user2)</option>
        <option value="admin">Admin</option>
      </select>
      <div v-if="ok" class="alert alert-ok">{{ ok }}</div>
      <div v-if="err" class="alert">{{ err }}</div>
      <button type="submit" class="btn" style="width: 100%">สมัครสมาชิก</button>
      <p style="text-align: center; margin-bottom: 0">มีบัญชีแล้ว? <RouterLink to="/login">เข้าสู่ระบบ</RouterLink></p>
    </form>
  </div>
</template>
```

**ส่งขึ้น Git:**
```powershell
git add frontend/src/views/RegisterView.vue
git commit -m "feat(frontend): add register view with role selector"
git push
```

### 3.9 สร้างไฟล์ `frontend/src/views/DashboardView.vue` (153 บรรทัด)
หน้าที่: หน้าหลักใช้ร่วมกันทั้ง 3 สิทธิ์ เขียนแบบแยกตัวแปร `ref` และ `if / else` ตรงไปตรงมาไม่มีท่าลัด มีฟอร์มเพิ่ม/แก้ไข, ค้นหา, ตาราง 4 คอลัมน์, ซ่อนปุ่มลบของ `user2`, ยืนยันก่อนลบ และล้างป้ายเขียวเก่าเมื่อโหลดพลาด

> **ลำดับพิมพ์และรันเช็ก 3 รอบ (ไม่ต้องท่องทีเดียวทั้งหน้า)**
> - **รอบที่ 1 แสดงผลก่อน (~25 บรรทัด)**: พิมพ์แถบหัวเว็บ ตาราง `v-for="item in items"` ฟังก์ชัน `load()` และ `logout()` แล้วเปิดเบราว์เซอร์ดูให้ขึ้นตารางก่อน
> - **รอบที่ 2 เติมเพิ่มและลบ**: วางฟอร์ม 3 ช่อง (`title`, `catId`, `desc`) เชื่อม `POST /items` และใส่ปุ่มลบเชื่อม `DELETE /items/` พร้อม `confirm()`
> - **รอบที่ 3 เติมแก้ไขและค้นหา**: เติมตัวแปร `editId` เพิ่ม `if (editId.value)` สำหรับ `PUT` ใน `save()` และเติมช่อง `search` หน้าตาราง

```vue
<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { api } from '../api'

const router = useRouter()
const user = ref({})
const cats = ref([])
const items = ref([])

const editId = ref('')
const title = ref('')
const desc = ref('')
const catId = ref('')
const search = ref('')
const msg = ref('')
const err = ref('')

// ล้างค่าในฟอร์มหลังบันทึกหรือกดยกเลิก
function clearForm() {
  editId.value = ''
  title.value = ''
  desc.value = ''
  catId.value = ''
}

// 1. โหลดและค้นหารายการ
async function load() {
  err.value = ''
  try {
    const res = await api('/items?search=' + search.value.trim())
    items.value = res.data
  } catch (e) {
    msg.value = ''
    err.value = e.message
  }
}

// 2. กดปุ่มแก้ไข เอาค่าเดิมลงช่องกรอก
function edit(item) {
  editId.value = item.id
  title.value = item.title
  desc.value = item.description || ''
  catId.value = item.category_id || ''
}

// 3. กดปุ่มบันทึก มี editId คือแก้ไข ไม่มีคือเพิ่มใหม่
async function save() {
  msg.value = ''
  err.value = ''
  if (!title.value.trim()) {
    err.value = 'กรุณากรอกหัวข้อ'
    return
  }
  const body = { title: title.value, description: desc.value, category_id: catId.value }
  try {
    let res
    if (editId.value) {
      res = await api('/items/' + editId.value, { method: 'PUT', body })
    } else {
      res = await api('/items', { method: 'POST', body })
    }
    msg.value = res.message
    clearForm()
    await load()
  } catch (e) {
    err.value = e.message
  }
}

// 4. กดปุ่มลบ ถามยืนยันก่อนลบ
async function del(item) {
  if (!confirm('ยืนยันการลบ "' + item.title + '"?')) return
  msg.value = ''
  err.value = ''
  try {
    const res = await api('/items/' + item.id, { method: 'DELETE' })
    msg.value = res.message
    await load()
  } catch (e) {
    err.value = e.message
  }
}

// 5. กดออกจากระบบ
function logout() {
  localStorage.clear()
  router.push('/login')
}

onMounted(async () => {
  try {
    user.value = (await api('/profile')).data
    cats.value = (await api('/categories')).data
    await load()
  } catch (e) {
    err.value = e.message
  }
})
</script>

<template>
  <div class="container">
    <!-- กล่อง 1 หัวเว็บ -->
    <div class="card row between" :class="'role-' + (user.role || 'user1')">
      <b>{{ user.role }} | {{ user.username }}</b>
      <button class="btn btn-red" @click="logout">ออกจากระบบ</button>
    </div>

    <!-- กล่อง 2 แจ้งเตือน -->
    <div v-if="msg" class="alert alert-ok">{{ msg }}</div>
    <div v-if="err" class="alert">{{ err }}</div>

    <!-- กล่อง 3 ฟอร์มเพิ่มและแก้ไข -->
    <form class="card" novalidate @submit.prevent="save">
      <input v-model="title" class="input" placeholder="หัวข้อ *" />
      <select v-model="catId" class="input">
        <option value="">-- หมวดหมู่ --</option>
        <option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
      <input v-model="desc" class="input" placeholder="รายละเอียด" />
      <div class="row">
        <button type="submit" class="btn btn-green">{{ editId ? 'อัปเดต' : 'บันทึก' }}</button>
        <button v-if="editId" type="button" class="btn btn-gray" @click="clearForm">ยกเลิก</button>
      </div>
    </form>

    <!-- กล่อง 4 ค้นหาและตาราง -->
    <div class="card">
      <div class="row">
        <input v-model="search" class="input" placeholder="ค้นหา..." @keyup.enter="load" />
        <button class="btn btn-gray" @click="load">ค้นหา</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>หมวดหมู่</th><th>หัวข้อ</th><th>เจ้าของ</th><th>จัดการ</th></tr></thead>
          <tbody>
            <tr v-if="!items.length"><td colspan="4" style="text-align: center; color: gray">ไม่พบข้อมูล</td></tr>
            <tr v-for="item in items" :key="item.id">
              <td>{{ item.category_name || '-' }}</td>
              <td><b>{{ item.title }}</b><br /><small style="color: gray">{{ item.description }}</small></td>
              <td>{{ item.owner_name }}</td>
              <td>
                <button class="btn btn-gray" @click="edit(item)">แก้ไข</button>
                <button v-if="user.role !== 'user2'" class="btn btn-red" @click="del(item)">ลบ</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
```

**ทดสอบด่านที่ 3 และรวมกิ่ง `frontend` เข้า `main`:**
```powershell
git add frontend/src/views/DashboardView.vue frontend/index.html frontend/package*.json frontend/vite.config.*
git commit -m "feat(frontend): add role-scoped dashboard CRUD view"
git push
cd frontend
npm run build
npm run dev
```
เปิด `http://localhost:5173` ทดลองสมัคร 3 บัญชี (`admin01`, `off01`, `staff01`) แล้วรวมกิ่ง `frontend` เข้า `main`:
```powershell
git checkout main
git merge frontend
git push origin main
```

---

## ด่านที่ 4 เอกสาร แผนภาพ และเช็กก่อนเรียกกรรมการ (เก็บอีก 17 คะแนน)

### 4.1 แม่แบบ `README.md` สำหรับเก็บข้อ 4.4 เต็ม (5 คะแนน)
คัดลอกไปวางเป็น `README.md` ที่โฟลเดอร์หลัก `my-project` (ทุกเส้นทางตรงกับโค้ด 14 ไฟล์จริงทุกตัวอักษร):

| Method | Endpoint | สิทธิ์ / Input | สถานะ |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/register` | Public / Body `{ username, password, role }` | `201`, `400`, `409` |
| `POST` | `/api/login` | Public / Body `{ username, password }` | `200`, `400`, `401` |
| `GET` | `/api/profile` | Bearer Token | `200`, `401` |
| `GET` | `/api/categories` | Bearer Token | `200`, `401` |
| `GET` | `/api/items` | Bearer Token / Query `?search=...` | `200`, `401` |
| `POST` | `/api/items` | Bearer Token / Body `{ title, description, category_id }` | `201`, `400`, `401` |
| `PUT` | `/api/items/:id` | Bearer Token / Path `id`, Body | `200`, `400`, `401`, `404` |
| `DELETE` | `/api/items/:id` | Bearer Token (`user2` โดน `403`) / Path `id` | `200`, `401`, `403`, `404` |

**ตัวอย่าง Response JSON มาตรฐานที่ระบบส่งกลับจริง:**
```json
{ "status": "success", "message": "เข้าสู่ระบบสำเร็จ", "data": { "token": "<JWT>", "user": { "userId": "...", "username": "off01", "role": "user1" } } }
```
```json
{ "status": "error", "message": "Token ไม่ถูกต้องหรือหมดอายุ", "data": null }
```
```json
{ "status": "error", "message": "สิทธิ์ user2 ห้ามลบข้อมูล", "data": null }
```
```json
{ "status": "error", "message": "ไม่พบรายการหรือไม่มีสิทธิ์", "data": null }
```

**แนวทางความปลอดภัยของ API:** เข้ารหัสรหัสผ่านทางเดียวด้วย `bcryptjs` (cost 10), เซ็น JWT อายุ 2 ชั่วโมง (`exp`), ป้องกัน SQL Injection ด้วย `?` Parameterized Query และตรวจ `role` กับ `user_id` ที่ฝั่ง Back-end ทุกเส้นทาง.

### 4.2 รายการแผนภาพ Draw.io ทั้ง 11 หน้า (11 คะแนน)
- [ ] **ข้อ 4.1 (5 คะแนน)** ไฟล์ `docs/diagrams/4.1-flows-and-usecase.drawio` มีครบ 5 แท็บ ได้แก่ Login Flow, Admin Flow, User1 (Officer) Flow, User2 (Staff) Flow และ Usecase Diagram. *(วาดให้ตรงกับสิทธิ์จริงที่แยกดูเฉพาะของตนเองสำหรับ User1/User2)*
- [ ] **ข้อ 4.2 (1 คะแนน)** ไฟล์ `docs/diagrams/4.2-class-diagram.drawio` มี 3 คลาส (`users`, `categories`, `items`) ชื่อฟิลด์ตรงกับตารางจริงทั้ง 14 คอลัมน์.
- [ ] **ข้อ 4.3 (5 คะแนน)** ไฟล์ `docs/diagrams/4.3-ui-wireframes.drawio` มี 5 แท็บ ได้แก่ Login Screen, Main Dashboard, Admin Screen, Officer Screen และ Staff Screen.

**ส่งขึ้น Git:**
```powershell
git add README.md docs/diagrams
git commit -m "docs(design): add API docs and Draw.io diagrams"
git push origin main
```

### 4.3 ย้ำเรื่อง Git Branch Strategy ของทีม (ข้อ 4.6-18 = 1 คะแนน)
กรรมการจะตรวจหน้า Branches & Graph บน GitLab หรือรันคำสั่ง `git shortlog -sn --all`. ดังนั้นในวันจริง **ต้องให้สมาชิกแต่ละคน Commit บนกิ่งหน้าที่ของตัวเองแล้ว Merge เข้า `main`** (ห้ามทำคนเดียวบน `main` ทั้งหมด).

```powershell
git log --oneline --graph -n 10
git shortlog -sn --all
```

### 4.4 เช็กลิสต์ 5 ข้อสุดท้ายก่อนเรียกกรรมการ
- [ ] **แยกสิทธิ์จริง**: ล็อกอิน `off01` แล้วค้นหาหัวข้องานของ `admin01` ต้องไม่โผล่มา.
- [ ] **JSON พังไม่ล่ม**: ยิง `POST /api/login` ด้วย `{bad json` ต้องได้ `400` JSON ไม่มี `<html` และไม่มี Stack Trace.
- [ ] **บล็อก `user2` ลบจริง**: ใช้ Token ของ `staff01` ยิง `DELETE /api/items/:id` ต้องได้ `403`.
- [ ] **ปิด Backend หน้าไม่ขาว**: ปิด `node index.js` แล้วกดค้นหาบนหน้าเว็บ ต้องขึ้นกล่องแดง `ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Backend ได้` โดยไม่มีป้ายเขียวค้าง.
- [ ] **Responsive 3 ขนาด**: เปิด DevTools Device Toolbar ทดสอบ `1280x800`, `768x1024` และ `375x812` ต้องไม่มีแถบเลื่อนแนวนอนล้นจอ.

---

## ผลทดสอบจริงครบ 24 ข้อที่ผ่านแล้ว

ทดสอบแบบแยกสภาพแวดล้อมทั้งหมดด้วย MariaDB ชั่วคราว (`node-jwt-ultra-test`), Express พอร์ต `3100` และ Vite Preview พอร์ต `4173` โดยไม่กระทบฐานข้อมูลหรือโปรเจกต์หลัก ผลผ่านครบ **24 / 24 ข้อ** ในรอบเดียว:

| ข้อ | หมวด | รายการที่ทดสอบ | ผลลัพธ์ |
| :---: | :--- | :--- | :---: |
| 1 | Setup | สร้างฐานข้อมูลชั่วคราว 3 ตารางตรงตาม `database/init.sql` (`registered` ไม่มี default) | PASS |
| 2 | Setup | เปิดเซิร์ฟเวอร์ Express (`node index.js`) บนพอร์ตแยก `3100` | PASS |
| 3 | API 1 | สมัครสมาชิก 3 สิทธิ์ (`admin01`, `off01`, `staff01`) ได้ `201` และเก็บรหัสผ่านเป็น `bcrypt` hash | PASS |
| 4 | API 2 | สมัครชื่อซ้ำไม่สนตัวพิมพ์ (`ADMIN01`) ได้ `409` และข้อมูลไม่ครบได้ `400` | PASS |
| 5 | API 3 | ยิง JSON พัง `{bad json` ได้ `400` JSON ไม่มี `<html` และไม่หลุด Stack Trace | PASS |
| 6 | API 4 | เรียกเส้นทางที่ไม่มีจริง `GET /api/nope` ได้ `404` JSON | PASS |
| 7 | API 5 | ไม่แนบ Token หรือ Token ปลอมเรียก `GET /api/items` ได้ `401` JSON | PASS |
| 8 | API 6 | ล็อกอินรหัสผ่านผิดได้ `401` JSON และไม่คืน Token | PASS |
| 9 | API 7 | ล็อกอินถูกทั้ง 3 บัญชีได้ `200` และ JWT มี `userId`, `username`, `role`, `exp` ครบ | PASS |
| 10 | API 8 | `GET /api/categories` ส่งกลับครบ 3 หมวดหมู่ | PASS |
| 11 | API 9 | `POST /api/items` หัวข้อว่างได้ `400` และสร้างข้อมูลครบ 3 แถวลงฐานข้อมูลจริง | PASS |
| 12 | API 10 | `GET /api/items` และ `?search=` แยกสิทธิ์ตาม `user_id` (admin เห็น 3, off01 เห็น 1, ค้นหาของ admin ได้ 0) | PASS |
| 13 | API 11 | `PUT /api/items/:id` เจ้าของแก้ได้ `200`, แก้ของคนอื่นได้ `404`, admin แก้ของ `staff01` ได้ `200` | PASS |
| 14 | API 12 | `DELETE /api/items/:id` บล็อก `user2` ได้ `403`, คนอื่นได้ `404`, ลบซ้ำได้ `404`, เจ้าของ/admin ได้ `200` | PASS |
| 15 | Build | `vite build` ด้วย `VITE_API_URL=http://localhost:3100/api` สำเร็จ | PASS |
| 16 | Build | เปิด `vite preview` บนพอร์ต `4173` สำเร็จ | PASS |
| 17 | UI 1 | เปิด `/` เด้งเข้า `/login` สะอาดไม่วนลูป | PASS |
| 18 | UI 2 | กดส่งฟอร์มว่าง `/login` และผิดกฎ `/register` แสดง error โดยยิง `0` Network Request | PASS |
| 19 | UI 3 | สมัคร `uiadm`, `uioff`, `uistf` ผ่านหน้า `/register` แสดงป้ายเขียว `.alert-ok` | PASS |
| 20 | UI 4 | ล็อกอินรหัสผิดแสดงข้อความภาษาไทยจาก Backend จริง | PASS |
| 21 | UI 5 | Flow `uioff` (`/officer`, กันข้าม `/admin`, validate `0` req, เพิ่ม, แก้ไข, ค้นหา, ยกเลิกลบ และยืนยันลบ) | PASS |
| 22 | UI 6 | Flow `uistf` (`/staff`, เห็นเฉพาะงานตนเอง, เพิ่มงานได้ และมีปุ่มลบ `0` ปุ่ม) | PASS |
| 23 | UI 7 | Flow `uiadm` (`/admin`, เห็นและแก้งาน `uistf` ได้ และไม่ล้นแนวนอนทั้ง `1280x800`, `768x1024`, `375x812`) | PASS |
| 24 | UI 8 | ปิด Backend แล้วกดค้นหาแสดงข้อความไทยไม่หน้าขาว ไม่มีป้ายเขียวค้าง และ `0` uncaught page error | PASS |
