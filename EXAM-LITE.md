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

2. สร้างไฟล์ `.gitignore` ในโฟลเดอร์หลัก `my-project` แล้วใส่ 3 บรรทัดนี้ *(กันเผลอส่งโฟลเดอร์ใหญ่หรือความลับขึ้น Git)*:
```text
node_modules/
.env
frontend/dist/
```
3. เริ่มต้น Git ที่โฟลเดอร์หลัก `my-project` *(คำสั่ง `git` ทุกกล่องถัดจากนี้ให้รันจาก Terminal ที่เปิดอยู่ที่โฟลเดอร์หลัก `my-project`)*:
```powershell
git init
git branch -M main
git add .gitignore
git commit -m "chore(init): add gitignore"
# ถ้าผูกกับ GitHub/GitLab แล้ว ให้เอาเครื่องหมาย # ออกแล้วใส่ URL ของทีม
# git remote add origin <URL_REPO>
# git push -u origin main
```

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
   - **ตัวที่ 3**: Name `description`, Type `TEXT`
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
   - **`last_login`**: Type `DATETIME` (ปล่อย NULL)
3. คลิกขวาที่แถว `id` > **Create New Constraint** > **Primary Key** > **OK**.
4. กด **Save (`Ctrl + S`)** > กด **Persist**.

### 1.5 สร้างตารางที่ 3 `items` (รายการงาน) และผูก Foreign Key
1. คลิกขวาที่ **Tables** > **Create New Table** > ตั้งชื่อ: `items`.
2. คลิกขวาเพิ่มคอลัมน์ทีละตัว:
   - **`id`**: Type `VARCHAR`, Length `36`, ติ๊ก **Not Null**
   - **`user_id`**: Type `VARCHAR`, Length `36`, ติ๊ก **Not Null**
   - **`category_id`**: Type `INT` (ปล่อย NULL ได้ เผื่อผู้ใช้ไม่เลือกหมวดหมู่)
   - **`title`**: Type `VARCHAR`, Length `255`, ติ๊ก **Not Null**
   - **`description`**: Type `TEXT`
   - **`file_path`**: Type `VARCHAR`, Length `255`
   - **`completed`**: Type `TINYINT`, Default Value ใส่ `0`
   - **`created_at`**: Type `DATETIME`, Default Value ใส่ `CURRENT_TIMESTAMP`
3. คลิกขวาที่แถว `id` > **Create New Constraint** > **Primary Key** > **OK**.
4. **ผูกเส้นเชื่อมตาราง (Foreign Keys) ในหน้าต่าง DBeaver** *(เพื่อบอกฐานข้อมูลว่างานแต่ละชิ้นเป็นของใครและอยู่หมวดหมู่ไหน)*:
   - ดูเมนูย่อยด้านซ้ายมือ (ใต้ `Columns` และ `Constraints`) แล้วคลิกคำว่า **`Foreign Keys`**.
   - **เส้นที่ 1 (`user_id` ไปหา `users.id` — ถ้าลบผู้ใช้ งานจะถูกลบตามไปด้วย)**:
     1. คลิกขวาพื้นที่ว่างตรงกลาง เลือก **`Create New Foreign Key`**.
     2. ช่อง **`Reference Table`** ด้านบนสุด เลือก **`users`**.
     3. ในตาราง **`Columns`** ตรงกลาง ให้ติ๊กถูกหน้าแถว **`id`** แล้วคลิกช่อง **`Column`** ด้านซ้ายของแถวนั้นเลือก **`user_id`**.
     4. ช่อง **`On Delete`** ด้านล่าง เลือก **`CASCADE`** แล้วกด **`OK`**.
     5. กลับมาหน้าตาราง Foreign Keys ถ้าช่อง **`Name`** ว่าง ให้ดับเบิลคลิกพิมพ์ **`fk_items_user`** *(กัน MariaDB ฟ้องชื่อว่างซ้ำ)*.
   - **เส้นที่ 2 (`category_id` ไปหา `categories.id` — ถ้าลบหมวดหมู่ งานจะไม่หาย แค่กลายเป็นว่าง `NULL`)**:
     1. คลิกขวาพื้นที่ว่าง เลือก **`Create New Foreign Key`** อีกรอบ.
     2. ช่อง **`Reference Table`** เลือก **`categories`**.
     3. ในตาราง **`Columns`** ให้ติ๊กถูกหน้าแถว **`id`** แล้วคลิกช่อง **`Column`** ด้านซ้ายเลือก **`category_id`**.
     4. ช่อง **`On Delete`** เลือก **`SET NULL`** แล้วกด **`OK`**.
     5. ดับเบิลคลิกช่อง **`Name`** พิมพ์ **`fk_items_category`**.
5. กด **`Save` (`Ctrl + S`)** ด้านล่างขวา แล้วกด **`Persist`** เพื่อบันทึกลงฐานข้อมูลจริง.
*(ทางลัดสำรอง: ถ้ากดหน้าต่างแล้วติด Error หรือจำจุดคลิกไม่ได้ ให้เปิด SQL Editor บนฐานข้อมูล `node-jwt` แล้วรัน 2 บรรทัดนี้แทนได้เลย)*
```sql
-- เส้นที่ 1: ผูก items.user_id -> users.id (ลบผู้ใช้ ลบงานตาม)
ALTER TABLE items ADD CONSTRAINT fk_items_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
-- เส้นที่ 2: ผูก items.category_id -> categories.id (ลบหมวดหมู่ ตั้งค่าเป็นว่าง NULL)
ALTER TABLE items ADD CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL;
```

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

**ส่งขึ้น Git (รันจากโฟลเดอร์หลัก `my-project`):**
```powershell
git checkout -b backend
git add database/init.sql
git commit -m "feat(db): add database schema and seed categories"
git push -u origin backend
```

---

## ด่านที่ 2 สร้างระบบ Backend (Node.js + Express)

### 2.1 สร้างโฟลเดอร์และติดตั้งแพ็กเกจ
เปิด Terminal ใน VS Code แล้วพิมพ์ทีละคำสั่ง:
```powershell
mkdir backend
cd backend
mkdir lib, middleware, routes, uploads, tests
npm init -y
npm install express cors mysql2 bcryptjs jsonwebtoken multer
npm install -D vitest supertest
```

> **กันพลาดวันแข่ง (ข้อ 3.4.2.6)**: ถ้าเครื่องแข่งมี Template Node.js (`express`, `cors`, `dotenv`, `jsonwebtoken`, `multer`) มาให้แล้ว ให้ลงเพิ่มแค่ `mysql2`, `bcryptjs`, `vitest`, `supertest` ในช่วงเปิดเน็ต 2 ชม. แรก (ใช้ `bcryptjs` แทน `bcrypt` เพราะเป็น JS ล้วน ไม่ติดปัญหาคอมไพล์ C++ บน Windows หรือ Docker Alpine)

เปิดไฟล์ `backend/package.json` แล้วแก้ส่วน `"scripts"` ให้มี 3 คำสั่งนี้:
```json
  "scripts": {
    "start": "node index.js",
    "dev": "node index.js",
    "test": "vitest run"
  },
```

**ส่งขึ้น Git:**
```powershell
git add backend/package.json backend/package-lock.json
git commit -m "chore(backend): init express project and install packages"
git push
```

### 2.2 สร้างไฟล์ `backend/lib/db.js`
**หน้าที่**: สร้างตัวเชื่อมต่อไปยังฐานข้อมูล MariaDB/MySQL
```js
// ใช้ไลบรารี mysql2 แบบ Promise เพื่อรองรับ async/await และทำงานร่วมกับ MariaDB/MySQL ได้
const mysql = require('mysql2/promise')

// สร้าง Connection Pool เปิดสายเชื่อมต่อรอไว้ รองรับผู้ใช้พร้อมกันหลายคนโดยไม่ต้องต่อสายใหม่ทุกครั้ง
// ใช้ process.env เพื่อสลับค่าได้ระหว่างรันในเครื่อง (localhost) กับรันใน Docker Compose (ชื่อ service เช่น db)
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'node-jwt'
})

// ส่งออกตัวเชื่อมฐานข้อมูลให้ไฟล์ Route อื่นนำไปเรียก db.query(...)
module.exports = db
```

**ส่งขึ้น Git:**
```powershell
git add backend/lib/db.js
git commit -m "feat(backend): add MariaDB connection pool"
git push
```

### 2.3 สร้างไฟล์ `backend/middleware/auth.js`
**หน้าที่**: ด่านตรวจบัตรผ่าน JWT Token ก่อนอนุญาตให้เข้า API
```js
// โหลดไลบรารี jsonwebtoken สำหรับตรวจสอบลายเซ็นและวันหมดอายุของ JWT Token
const jwt = require('jsonwebtoken')

// รหัสลับสำหรับเซ็นและตรวจ Token (วันจริงหรือใน Docker ควรกำหนดผ่านตัวแปรสภาพแวดล้อม JWT_SECRET)
const JWT_SECRET = process.env.JWT_SECRET || 'secret123'

// Middleware ด่านตรวจบัตรผ่านก่อนอนุญาตให้เข้าถึง API ที่ต้องยืนยันตัวตน
function verifyToken(req, res, next) {
  // อ่าน Header Authorization รูปแบบ "Bearer <token>" แล้วตัดแยกเอาเฉพาะตัว Token
  const authHeader = req.headers.authorization
  const token = authHeader && authHeader.split(' ')[1]

  // หากไม่พบ Token ส่งกลับ 401 Unauthorized ทันทีและไม่ให้ผ่านไปทำงานต่อ
  if (!token) {
    return res.status(401).json({ status: 'error', message: 'กรุณาเข้าสู่ระบบ', data: null })
  }

  try {
    // ตรวจสอบความถูกต้องและวันหมดอายุของ Token แล้วเก็บข้อมูลผู้ใช้ (userId, username, role) ไว้ใน req.user
    req.user = jwt.verify(token, JWT_SECRET)
    // ผ่านด่านแล้ว ส่งต่อไปยัง Route Handler ตัวถัดไป
    next()
  } catch {
    // Token ถูกแก้ไขหรือไม่ถูกต้อง หรือหมดอายุ ส่งกลับ 401 Unauthorized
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

### 2.4 สร้างไฟล์ `backend/routes/auth.js`
**หน้าที่**: API สำหรับสมัครสมาชิก (`register`), เข้าสู่ระบบ (`login`), และดึงข้อมูลผู้ใช้ (`profile`)
```js
// โมดูลจัดการระบบสมาชิก: สมัครสมาชิก (register), เข้าสู่ระบบ (login), และดูข้อมูลโปรไฟล์ (profile)
const express = require('express')
const crypto = require('crypto')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const db = require('../lib/db')
const { verifyToken, JWT_SECRET } = require('../middleware/auth')

// สร้าง Express Router แยกชุดเส้นทางสำหรับงานยืนยันตัวตน
const router = express.Router()

/**
 * สมัครสมาชิกใหม่
 * POST /api/register
 * สิทธิ์: ไม่ต้องแนบ Token
 * Input (Body): { username, password, role }
 * Status: 201 สำเร็จ | 400 กรอกไม่ครบ | 409 ชื่อผู้ใช้ซ้ำ | 500 ฐานข้อมูลผิดพลาด
 */
router.post('/register', async (req, res) => {
  // รับค่าจาก JSON Body และตรวจไม่ให้ชื่อผู้ใช้หรือรหัสผ่านว่าง
  const { username, password, role } = req.body
  if (!username || !password) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกข้อมูลให้ครบ', data: null })
  }

  try {
    // ตรวจชื่อผู้ใช้ซ้ำแบบไม่สนตัวพิมพ์เล็ก/ใหญ่ โดยใช้ ? เพื่อป้องกัน SQL Injection
    const [existing] = await db.query('SELECT id FROM users WHERE LOWER(username) = LOWER(?)', [username])
    if (existing.length > 0) {
      return res.status(409).json({ status: 'error', message: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว', data: null })
    }

    // สร้างรหัส UUID ไม่ซ้ำ และจำกัดค่า role ให้อยู่เฉพาะ 3 ระดับที่ระบบรองรับ (ค่าเริ่มต้นเป็น user1)
    const id = crypto.randomUUID()
    const userRole = ['admin', 'user1', 'user2'].includes(role) ? role : 'user1'
    // เข้ารหัสรหัสผ่านทางเดียวด้วย bcrypt (cost 10) เพื่อไม่เก็บรหัสผ่านจริงลงฐานข้อมูล
    const hashedPassword = await bcrypt.hash(password, 10)

    // บันทึกผู้ใช้ใหม่ลงตาราง users พร้อมเวลาที่สมัคร (NOW())
    await db.query(
      'INSERT INTO users (id, username, password, role, registered) VALUES (?, ?, ?, ?, NOW())',
      [id, username, hashedPassword, userRole]
    )

    // ส่งกลับ 201 Created โดยไม่ส่งฟิลด์ password กลับไปเพื่อความปลอดภัย
    res.status(201).json({ status: 'success', message: 'สมัครสมาชิกสำเร็จ', data: { id, username, role: userRole } })
  } catch {
    res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในฐานข้อมูล', data: null })
  }
})

/**
 * เข้าสู่ระบบและออก JWT Token
 * POST /api/login
 * สิทธิ์: ไม่ต้องแนบ Token
 * Input (Body): { username, password }
 * Status: 200 สำเร็จ | 400 กรอกไม่ครบ | 401 ชื่อผู้ใช้หรือรหัสผ่านผิด | 500 ฐานข้อมูลผิดพลาด
 */
router.post('/login', async (req, res) => {
  // ตรวจค่าว่างก่อนนำไปค้นหาในฐานข้อมูล
  const { username, password } = req.body
  if (!username || !password) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกข้อมูลให้ครบ', data: null })
  }

  try {
    // ค้นหาข้อมูลผู้ใช้ตาม username
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username])
    const user = rows[0]

    // หากไม่พบผู้ใช้หรือรหัสผ่านไม่ตรงกับค่าแฮช bcrypt ให้ปฏิเสธด้วย 401 Unauthorized
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ status: 'error', message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', data: null })
    }

    // สร้างข้อมูลที่จะฝังใน Token (Payload) แล้วเซ็นเป็น JWT ที่มีอายุ 2 ชั่วโมง
    const payload = { userId: user.id, username: user.username, role: user.role }
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' })
    // อัปเดตเวลาเข้าสู่ระบบล่าสุดลงตาราง users
    await db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id])

    // ส่ง Token และข้อมูลผู้ใช้พื้นฐานกลับให้ Frontend นำไปเก็บใน Pinia/localStorage
    res.json({
      status: 'success',
      message: 'เข้าสู่ระบบสำเร็จ',
      data: { token, user: { id: user.id, username: user.username, role: user.role } }
    })
  } catch {
    res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในฐานข้อมูล', data: null })
  }
})

/**
 * ดึงข้อมูลผู้ใช้งานปัจจุบันจาก Token
 * GET /api/profile
 * สิทธิ์: ต้องแนบ Header Authorization Bearer <token>
 * Status: 200 สำเร็จ | 401 Token ไม่ถูกต้องหรือหมดอายุ
 */
router.get('/profile', verifyToken, (req, res) => {
  // ค่า req.user ถูกถอดรหัสและแนบมาจาก Middleware verifyToken เรียบร้อยแล้ว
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

### 2.5 สร้างไฟล์ `backend/routes/items.js`
**หน้าที่**: API ดึงหมวดหมู่, ค้นหางาน, เพิ่มงานพร้อมแนบไฟล์, แก้ไขงาน, และลบงาน (แยกสิทธิ์ 3 ระดับ)
```js
// โมดูลจัดการหมวดหมู่และรายการงาน (CRUD, ค้นหา, กรอง, อัปโหลดไฟล์แนบ, และตรวจสิทธิ์ 3 ระดับ)
const express = require('express')
const crypto = require('crypto')
const path = require('path')
const multer = require('multer')
const db = require('../lib/db')
const { verifyToken } = require('../middleware/auth')

const router = express.Router()

// ตั้งค่า Multer ให้บันทึกไฟล์แนบลงโฟลเดอร์ uploads/ และเปลี่ยนชื่อเป็นเวลา (timestamp) + นามสกุลเดิมกันชื่อซ้ำ
const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
})
const upload = multer({ storage })

/**
 * ดึงรายการหมวดหมู่ทั้งหมดสำหรับใส่ตัวเลือก Dropdown และตัวกรอง
 * GET /api/categories
 * สิทธิ์: ต้องแนบ Header Authorization Bearer <token>
 * Status: 200 สำเร็จ | 401 ไม่มี/Token ผิด | 500 ฐานข้อมูลผิดพลาด
 */
router.get('/categories', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY id ASC')
    res.json({ status: 'success', message: 'ดึงข้อมูลหมวดหมู่สำเร็จ', data: rows })
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถดึงข้อมูลหมวดหมู่ได้', data: null })
  }
})

/**
 * ดึงรายการงานทั้งหมด (ทุกคนเห็นงานร่วมกัน) พร้อมค้นหาและกรองหมวดหมู่
 * GET /api/items
 * สิทธิ์: ต้องแนบ Header Authorization Bearer <token>
 * Input (Query): ?search=...&category_id=...
 * Status: 200 สำเร็จ | 401 ไม่มี/Token ผิด | 500 ฐานข้อมูลผิดพลาด
 */
router.get('/items', verifyToken, async (req, res) => {
  // รับค่าคำค้นหาและหมวดหมู่จาก Query String แล้วสร้างเงื่อนไข WHERE แบบยืดหยุ่น
  const { search, category_id } = req.query
  const where = []
  const params = []

  // ถ้ามีการค้นหา ให้จับคู่ทั้งหัวข้อ (title) และรายละเอียด (description) ด้วย ? กัน SQL Injection
  if (search && search.trim()) {
    const kw = `%${search.trim()}%`
    where.push('(i.title LIKE ? OR i.description LIKE ?)')
    params.push(kw, kw)
  }

  // ถ้าเลือกหมวดหมู่ ให้กรองตาม category_id
  if (category_id && category_id.trim()) {
    where.push('i.category_id = ?')
    params.push(category_id.trim())
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
  // ใช้ LEFT JOIN เพื่อดึงชื่อเจ้าของ (owner_name) และชื่อหมวดหมู่ (category_name) แม้บางงานไม่ได้เลือกหมวด (NULL) ก็ยังแสดงครบ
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

/**
 * เพิ่มรายการงานใหม่พร้อมอัปโหลดไฟล์แนบ (ถ้ามี)
 * POST /api/items
 * สิทธิ์: ต้องแนบ Header Authorization Bearer <token>
 * Input (Body multipart/form-data): title, description, category_id, file
 * Status: 201 สำเร็จ | 400 ไม่มีหัวข้อ | 401 ไม่มี/Token ผิด | 500 ฐานข้อมูลผิดพลาด
 */
router.post('/items', verifyToken, upload.single('file'), async (req, res) => {
  // upload.single('file') อ่านไฟล์ชื่อช่อง 'file' และแปลงฟิลด์ข้อความเข้า req.body ให้พร้อมใช้งาน
  const { title, description, category_id } = req.body
  if (!title || !title.trim()) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกหัวข้อรายการ', data: null })
  }

  // สร้างรหัส UUID ของงาน และเก็บเฉพาะพาธไฟล์ลงฐานข้อมูลเพื่อให้ DB ไม่บวม
  const id = crypto.randomUUID()
  const filePath = req.file ? `/uploads/${req.file.filename}` : null

  try {
    // บันทึกงานโดยผูก user_id จาก req.user.userId (ไม่เชื่อค่าที่ส่งมาจากฝั่งผู้ใช้)
    await db.query(
      'INSERT INTO items (id, user_id, category_id, title, description, file_path, completed, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, NOW())',
      [id, req.user.userId, category_id || null, title.trim(), description || '', filePath]
    )
    res.status(201).json({ status: 'success', message: 'บันทึกข้อมูลสำเร็จ', data: { id, file_path: filePath } })
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถเพิ่มรายการได้', data: null })
  }
})

/**
 * แก้ไขข้อมูลรายการงานและเปลี่ยนไฟล์แนบ (admin แก้ได้ทุกงาน ส่วน user1/user2 แก้ได้เฉพาะงานตนเอง)
 * PUT /api/items/:id
 * สิทธิ์: ต้องแนบ Header Authorization Bearer <token>
 * Input (Path): id | (Body multipart/form-data): title, description, category_id, completed, file
 * Status: 200 สำเร็จ | 400 ไม่มีหัวข้อ | 401 ไม่มี/Token ผิด | 404 ไม่พบหรือไม่มีสิทธิ์ | 500 ฐานข้อมูลผิดพลาด
 */
router.put('/items/:id', verifyToken, upload.single('file'), async (req, res) => {
  const { title, description, category_id, completed } = req.body
  if (!title || !title.trim()) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกหัวข้อรายการ', data: null })
  }

  // แปลงค่า completed ที่มาจาก FormData (มักเป็นข้อความ 'true'/'false') เป็น 1 หรือ 0 สำหรับคอลัมน์ TINYINT
  const completedVal = ['true', true, '1', 1].includes(completed) ? 1 : 0
  const params = [title.trim(), description || '', category_id || null, completedVal]
  // อัปเดต file_path เฉพาะกรณีที่ผู้ใช้อัปโหลดไฟล์ใหม่เข้ามา เพื่อไม่ลบไฟล์เดิมทิ้ง
  const fileSql = req.file ? ', file_path = ?' : ''
  if (req.file) {
    params.push(`/uploads/${req.file.filename}`)
  }

  // ถ้าไม่ใช่ admin บังคับต่อท้าย SQL ด้วย AND user_id = ? เพื่อป้องกันการแอบแก้ของผู้อื่น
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
    // affectedRows === 0 แปลว่าไม่พบรหัสรายการนี้หรือผู้ใช้ไม่ใช่เจ้าของ
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'ไม่พบรายการหรือไม่มีสิทธิ์แก้ไข', data: null })
    }
    res.json({ status: 'success', message: 'อัปเดตรายการสำเร็จ', data: null })
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถแก้ไขรายการได้', data: null })
  }
})

/**
 * ลบรายการงาน (admin ลบได้ทุกงาน, user1 ลบได้เฉพาะงานตนเอง, user2 ถูกบล็อกด้วย 403)
 * DELETE /api/items/:id
 * สิทธิ์: ต้องแนบ Header Authorization Bearer <token>
 * Input (Path): id
 * Status: 200 สำเร็จ | 401 ไม่มี/Token ผิด | 403 สิทธิ์ user2 ห้ามลบ | 404 ไม่พบหรือไม่มีสิทธิ์ | 500 ฐานข้อมูลผิดพลาด
 */
router.delete('/items/:id', verifyToken, async (req, res) => {
  // บล็อกสิทธิ์ user2 (Staff) ที่ฝั่ง Backend โดยตรง ไม่พึ่งแค่การซ่อนปุ่มที่หน้าเว็บ
  if (req.user.role === 'user2') {
    return res.status(403).json({ status: 'error', message: 'สิทธิ์ user2 ไม่อนุญาตให้ลบข้อมูล', data: null })
  }

  // admin ลบได้ทุกรายการ ส่วน user1 ลบได้เฉพาะรายการที่ user_id ตรงกับตนเอง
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

**ส่งขึ้น Git:**
```powershell
git add backend/routes/items.js
git commit -m "feat(backend): add categories and items CRUD upload routes"
git push
```

### 2.6 สร้างไฟล์ `backend/index.js`
**หน้าที่**: ไฟล์หลักสำหรับเปิดเซิร์ฟเวอร์ Express บนพอร์ต `3000`
```js
// ไฟล์เริ่มต้นของเซิร์ฟเวอร์ Backend (Express)
const express = require('express')
const cors = require('cors')
const path = require('path')
const authRoutes = require('./routes/auth')
const itemRoutes = require('./routes/items')

const app = express()
const PORT = 3000

// อนุญาตให้ Frontend คนละพอร์ต (เช่น localhost:5173) เรียกใช้งาน API ได้
app.use(cors())
// แปลง Request Body รูปแบบ JSON ให้เป็นออบเจกต์ req.body อัตโนมัติ
app.use(express.json())
// เปิดให้เบราว์เซอร์เปิดดูไฟล์ที่อัปโหลดไว้ผ่าน URL เช่น /uploads/xxx.png
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// ผูกกลุ่มเส้นทาง API ทั้งหมดไว้ใต้ prefix /api
app.use('/api', authRoutes)
app.use('/api', itemRoutes)

// ดักเส้นทาง API ที่ไม่มีอยู่จริงและส่งคำตอบ JSON 404 ในรูปแบบมาตรฐานเดียวกัน
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'ไม่พบ API เส้นทางนี้', data: null })
})

// เปิดพอร์ตเฉพาะเมื่อสั่งรันไฟล์นี้ตรงๆ (node index.js) เพื่อให้ Supertest import app ไปทดสอบได้โดยไม่ชนพอร์ต
if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
}

module.exports = app
```

*(ถ้าวันแข่งโจทย์บังคับตั้งค่าผ่านไฟล์ `.env` ให้เพิ่ม `require('dotenv').config()` ที่บรรทัดแรกสุดของ `backend/index.js` เพื่อดึงค่าจาก `.env` เข้า `process.env` อัตโนมัติ)*

**ส่งขึ้น Git:**
```powershell
git add backend/index.js
git commit -m "feat(backend): add Express entrypoint and route mounting"
git push
```

### เช็กผลด่านที่ 2 (ต้องผ่านก่อนไปด่านที่ 3)
ในโฟลเดอร์ `backend` พิมพ์:
```powershell
npm start
```
**ผลที่ต้องเห็น**: `Server running on http://localhost:3000` (เปิดหน้าต่าง Terminal นี้ทิ้งไว้เลยครับ)

**ส่งขึ้น Git (จบด่านที่ 2 รวมกิ่ง `backend` เข้า `main` ก่อนเริ่ม Frontend):**
```powershell
# รวมเข้า main เพื่อไม่ให้โฟลเดอร์ backend หายตอนแยกไปทำกิ่ง frontend
git checkout main
git merge backend
git push origin main
```

---

## ด่านที่ 3 สร้างระบบ Frontend (Vue 3 + Pinia + Router)

### 3.1 สร้างโปรเจกต์ Frontend ด้วยคำสั่งสำเร็จรูป
เปิด Terminal **ช่องใหม่** ที่โฟลเดอร์หลัก `my-project` แล้วพิมพ์:
```powershell
npm create vue@latest frontend
```
เมื่อระบบถามตัวเลือก ให้ตอบ: TypeScript `No`, JSX `No`, **Vue Router `Yes`**, **Pinia `Yes`**, Vitest `No`, End-to-End Testing `No` (หรือ `Playwright`), ESLint/Prettier `No`.
*(ถ้าเจอ `create-vue` เวอร์ชันใหม่ ให้กด `Space` เลือก **`Router`** กับ **`Pinia`** แล้วกด `Enter`, หน้า `Select experimental features` กด `Enter` ข้ามได้เลย และถ้าถาม `Skip all example code and start with a blank Vue project?` ให้เลือก **`Yes`**)*

> **กันพลาดวันแข่ง (ข้อ 3.4.2.5 / 3.4.2.7)**: เช็ก `node -v` ก่อนเริ่ม ถ้าเครื่องแข่งใช้ Node 18 หรือ 20 ให้ใช้ Template Vue.js ที่กรรมการเตรียมไว้ให้แล้ววางโค้ดใน `src/` ของเราทับแทน เพื่อไม่ให้ติด Error เวอร์ชัน Vite ใหม่ที่บังคับ Node 22+

จากนั้นเข้าไปลงแพ็กเกจ:
```powershell
cd frontend
npm install
```

**ส่งขึ้น Git (รันจากโฟลเดอร์หลัก `my-project`):**
```powershell
git checkout -b frontend
git add frontend/package.json frontend/package-lock.json frontend/vite.config.js
git commit -m "chore(frontend): scaffold Vue 3 project with Router and Pinia"
git push -u origin frontend
```

### 3.2 ปรับไฟล์เริ่มต้น 3 ไฟล์ให้สะอาด
1. เปิด `frontend/index.html` แก้ `<title>Vite App</title>` เป็น `<title>ระบบบริหารจัดการงาน</title>`.
2. เปิด `frontend/src/App.vue` ลบของเดิมทั้งหมด แล้วใส่แค่ 6 บรรทัดนี้:
```vue
<script setup>
// RouterView คือพื้นที่วางหน้าเว็บที่เปลี่ยนไปตาม URL ปัจจุบัน (Login, Register, Dashboard)
import { RouterView } from 'vue-router'
</script>

<template>
  <!-- แสดงคอมโพเนนต์ของเส้นทางที่ Vue Router จับคู่ได้ -->
  <RouterView />
</template>
```
3. เปิด `frontend/src/main.js` ตรวจให้แน่ใจว่ามีบรรทัด `import './assets/main.css'` อยู่ด้านบน:
```js
// ไฟล์เริ่มต้นฝั่ง Frontend: สร้างแอป Vue 3 และติดตั้ง Pinia, Vue Router พร้อมสไตล์หลัก
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/main.css'

// ผูกแอป Vue เข้ากับแท็ก <div id="app"> ในไฟล์ index.html
createApp(App).use(createPinia()).use(router).mount('#app')
```

**ส่งขึ้น Git:**
```powershell
git add frontend/index.html frontend/src/App.vue frontend/src/main.js
git commit -m "chore(frontend): clean up entry files"
git push
```

### 3.3 สร้าง/แก้ไข `frontend/src/assets/main.css`
**หน้าที่**: ตกแต่งหน้าเว็บให้สวยและยืดหดตามจอมือถือ/คอมพิวเตอร์ (Responsive) *(ถ้าเลือกโปรเจกต์เปล่าแล้วไม่มีโฟลเดอร์ `src/assets/` หรือ `src/views/` ให้สร้างโฟลเดอร์ขึ้นมาก่อน)*
```css
/* ตั้งค่าพื้นฐานให้คำนวณขนาดกล่องรวมขอบ/padding และใช้ฟอนต์ระบบที่อ่านง่าย */
* { box-sizing: border-box; font-family: system-ui, sans-serif; }
body { margin: 0; background: whitesmoke; color: darkslategray; }

/* โครงสร้างหน้าหลัก กล่องเข้าสู่ระบบ/สมัคร และการ์ดเนื้อหา */
.container { max-width: 1100px; width: 92%; margin: 20px auto; }
.auth-box { max-width: 400px; width: 92%; margin: 60px auto; }
.card { background: white; padding: 18px; border-radius: 10px; border: 1px solid lightgray; margin-bottom: 14px; }

/* แถบสรุปสถิติ 3 ช่องและการจัดเรียงแบบยืดหยุ่น (Responsive) */
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.stats .card { text-align: center; font-size: 14px; }
.stats b { display: block; font-size: 22px; margin-top: 4px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.between { justify-content: space-between; }
/* เมื่อจอกว้างไม่เกิน 640px (มือถือ) ให้เรียงฟอร์มและสถิติเป็นแนวตั้งเต็มความกว้าง */
@media (max-width: 640px) { .row { flex-direction: column; align-items: stretch; } .stats { grid-template-columns: 1fr; } }

/* ฟอร์มกรอกข้อมูลและปุ่มสีต่างๆ */
.input { width: 100%; padding: 8px 10px; border: 1px solid silver; border-radius: 6px; margin-bottom: 10px; }
.btn { padding: 8px 14px; border: none; border-radius: 6px; background: royalblue; color: white; font-weight: 600; cursor: pointer; }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-red { background: crimson; } .btn-green { background: seagreen; } .btn-gray { background: gray; }

/* กล่องข้อความแจ้งเตือน แถบแจ้งสิทธิ์ และป้ายสีสถานะ/หมวดหมู่ */
.alert { padding: 10px 12px; border-radius: 6px; background: mistyrose; color: darkred; margin-bottom: 12px; }
.alert-ok { background: honeydew; color: darkgreen; border: 1px solid seagreen; }
.notice { padding: 10px 12px; border-radius: 6px; background: aliceblue; color: navy; border: 1px solid royalblue; margin-bottom: 12px; font-size: 13px; }
.badge { padding: 3px 9px; border-radius: 99px; font-size: 12px; font-weight: 600; }
.badge-cat { background: lightcyan; color: navy; } .badge-done { background: lightgreen; color: darkgreen; } .badge-wait { background: wheat; color: brown; }

/* ธีมสีแถบหัวเว็บแยกตามระดับสิทธิ์ผู้ใช้ */
.role-admin { background: navy; color: white; }
.role-user1 { border-left: 5px solid royalblue; } .role-user2 { border-left: 5px solid seagreen; }

/* ตารางข้อมูลที่เลื่อนแนวนอนได้บนจอแคบ */
.table-wrap { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; }
th, td { padding: 9px; border-bottom: 1px solid lightgray; text-align: left; font-size: 14px; }
th { background: whitesmoke; }
```

**ส่งขึ้น Git:**
```powershell
git add frontend/src/assets/main.css
git commit -m "style(frontend): add responsive base stylesheet"
git push
```

### 3.4 สร้างไฟล์ `frontend/src/api.js`
**หน้าที่**: ตัวกลางยิงคำขอไปหา Backend พร้อมแนบ Token และแปลรหัส Error เป็นภาษาไทยให้อัตโนมัติ
```js
// ที่อยู่พื้นฐานของ Backend API
const API_URL = 'http://localhost:3000/api'

// ตารางแปลรหัสสถานะ HTTP เป็นข้อความภาษาไทยที่ผู้ใช้เข้าใจง่าย (สำรองกรณี Backend ไม่ได้ส่ง message)
const STATUS_MESSAGES = {
  400: 'ข้อมูลที่ส่งไม่ถูกต้อง',
  401: 'กรุณาเข้าสู่ระบบใหม่อีกครั้ง',
  403: 'คุณไม่มีสิทธิ์ใช้งานส่วนนี้',
  404: 'ไม่พบข้อมูลที่ต้องการ',
  409: 'ข้อมูลนี้มีอยู่ในระบบแล้ว',
  500: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์'
}

// ฟังก์ชันกลางสำหรับเรียก Backend API ทุกเส้นทางในแอป
export async function api(path, options = {}) {
  // ดึง JWT Token จาก localStorage แล้วแนบใน Header Authorization อัตโนมัติ
  const token = localStorage.getItem('token')
  const headers = { ...options.headers }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  // ถ้า body ไม่ใช่ FormData (อัปโหลดไฟล์) ให้แปลงเป็น JSON และตั้ง Content-Type อัตโนมัติ
  // ถ้าเป็น FormData ต้องปล่อยให้เบราว์เซอร์ตั้ง boundary ของ multipart เอง
  let body = options.body
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(API_URL + path, { ...options, headers, body })
  } catch {
    // ดักกรณีเชื่อมต่อเซิร์ฟเวอร์ไม่ได้ (เช่น ยังไม่ได้เปิด Backend หรือเน็ตหลุด)
    throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Backend ได้')
  }

  // แปลงคำตอบเป็น JSON อย่างปลอดภัย (กันพังกรณีเซิร์ฟเวอร์ตอบกลับไม่ใช่ JSON)
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    // เลือกข้อความจาก Backend ก่อน หากไม่มีให้แปลจากตาราง STATUS_MESSAGES
    throw new Error(data?.message || STATUS_MESSAGES[res.status] || `เกิดข้อผิดพลาด (${res.status})`)
  }
  return data
}
```

**ส่งขึ้น Git:**
```powershell
git add frontend/src/api.js
git commit -m "feat(frontend): add API helper with status error mapping"
git push
```

### 3.5 สร้างไฟล์ `frontend/src/stores/auth.js`
**หน้าที่**: เก็บ Token และข้อมูลผู้ใช้ส่วนกลางด้วย Pinia + `localStorage`
```js
// Pinia Store ส่วนกลางสำหรับเก็บสถานะการเข้าสู่ระบบ (Token และข้อมูลผู้ใช้) ให้ทุกหน้าใช้ร่วมกัน
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { api } from '../api'

export const useAuthStore = defineStore('auth', () => {
  // โหลดค่าตั้งต้นจาก localStorage เพื่อไม่ให้หลุดล็อกอินเมื่อกดรีเฟรชหน้าเว็บ
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  // ค่าที่คำนวณอัตโนมัติ: ล็อกอินอยู่หรือไม่ และสิทธิ์ผู้ใช้ปัจจุบันคืออะไร
  const isAuthenticated = computed(() => !!token.value)
  const userRole = computed(() => user.value?.role || 'user1')

  // เข้าสู่ระบบ แล้วบันทึก Token และข้อมูลผู้ใช้ทั้งใน State และ localStorage
  async function login(username, password) {
    const res = await api('/login', { method: 'POST', body: { username, password } })
    token.value = res.data.token
    user.value = res.data.user
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
  }

  // ส่งคำขอสมัครสมาชิกใหม่ไปยัง Backend
  function register(username, password, role = 'user1') {
    return api('/register', { method: 'POST', body: { username, password, role } })
  }

  // ออกจากระบบโดยล้างข้อมูลทั้งใน State และ localStorage
  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, isAuthenticated, userRole, login, register, logout }
})
```

**ส่งขึ้น Git:**
```powershell
git add frontend/src/stores/auth.js
git commit -m "feat(frontend): add Pinia auth store"
git push
```

### 3.6 แก้ไขไฟล์ `frontend/src/router/index.js`
**หน้าที่**: แยกหน้าจอ 3 เส้นทาง (`/admin`, `/officer`, `/staff`) และป้องกันคนแอบเข้าหน้าข้ามสิทธิ์
```js
// ตัวกำหนดเส้นทางหน้าเว็บ (Vue Router) และด่านตรวจสิทธิ์ก่อนเปลี่ยนหน้า (Navigation Guard)
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'

// แปลงระดับสิทธิ์ผู้ใช้เป็นเส้นทางหน้าหลักของสิทธิ์นั้น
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
    // แยกเส้นทาง 3 ระดับสิทธิ์ โดยระบุ meta.role ให้ Navigation Guard ตรวจสอบ
    { path: '/admin', component: DashboardView, meta: { requiresAuth: true, role: 'admin' } },
    { path: '/officer', component: DashboardView, meta: { requiresAuth: true, role: 'user1' } },
    { path: '/staff', component: DashboardView, meta: { requiresAuth: true, role: 'user2' } },
    // ต้องมีเส้นทาง '/' ชัดเจนก่อน catch-all เพื่อป้องกัน infinite redirect (จอขาว)
    { path: '/', component: DashboardView, meta: { requiresAuth: true } },
    // เส้นทางที่ไม่ตรงกับหน้าใดเลย ให้ส่งกลับหน้าแรก '/'
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})

// ทำงานก่อนเข้าสู่ทุกหน้า เพื่อตรวจสอบการล็อกอินและสิทธิ์การเข้าถึง URL
router.beforeEach((to) => {
  const auth = useAuthStore()

  // เปิดหน้าแรก '/': ถ้าล็อกอินแล้วส่งไปหน้าตามสิทธิ์ ถ้ายังไม่ล็อกอินส่งไป /login
  if (to.path === '/') {
    return auth.isAuthenticated ? homeByRole(auth.userRole) : '/login'
  }
  // หน้าที่ต้องล็อกอิน แต่ยังไม่มี Token ให้ส่งกลับหน้า /login
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return '/login'
  }
  // ถ้าล็อกอินอยู่แล้ว ไม่ให้เปิดหน้า /login หรือ /register ซ้ำ
  if ((to.name === 'Login' || to.name === 'Register') && auth.isAuthenticated) {
    return homeByRole(auth.userRole)
  }
  // ถ้าผู้ใช้พยายามเข้า URL ของสิทธิ์อื่น ให้ดีดกลับไปยังหน้าประจำสิทธิ์ของตนเอง
  if (to.meta.role && to.meta.role !== auth.userRole) {
    return homeByRole(auth.userRole)
  }
})

export default router
```

**ส่งขึ้น Git:**
```powershell
git add frontend/src/router/index.js
git commit -m "feat(frontend): add role-based routes and navigation guard"
git push
```

### 3.7 สร้างไฟล์ `frontend/src/views/LoginView.vue`
**หน้าที่**: หน้าจอเข้าสู่ระบบ
```vue
<script setup>
// หน้าจอเข้าสู่ระบบ (Login)
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

// ตัวแปรผูกกับช่องกรอกชื่อผู้ใช้ รหัสผ่าน และข้อความแจ้งเตือนข้อผิดพลาด
const username = ref('')
const password = ref('')
const errorMessage = ref('')

const authStore = useAuthStore()
const router = useRouter()

// จัดการเมื่อผู้ใช้กดปุ่มเข้าสู่ระบบ
async function handleLogin() {
  errorMessage.value = ''
  // ตรวจสอบข้อมูลเบื้องต้นที่ฝั่ง Frontend ก่อนส่งคำขอไปยัง Backend
  if (!username.value.trim() || !password.value) {
    errorMessage.value = 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน'
    return
  }

  try {
    // เรียก API ล็อกอินผ่าน Pinia Store แล้วส่งไป '/' เพื่อให้ Router แยกตามสิทธิ์ให้อัตโนมัติ
    await authStore.login(username.value.trim(), password.value)
    router.push('/')
  } catch (err) {
    errorMessage.value = err.message
  }
}
</script>

<template>
  <!-- กล่องฟอร์มเข้าสู่ระบบจัดกึ่งกลางหน้าจอ -->
  <div class="auth-box">
    <div class="card">
      <h2 style="text-align: center; margin-top: 0">TaskOps | เข้าสู่ระบบ</h2>
      <!-- .prevent ป้องกันเบราว์เซอร์รีเฟรชหน้าเว็บตอนกด Submit -->
      <form @submit.prevent="handleLogin">
        <label>ชื่อผู้ใช้</label>
        <input id="username" v-model="username" class="input" placeholder="กรอกชื่อผู้ใช้" />

        <label>รหัสผ่าน</label>
        <input id="password" v-model="password" class="input" type="password" placeholder="กรอกรหัสผ่าน" />

        <!-- แสดงกล่องแจ้งเตือนเฉพาะเมื่อมีข้อความผิดพลาด -->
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

**ส่งขึ้น Git:**
```powershell
git add frontend/src/views/LoginView.vue
git commit -m "feat(frontend): add Login view"
git push
```

### 3.8 สร้างไฟล์ `frontend/src/views/RegisterView.vue`
**หน้าที่**: หน้าจอสมัครสมาชิกพร้อม Validate และตัวเลือกสิทธิ์ 3 ระดับ
```vue
<script setup>
// หน้าจอสมัครสมาชิก (Register) พร้อมเลือกสิทธิ์ผู้ใช้ 3 ระดับ
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

// รวมค่าทั้งหมดในฟอร์มไว้ในออบเจกต์เดียวเพื่ออ่านและตรวจสอบง่าย
const form = ref({
  username: '',
  password: '',
  confirm: '',
  role: 'user1'
})
const errorMessage = ref('')

const authStore = useAuthStore()
const router = useRouter()

// ตรวจสอบข้อมูลในฟอร์มก่อนเรียก API สมัครสมาชิก
async function handleRegister() {
  errorMessage.value = ''
  // กฎที่ 1: ชื่อผู้ใช้ยาวอย่างน้อย 3 ตัวอักษร
  if (form.value.username.trim().length < 3) {
    errorMessage.value = 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร'
    return
  }
  // กฎที่ 2: รหัสผ่านยาวอย่างน้อย 4 ตัวอักษร
  if (form.value.password.length < 4) {
    errorMessage.value = 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร'
    return
  }
  // กฎที่ 3: รหัสผ่านและยืนยันรหัสผ่านต้องตรงกัน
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
  <!-- กล่องฟอร์มสมัครสมาชิกจัดกึ่งกลางหน้าจอ -->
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

        <!-- เลือกระดับสิทธิ์ผู้ใช้ (ค่าเริ่มต้น user1) -->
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

**ส่งขึ้น Git:**
```powershell
git add frontend/src/views/RegisterView.vue
git commit -m "feat(frontend): add Register view with role selection"
git push
```

### 3.9 สร้างไฟล์ `frontend/src/views/DashboardView.vue`
**หน้าที่**: หน้าหลักจัดการข้อมูล (เพิ่ม + แนบไฟล์ + ค้นหา + กรองหมวดหมู่ + แก้ไข + ลบ + แบ่งหน้า + แยกหน้าตา 3 สิทธิ์) — ใช้ฟอร์มเดียวทั้งเพิ่มและแก้ไข ถ้า `form.id` มีค่าแปลว่ากำลังแก้ไข
```vue
<script setup>
// หน้าหลักจัดการรายการงาน (Dashboard): ใช้ร่วมกันทั้ง /admin, /officer, /staff โดยปรับปุ่มและสีตามสิทธิ์
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { api } from '../api'

const authStore = useAuthStore()
const router = useRouter()

// ข้อมูลหลักที่ดึงมาจาก Backend และข้อความแจ้งเตือนผลลัพธ์
const profile = ref(null)
const categories = ref([])
const items = ref([])
const okMessage = ref('')
const errorMessage = ref('')

// ตัวแปรสำหรับค้นหา กรองหมวดหมู่ และแบ่งหน้า (หน้าละ 5 รายการ)
const search = ref('')
const filterCat = ref('')
const page = ref(1)
const pageSize = 5

// ใช้ฟอร์มเดียวกันทั้งเพิ่มและแก้ไข: ถ้า form.id เป็น null คือเพิ่มใหม่ ถ้ามีค่าคือแก้ไขรายการนั้น
const emptyForm = () => ({ id: null, title: '', description: '', category_id: '', completed: false, file: null })
const form = ref(emptyForm())
const showForm = ref(false)
// ตารางแปลงรหัสสิทธิ์เป็นชื่อหัวข้อภาษาไทยบนแถบหัวเว็บ
const roleMap = { admin: 'ผู้ดูแลระบบ (ADMIN)', user1: 'เจ้าหน้าที่ (OFFICER)', user2: 'พนักงาน (STAFF)' }

// คำนวณจำนวนหน้าทั้งหมดและรายการเฉพาะหน้าปัจจุบันอัตโนมัติ
const totalPages = computed(() => Math.max(1, Math.ceil(items.value.length / pageSize)))
const pagedItems = computed(() => items.value.slice((page.value - 1) * pageSize, page.value * pageSize))

// ตรวจสิทธิ์การจัดการแต่ละแถว: admin จัดการได้หมด ส่วน user1/user2 จัดการได้เฉพาะงานที่ตนเองสร้าง
function canManage(item) {
  return profile.value?.role === 'admin' || item.user_id === profile.value?.userId
}

// แปลงออบเจกต์ฟอร์มเป็น FormData เพื่อรองรับการส่งไฟล์แนบ (multipart/form-data)
function toFormData(obj) {
  const fd = new FormData()
  for (const [key, val] of Object.entries(obj)) {
    if (val !== null && val !== undefined) fd.append(key, val)
  }
  return fd
}

// ดึงรายการงานจาก Backend ตามคำค้นหาและหมวดหมู่ที่เลือก แล้วรีเซ็ตกลับหน้า 1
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

// โหลดข้อมูลโปรไฟล์ หมวดหมู่ และรายการงานทันทีเมื่อเปิดหน้านี้ขึ้นมา
onMounted(async () => {
  try {
    profile.value = (await api('/profile')).data
    categories.value = (await api('/categories')).data
    await fetchItems()
  } catch (err) {
    errorMessage.value = err.message
  }
})

// เปิดฟอร์มในโหมดเพิ่มงานใหม่ (ล้างค่าเดิมทั้งหมด)
function openCreate() {
  form.value = emptyForm()
  showForm.value = true
}

// เปิดฟอร์มในโหมดแก้ไขโดยดึงค่าของแถวที่กดมากรอกไว้ล่วงหน้า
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

// ปิดฟอร์มและล้างค่าที่ค้างอยู่
function closeForm() {
  form.value = emptyForm()
  showForm.value = false
}

// บันทึกฟอร์ม: หากมี form.id เรียก PUT เพื่อแก้ไข หากไม่มีเรียก POST เพื่อสร้างใหม่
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

// ลบรายการงานหลังผู้ใช้กดยืนยันในกล่องแจ้งเตือน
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

// ออกจากระบบแล้วกลับไปหน้า Login
function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="container">
    <!-- แถบหัวเว็บเปลี่ยนสีตามระดับสิทธิ์ผู้ใช้ (role-admin / role-user1 / role-user2) -->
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

    <!-- แถบแจ้งข้อจำกัดสิทธิ์สำหรับพนักงานทั่วไป (user2) และกล่องแจ้งเตือนผลลัพธ์ -->
    <div v-if="profile?.role === 'user2'" class="notice">
      สิทธิ์ Staff: ดูได้ทั้งหมด เพิ่มและแก้ไขงานตนเองได้ แต่ลบรายการไม่ได้
    </div>
    <div v-if="okMessage" class="alert alert-ok">{{ okMessage }}</div>
    <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>

    <!-- แถบสรุปสถิติ 3 ช่อง (ทั้งหมด / รอดำเนินการ / เสร็จสิ้นแล้ว) -->
    <div class="stats">
      <div class="card">ทั้งหมด <b>{{ items.length }}</b></div>
      <div class="card">รอดำเนินการ <b>{{ items.filter((i) => !i.completed).length }}</b></div>
      <div class="card">เสร็จสิ้นแล้ว <b>{{ items.filter((i) => i.completed).length }}</b></div>
    </div>

    <!-- ฟอร์มร่วมเพิ่ม/แก้ไขข้อมูล (เปิดแสดงเมื่อกด + เพิ่มงานใหม่ หรือปุ่ม แก้ไข) -->
    <div v-if="showForm" class="card">
      <h3 style="margin-top: 0">{{ form.id ? 'แก้ไขข้อมูล' : 'เพิ่มข้อมูลใหม่' }}</h3>
      <form class="row" @submit.prevent="handleSubmit">
        <input v-model="form.title" class="input" placeholder="หัวข้อรายการ *" style="flex: 2" required />
        <select v-model="form.category_id" class="input" style="flex: 1">
          <option value="">-- เลือกหมวดหมู่ --</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
        <input v-model="form.description" class="input" placeholder="รายละเอียดเพิ่มเติม" style="flex: 2" />
        <!-- ช่องติ๊กสถานะเสร็จสิ้นแสดงเฉพาะตอนแก้ไขรายการ -->
        <label v-if="form.id"><input v-model="form.completed" type="checkbox" /> เสร็จสิ้น</label>
        <!-- ใช้ :key เพื่อรีเซ็ตช่องเลือกไฟล์อัตโนมัติเวลาสลับระหว่างเพิ่มใหม่กับแก้ไขแถวอื่น -->
        <input :key="form.id || 'new'" type="file" @change="(e) => (form.file = e.target.files[0] || null)" />
        <button type="button" class="btn btn-gray" @click="closeForm">ยกเลิก</button>
        <button type="submit" class="btn btn-green">บันทึกข้อมูล</button>
      </form>
    </div>

    <!-- ส่วนค้นหา กรองหมวดหมู่ ตารางรายการ และปุ่มแบ่งหน้า -->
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
            <!-- แสดงข้อความแจ้งเมื่อไม่มีรายการที่ตรงเงื่อนไข -->
            <tr v-if="pagedItems.length === 0">
              <td colspan="6" style="text-align: center; color: gray">ไม่พบข้อมูลรายการ</td>
            </tr>
            <!-- วนลูปแสดงรายการงานในหน้าปัจจุบัน -->
            <tr v-for="item in pagedItems" :key="item.id">
              <td><span class="badge" :class="item.completed ? 'badge-done' : 'badge-wait'">{{ item.completed ? 'เสร็จสิ้น' : 'รอดำเนินการ' }}</span></td>
              <td><span v-if="item.category_name" class="badge badge-cat">{{ item.category_name }}</span><span v-else>-</span></td>
              <td><strong>{{ item.title }}</strong><br /><small style="color: gray">{{ item.description }}</small></td>
              <td><a v-if="item.file_path" :href="`http://localhost:3000${item.file_path}`" target="_blank">เปิดไฟล์</a><span v-else>-</span></td>
              <td>{{ item.owner_name }}</td>
              <td>
                <!-- แสดงปุ่มตามสิทธิ์และความเป็นเจ้าของ (ซ่อนปุ่มลบสำหรับ user2) -->
                <template v-if="canManage(item)">
                  <button class="btn btn-gray" @click="startEdit(item)">แก้ไข</button>
                  <button v-if="profile?.role !== 'user2'" class="btn btn-red" @click="handleDelete(item)">ลบ</button>
                </template>
                <span v-else style="color: gray">ดูได้อย่างเดียว</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- แถบเปลี่ยนหน้า (Pagination) -->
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

**ส่งขึ้น Git:**
```powershell
git add frontend/src/views/DashboardView.vue
git commit -m "feat(frontend): add Dashboard CRUD, filter, upload, and pagination"
git push
```

### เช็กผลด่านที่ 3 (ทดสอบหน้าเว็บจริง)
ในโฟลเดอร์ `frontend` พิมพ์:
```powershell
npm run dev
```
1. เปิดเบราว์เซอร์ไปที่ `http://localhost:5173`.
2. สมัครสมาชิกให้ครบทั้ง 3 สิทธิ์ (`admin`, `user1`, `user2`).
3. ลองล็อกอินแต่ละคนแล้วสังเกต URL ด้านบน (`/admin`, `/officer`, `/staff`) และปุ่มลบของ `user2` ที่ถูกซ่อนไว้.

**ส่งขึ้น Git (จบด่านที่ 3 รวมกิ่ง `frontend` เข้า `main`):**
```powershell
git checkout main
git merge frontend
git push origin main
```

---

## ด่านที่ 4 เขียน Test และ DevOps (Docker + CI/CD)

### 4.1 Unit Test (`backend/tests/unit.test.js`)
```js
// Unit Test ทดสอบ Middleware verifyToken แยกเดี่ยวโดยไม่ต้องเปิดเซิร์ฟเวอร์หรือฐานข้อมูลจริง
import { describe, it, expect, vi } from 'vitest'
const jwt = require('jsonwebtoken')
const { verifyToken, JWT_SECRET } = require('../middleware/auth')

describe('Unit Test: verifyToken', () => {
  // กรณีไม่แนบ Authorization Header ต้องถูกปฏิเสธด้วยรหัส 401
  it('คืนค่า 401 เมื่อไม่มี Token', () => {
    // จำลองออบเจกต์ res ด้วย vi.fn() เพื่อให้เช็กการเรียก res.status(401) ได้
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
    verifyToken({ headers: {} }, res, vi.fn())
    expect(res.status).toHaveBeenCalledWith(401)
  })

  // กรณีแนบ JWT Token ที่เซ็นถูกต้อง ต้องอนุญาตให้ผ่านไปทำงานต่อโดยเรียก next()
  it('เรียก next() เมื่อ Token ถูกต้อง', () => {
    const token = jwt.sign({ userId: '1', role: 'admin' }, JWT_SECRET)
    const req = { headers: { authorization: `Bearer ${token}` } }
    const next = vi.fn()
    verifyToken(req, {}, next)
    expect(next).toHaveBeenCalled()
  })
})
```

**ส่งขึ้น Git (รันจากโฟลเดอร์หลัก `my-project`):**
```powershell
git checkout backend
git merge main
git add backend/tests/unit.test.js
git commit -m "test(backend): add JWT middleware unit tests"
git push
```

### 4.2 Integration Test (`backend/tests/integration.test.js`)
```js
// Integration Test ใช้ Supertest จำลองยิงคำขอ HTTP เข้า Express app จริงเพื่อทดสอบการทำงานร่วมกันของ Route และ Middleware
import { describe, it, expect } from 'vitest'
const request = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../index')
const { JWT_SECRET } = require('../middleware/auth')

describe('Integration Test: RESTful API', () => {
  // ทดสอบ Validation ของ POST /api/login เมื่อไม่ได้ส่งรหัสผ่าน ต้องคืนค่า 400 Bad Request
  it('POST /api/login คืนค่า 400 เมื่อส่งข้อมูลไม่ครบ', async () => {
    const res = await request(app).post('/api/login').send({ username: '' })
    expect(res.statusCode).toBe(400)
  })

  // ทดสอบการทำงานร่วมกันระหว่าง verifyToken กับ GET /api/profile เมื่อแนบ Token ถูกต้องต้องได้ 200 OK
  it('GET /api/profile คืนค่า 200 เมื่อแนบ Token ถูกต้อง', async () => {
    const token = jwt.sign({ userId: '1', username: 'test', role: 'admin' }, JWT_SECRET)
    const res = await request(app).get('/api/profile').set('Authorization', `Bearer ${token}`)
    expect(res.statusCode).toBe(200)
  })
})
```

**เช็กผล Test**: ในโฟลเดอร์ `backend` พิมพ์ `npm test` -> ต้องขึ้น `4 passed (4)`.

**ส่งขึ้น Git:**
```powershell
git add backend/tests/integration.test.js
git commit -m "test(backend): add API integration tests"
git push
git checkout main
git merge backend
git push origin main
```

### 4.3 E2E Test (`frontend/tests/e2e.spec.js`)
*(ต้องเปิด Backend ด้วย `cd backend` -> `npm start`, เปิด Frontend ด้วย `cd frontend` -> `npm run dev`, และสมัครผู้ใช้ `off01` รหัสผ่าน `1234` สิทธิ์ `user1` ไว้ก่อน)*
```js
// E2E Test ด้วย Playwright: จำลองผู้ใช้เปิดเบราว์เซอร์จริงตั้งแต่หน้า Login จนถึงเพิ่มงานใหม่
// ก่อนรันต้องเปิดทั้ง Backend (3000), Frontend (5173) และสมัครบัญชี off01 / 1234 (สิทธิ์ user1) ไว้ก่อน
import { test, expect } from '@playwright/test'

// ฟังก์ชันช่วยเข้าสู่ระบบเพื่อใช้ซ้ำได้ทั้ง E2E-001 และ E2E-002
async function login(page) {
  await page.goto('http://localhost:5173/login')
  await page.locator('#username').fill('off01')
  await page.locator('#password').fill('1234')
  await page.locator('button[type="submit"]').click()
}

test.describe('E2E Workflow Tests', () => {
  // กรณี E2E-001: เข้าสู่ระบบสำเร็จแล้วต้องเปลี่ยนเส้นทางไปยังหน้าตามสิทธิ์ (/admin, /officer หรือ /staff)
  test('E2E-001: ผู้ใช้เข้าสู่ระบบสำเร็จ', async ({ page }) => {
    await login(page)
    await expect(page).toHaveURL(/.*\/(admin|officer|staff)/)
  })

  // กรณี E2E-002: ล็อกอินแล้วกดเปิดฟอร์ม กรอกหัวข้อ กดบันทึก ต้องเห็นข้อความยืนยัน "บันทึกข้อมูลสำเร็จ"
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

**ส่งขึ้น Git:**
```powershell
git checkout frontend
git merge main
git add frontend/tests/e2e.spec.js frontend/package.json frontend/package-lock.json
git commit -m "test(frontend): add Playwright E2E login and create tests"
git push
git checkout main
git merge frontend
git push origin main
```

### 4.4 `backend/Dockerfile`
*(เปลี่ยนเลขเวอร์ชัน Node ให้ตรงกับ Image ใน Central Registry วันแข่ง เช่น `node:18-alpine` หรือ `node:22-alpine`)*
```dockerfile
# ใช้ Node.js 22 บน Alpine Linux เพื่อให้ไฟล์ Image ขนาดเล็กและเบา
FROM node:22-alpine
# กำหนดโฟลเดอร์ทำงานหลักภายใน Container
WORKDIR /app
# คัดลอกไฟล์รายการแพ็กเกจมาก่อน เพื่อใช้ประโยชน์จาก Docker Build Cache
COPY package*.json ./
# ติดตั้งเฉพาะแพ็กเกจที่จำเป็นสำหรับใช้งานจริง (ไม่รวม devDependencies)
RUN npm install --production
# คัดลอกโค้ด Backend ทั้งหมดเข้าสู่ Container
COPY . .
# สร้างโฟลเดอร์ uploads สำหรับเก็บไฟล์แนบของผู้ใช้
RUN mkdir -p uploads
# ระบุพอร์ตที่เซิร์ฟเวอร์ Express เปิดรับการเชื่อมต่อ
EXPOSE 3000
# คำสั่งเริ่มต้นเมื่อสั่งเปิด Container
CMD ["node", "index.js"]
```

**ส่งขึ้น Git:**
```powershell
git checkout -b devops
git add backend/Dockerfile
git commit -m "feat(devops): add backend Dockerfile"
git push -u origin devops
```

### 4.5 `docker-compose.yaml` (วางที่โฟลเดอร์หลัก `my-project`)
```yaml
# สั่งเปิดฐานข้อมูล MariaDB และ Backend API พร้อมกันในคำสั่งเดียว
services:
  # 1. บริการฐานข้อมูล MariaDB
  db:
    image: mariadb:11
    environment:
      MARIADB_ROOT_PASSWORD: 1234
      MARIADB_DATABASE: node-jwt
    ports:
      - "3306:3306"
    volumes:
      # รันไฟล์ init.sql สร้าง 3 ตารางและหมวดหมู่เริ่มต้นอัตโนมัติในครั้งแรก
      - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql:ro

  # 2. บริการหลังบ้าน Node.js + Express API
  backend:
    build: ./backend
    depends_on:
      - db
    environment:
      # เชื่อมฐานข้อมูลผ่านชื่อ Service (db) ในเครือข่าย Docker
      DB_HOST: db
      DB_USER: root
      DB_PASSWORD: 1234
      DB_NAME: node-jwt
    ports:
      - "3000:3000"
```

**ส่งขึ้น Git:**
```powershell
git add docker-compose.yaml
git commit -m "feat(devops): add Docker Compose stack"
git push
```

### 4.6 `.gitlab-ci.yml` (วางที่โฟลเดอร์หลัก `my-project` — ครบ 4 Stages)
```yaml
# GitLab CI/CD Pipeline ครบ 4 ขั้นตอน: build -> test -> push -> deploy
stages:
  - build
  - test
  - push
  - deploy

# ด่านที่ 1: ตรวจสอบว่า Frontend Build ผ่านโดยไม่พัง
build_frontend:
  stage: build
  image: node:22-alpine
  script:
    - cd frontend
    - npm ci
    - npm run build

# ด่านที่ 2: รัน Unit + Integration Test ฝั่ง Backend ด้วย Vitest
test_backend:
  stage: test
  image: node:22-alpine
  script:
    - cd backend
    - npm ci
    - npm test

# ด่านที่ 3: สร้าง Docker Image แล้วส่งขึ้น Registry (เฉพาะ branch main)
push_image:
  stage: push
  only:
    - main
  script:
    - docker build -t $CI_REGISTRY_IMAGE/backend:latest ./backend
    - docker push $CI_REGISTRY_IMAGE/backend:latest

# ด่านที่ 4: สั่งอัปเดตและรันระบบจริงบนเซิร์ฟเวอร์ด้วย Docker Compose
deploy_app:
  stage: deploy
  only:
    - main
  script:
    - docker compose up -d --build
```

**ส่งขึ้น Git:**
```powershell
git add .gitlab-ci.yml
git commit -m "feat(devops): add 4-stage GitLab CI pipeline"
git push
```

### 4.7 Git Branch Strategy (เก็บคะแนนข้อ 4.6-18)
แยกทำงาน 3 กิ่งตามหน้าที่ แล้วค่อย `merge` กลับเข้า `main` โดยตั้งชื่อ Commit ตามรูปแบบ `<type>(<scope>): <ทำอะไร>` (`feat` ฟีเจอร์ใหม่, `fix` แก้บั๊ก, `docs` เอกสาร, `test` เทส, `chore` คอนฟิก) และ **ห้าม commit `node_modules/` หรือ `.env` ขึ้น Git**

| กิ่ง (Branch) | ไฟล์ที่ add | ตัวอย่างข้อความ `git commit -m` |
| :--- | :--- | :--- |
| `backend` | `database/init.sql` | `feat(db): add database schema and seed categories` |
| `backend` | `backend/lib backend/middleware backend/routes backend/index.js backend/package*.json` | `feat(backend): add JWT auth and items CRUD API` |
| `backend` | `backend/tests` | `test(backend): add unit and integration tests` |
| `frontend` | `frontend/index.html frontend/src` | `feat(frontend): add Vue views, Pinia store, and router` |
| `frontend` | `frontend/tests` | `test(frontend): add Playwright E2E login and create tests` |
| `devops` | `backend/Dockerfile frontend/Dockerfile frontend/nginx.conf docker-compose.yaml .gitlab-ci.yml` | `feat(devops): add Docker setup and 4-stage GitLab CI` |
| `main` (เอกสาร) | `README.md docs/diagrams` | `docs(design): add API docs and Draw.io diagrams` |

**รวมกิ่ง `devops` ปิดท้ายเข้า `main` และตรวจกราฟประวัติ (PowerShell)**:
```powershell
git checkout main
git merge devops
git push origin main
git branch -a
git log --oneline --graph -n 10
```

- [ ] กิ่ง `backend`: `git add backend database`, commit `feat(backend): add API routes and database schema`
- [ ] กิ่ง `frontend` (แยกจาก `main`): `git add frontend`, commit `feat(frontend): add Vue views, Pinia store, and router`
- [ ] กิ่ง `devops` (แยกจาก `main`): `git add backend/Dockerfile docker-compose.yaml .gitlab-ci.yml`, commit `feat(devops): add Docker and GitLab CI pipeline`
- [ ] กลับ `main` แล้ว `git merge backend`, `git merge frontend`, `git merge devops`, จากนั้น `git push origin main`

### 4.8 เอกสารและแผนภาพเก็บเพิ่ม 16 คะแนน (ห้ามลืมในส่วนที่ 4)
- [ ] **`README.md` (ข้อ 4.4 = 5 คะแนน)** สรุป Endpoint, Method, ตัวอย่าง Response, Error Status Code, และวิธีป้องกันด้วย JWT.
- [ ] **`docs/diagrams/4.1-flows-and-usecase.drawio` (ข้อ 4.1 = 5 คะแนน)** แผนภาพ Login Flow, Admin Flow, User1 Flow, User2 Flow, และ Usecase Diagram.
- [ ] **`docs/diagrams/4.2-class-diagram.drawio` (ข้อ 4.2 = 1 คะแนน)** และ **`docs/diagrams/4.3-ui-wireframes.drawio` (ข้อ 4.3 = 5 คะแนน)** Class Diagram และ Wireframe หน้าจอทั้ง 5 หน้า.

**ส่งขึ้น Git:**
```powershell
git add README.md docs/diagrams
git commit -m "docs(design): add API docs and Draw.io diagrams"
git push origin main
```

---

## แผนแบ่งเวลา 7 ชั่วโมงในวันแข่ง (ทีม 3 คน)

| เวลา | คนที่ 1 (Network / DevOps) | คนที่ 2 (Backend + DB) | คนที่ 3 (Frontend + Docs) |
| :--- | :--- | :--- | :--- |
| **ชม. 1–2** | ตั้ง Router / Switch VLAN / VM / GitLab | สร้าง 3 ตารางใน DBeaver + `init.sql` | วาด Flow / Class / Layout ใน Draw.io |
| **ชม. 3–4** | ตั้ง Docker Registry + GitLab Runner | เขียน Backend 5 ไฟล์ + Comment API | สร้างโปรเจกต์ Vue + `api.js` + `auth.js` + `router` |
| **ชม. 5** | เขียน `Dockerfile` + `docker-compose.yaml` | เขียน `unit.test.js` + `integration.test.js` | เขียน `Login`, `Register`, `Dashboard` |
| **ชม. 6** | รัน `.gitlab-ci.yml` ให้ผ่าน 4 Stages | อัปเดต `README.md` (API + Error Codes) | เขียน E2E Test + ทดสอบครบ 3 Role |
| **ชม. 7** | ซ้อม Deploy + เตรียมสไลด์นำเสนอ | ตรวจข้อมูลใน DB + ตรวจ Edge Case | ซ้อมตอบคำถาม 5 นาที |
