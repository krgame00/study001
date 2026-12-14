# คู่มือวิธีทำ Full-Stack Web Application ฉบับย่อจำง่าย (Vue 3 + Node.js + MySQL)

**สำหรับเตรียมความพร้อมการแข่งขันทักษะวิชาชีพ รายการที่ 58 (ส่วนที่ 4: ซอฟต์แวร์และการประยุกต์)**
*(อัปเดตตรงกับโค้ดเวอร์ชันปรับลดที่สั้นและจำง่ายขึ้น 40% ในโปรเจกต์ปัจจุบัน)*

---

## สูตรจำโครงสร้างทั้งโปรเจกต์ (สูตร 3-4-3)

จำแค่ 3 ก้อนนี้ก่อนลงมือเขียนโค้ด

- **Database 3 ตาราง** คือ `users`, `categories`, และ `items`
- **Backend 4 ไฟล์หลัก** คือ `lib/db.js`, `middleware/auth.js`, `routes/auth.js` (3 API), และ `routes/items.js` (5 API)
- **Frontend 3 หน้า + 3 ตัวช่วย** คือ `LoginView`, `RegisterView`, `DashboardView` คู่กับ `api.js`, `stores/auth.js`, และ `router/index.js`

```text
project-root/
├── .gitignore
├── .gitlab-ci.yml               # GitLab CI/CD 4 Stages (build, test, push, deploy)
├── docker-compose.yaml          # รัน MariaDB + Backend + Frontend พร้อมกัน
├── README.md
├── database/
│   └── init.sql                 # SQL สร้าง DB และ 3 ตาราง
├── backend/
│   ├── lib/db.js                # ต่อ MySQL / MariaDB (mysql2/promise)
│   ├── middleware/auth.js       # ตรวจ JWT Token
│   ├── routes/auth.js           # register, login, profile, users
│   ├── routes/items.js          # categories + CRUD items + upload
│   ├── tests/
│   │   ├── unit.test.js         # Unit Test (Vitest)
│   │   └── integration.test.js  # Integration Test (Supertest)
│   ├── uploads/.gitkeep         # โฟลเดอร์เก็บไฟล์แนบ
│   ├── index.js                 # Express Server
│   ├── server.js                # Alias สำหรับรัน index.js
│   ├── Dockerfile
│   ├── .dockerignore
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api.js               # ตัวช่วยยิง API + แนบ Token + แปลงรหัส Error
    │   ├── assets/main.css      # CSS กลาง (Responsive + Role Themes)
    │   ├── stores/auth.js       # Pinia เก็บ Token และ User
    │   ├── router/index.js      # Route แยก 3 สิทธิ์ + 404 + Navigation Guard
    │   ├── views/
    │   │   ├── LoginView.vue
    │   │   ├── RegisterView.vue
    │   │   ├── DashboardView.vue
    │   │   └── NotFoundView.vue
    │   ├── App.vue
    │   └── main.js
    ├── index.html
    ├── Dockerfile               # Multi-stage Build + Nginx
    ├── nginx.conf               # รองรับ Vue Router History Mode
    ├── .dockerignore
    ├── tests/e2e.spec.js        # E2E Test (Playwright)
    └── package.json
```
---

## ขั้นตอนที่ 1: สร้างฐานข้อมูล MySQL 3 ตาราง (`node-jwt`)

สำหรับการสร้างฐานข้อมูล สามารถเลือกทำได้ 2 วิธีตามความถนัด:
- **วิธีที่ 1.1 (แนะนำสำหรับห้องสอบ ไม่ต้องจำโค้ด)**: คลิกสร้างผ่านหน้าจอ GUI ของโปรแกรม **DBeaver** ไม่ต้องกังวลเรื่องจำไวยากรณ์ SQL.
- **วิธีที่ 1.2 (แบบสคริปต์เร็ว 30 วินาที)**: รันผ่านคำสั่ง SQL Script ในหน้าต่าง SQL Editor ของ DBeaver.

---

### วิธีที่ 1.1: ใช้โปรแกรม DBeaver (คลิกสร้างผ่าน GUI ไม่ต้องจำโค้ด)

#### ขั้นเตรียมตัว: เชื่อมต่อ DBeaver กับ MySQL
1. เปิดโปรแกรม DBeaver คลิกเมนู `Database` > `New Database Connection` เลือก **MySQL**.
2. ช่อง **Host** ใส่ `localhost`, **Port** ใส่ `3306`, **Username** ใส่ `root`.
3. ช่อง **Password** ใส่รหัสผ่านของเครื่อง (เช่น `1234`) และติ๊ก `Save password`.
4. *(แก้ปัญหา Public Key Retrieval)*: คลิกแท็บ **Driver properties** ด้านบน เลื่อนหา `allowPublicKeyRetrieval` เปลี่ยนเป็น **`TRUE`** และ `useSSL` เปลี่ยนเป็น **`FALSE`**.
5. กดปุ่ม **Test Connection ...** ให้ขึ้นสีเขียวว่า `Connected` แล้วกด **Finish**.

#### ขั้นที่ 1: สร้างฐานข้อมูล (Database)
1. ที่แถบซ้ายมือ คลิกขวาที่หัวข้อ **Databases** > เลือก **Create New Database**.
2. ตั้งชื่อ Database Name: **`node-jwt`**.
3. เลือก Character Set: **`utf8mb4`** แล้วกด **OK**.

#### ขั้นที่ 2: สร้างตารางที่ 1 หมวดหมู่ (`categories`)
1. ดับเบิลคลิกเปิดฐานข้อมูล `node-jwt` > คลิกขวาที่โฟลเดอร์ **Tables** > เลือก **Create New Table** ตั้งชื่อ Table Name: `categories`.
2. คลิกขวาที่แท็บ Columns เลือก **Create New Column** เพิ่มทีละตัว:
   - **`id`**: Name ใส่ `id`, Type `INT`, ติ๊ก **Not Null**, ติ๊ก **Auto Increment**, กด **OK**
   - **`name`**: Name ใส่ `name`, Type `VARCHAR`, Length `100`, ติ๊ก **Not Null**, กด **OK**
   - **`description`**: Name ใส่ `description`, Type `TEXT`, ไม่ต้องติ๊ก Not Null (ปล่อย NULL), กด **OK**
3. **กำหนด Primary Key**: คลิกขวาที่คอลัมน์ `id` > เลือก **Create New Constraint** > เลือก **Primary Key** > กด **OK**
4. กดปุ่ม **Save (Ctrl + S)** > กดปุ่ม **Persist**

#### ขั้นที่ 3: สร้างตารางที่ 2 ผู้ใช้งาน (`users`)
1. คลิกขวาที่โฟลเดอร์ **Tables** > เลือก **Create New Table** ตั้งชื่อ Table Name: `users`.
2. คลิกขวาที่แท็บ Columns เลือก **Create New Column** เพิ่มทีละตัว:
   - **`id`**: Name ใส่ `id`, Type `VARCHAR`, Length `36`, ติ๊ก **Not Null**, กด **OK**
   - **`username`**: Name ใส่ `username`, Type `VARCHAR`, Length `255`, ติ๊ก **Not Null**, กด **OK**
   - **`password`**: Name ใส่ `password`, Type `VARCHAR`, Length `255`, ติ๊ก **Not Null**, กด **OK**
   - **`role`**: Name ใส่ `role`, Type `VARCHAR`, Length `20`, ติ๊ก **Not Null**, Default value ใส่ `'user1'`, กด **OK**
   - **`registered`**: Name ใส่ `registered`, Type `DATETIME`, ติ๊ก **Not Null**, Default value ใส่ `CURRENT_TIMESTAMP`, กด **OK**
   - **`last_login`**: Name ใส่ `last_login`, Type `DATETIME`, ไม่ต้องติ๊ก Not Null (ปล่อย NULL), กด **OK**
3. **กำหนด Primary Key**: คลิกขวาที่คอลัมน์ `id` > เลือก **Create New Constraint** > เลือก **Primary Key** > กด **OK**
4. กดปุ่ม **Save (Ctrl + S)** > กดปุ่ม **Persist**

#### ขั้นที่ 4: สร้างตารางที่ 3 รายการงาน (`items`)
1. คลิกขวาที่โฟลเดอร์ **Tables** > เลือก **Create New Table** ตั้งชื่อ Table Name: `items`.
2. คลิกขวาที่แท็บ Columns เลือก **Create New Column** เพิ่มทีละตัว:
   - **`id`**: Name ใส่ `id`, Type `VARCHAR`, Length `36`, ติ๊ก **Not Null**, กด **OK**
   - **`user_id`**: Name ใส่ `user_id`, Type `VARCHAR`, Length `36`, ติ๊ก **Not Null**, กด **OK**
   - **`category_id`**: Name ใส่ `category_id`, Type `INT`, ไม่ต้องติ๊ก Not Null, กด **OK**
   - **`title`**: Name ใส่ `title`, Type `VARCHAR`, Length `255`, ติ๊ก **Not Null**, กด **OK**
   - **`description`**: Name ใส่ `description`, Type `TEXT`, ปล่อย Length ว่าง, ไม่ต้องติ๊ก Not Null, กด **OK**
   - **`file_path`**: Name ใส่ `file_path`, Type `VARCHAR`, Length `255`, ไม่ต้องติ๊ก Not Null, กด **OK**
   - **`completed`**: Name ใส่ `completed`, Type `TINYINT`, Default value ใส่ `0`, กด **OK**
   - **`created_at`**: Name ใส่ `created_at`, Type `DATETIME`, Default value ใส่ `CURRENT_TIMESTAMP`, กด **OK**
3. **กำหนด Primary Key**: คลิกขวาที่คอลัมน์ `id` > เลือก **Create New Constraint** > เลือก **Primary Key** > กด **OK**
4. **ผูก Foreign Key (สำคัญสำหรับคะแนนข้อ 4.2)**: คลิกที่แท็บ **Foreign Keys** ด้านบน > คลิกขวาเลือก **Create New Foreign Key** เพิ่ม 2 เส้นเชื่อม:
   - **เส้นที่ 1 (เชื่อมผู้สร้างงาน)**: Reference table เลือก `users`, ติ๊กเลือกคอลัมน์ `user_id` คู่กับ `id`, ช่อง **On Delete** เลือก `CASCADE`, กด **OK**
   - **เส้นที่ 2 (เชื่อมหมวดหมู่)**: Reference table เลือก `categories`, ติ๊กเลือกคอลัมน์ `category_id` คู่กับ `id`, ช่อง **On Delete** เลือก `SET NULL`, กด **OK**
5. กดปุ่ม **Save (Ctrl + S)** > กดปุ่ม **Persist**

#### ขั้นที่ 5: เติมข้อมูลเริ่มต้นในตาราง categories (ไม่ต้องเขียน SQL)
1. ดับเบิลคลิกเปิดตาราง `categories` ที่แถบซ้ายมือ.
2. คลิกที่แท็บ **Data** ด้านบน.
3. มองที่แถบเครื่องมือด้านล่างตาราง กดปุ่มเครื่องหมายบวก **(+)** เพื่อเพิ่มแถวใหม่.
4. ดับเบิลคลิกพิมพ์ชื่อหมวดหมู่ในคอลัมน์ `name` เช่น:
   - แถวที่ 1: `เอกสารรายงาน`
   - แถวที่ 2: `สื่อการเรียนรู้`
   - แถวที่ 3: `ผลงานวิชาการ`
5. กดปุ่ม **Save (แผ่นดิสก์สีเขียวทางขวา หรือกด Ctrl + S)** เพื่อบันทึกข้อมูลเข้าฐานข้อมูล.

#### ขั้นที่ 6: ตรวจเส้นเชื่อม ER Diagram (เก็บคะแนนข้อ 4.2)
1. ดับเบิลคลิกที่ชื่อฐานข้อมูล **`node-jwt`** (หรือคลิกที่โฟลเดอร์ **Tables** ด้านซ้าย).
2. คลิกที่แท็บ **ER Diagram** ด้านบน.
3. ตรวจสอบว่าเห็นครบ 3 ตาราง (`users`, `categories`, `items`) และมีเส้นเชื่อมจาก `items` ไปหาทั้ง `users` และ `categories` ครบถ้วน.

#### ขั้นที่ 7: ส่งออกไฟล์ `database/init.sql` สำหรับ Docker และ CI/CD
1. คลิกขวาที่ฐานข้อมูล **`node-jwt`** (หรือเลือกทั้ง 3 ตาราง) > เลือก **Generate SQL > DDL** (หรือ **Tools > Dump database**).
2. กดปุ่ม **Copy** แล้วนำไปวางเซฟไว้ในไฟล์ `database/init.sql` ของโปรเจกต์ เพื่อใช้ให้ MariaDB Container ใน Docker Compose สร้างตารางอัตโนมัติ.

---

### วิธีที่ 1.2: ใช้คำสั่ง SQL Script (`database/init.sql`)

หากต้องการรันคำสั่ง SQL ทีเดียวจบใน 30 วินาที ให้กดคีย์ลัด `Ctrl + ]` ใน DBeaver แล้ววางคำสั่งด้านล่างนี้ จากนั้นกด `Alt + X` (Execute SQL Script):

```sql
CREATE DATABASE IF NOT EXISTS `node-jwt` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `node-jwt`;

-- 1. ตารางผู้ใช้งาน (รองรับสิทธิ์ 3 ระดับ: admin, user1, user2)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `username` VARCHAR(255) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(20) NOT NULL DEFAULT 'user1',
  `registered` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `last_login` DATETIME NULL
);

-- 2. ตารางหมวดหมู่ (สำหรับทำตัวกรอง Filter และให้ครบ 3 ตาราง)
CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL
);

INSERT IGNORE INTO `categories` (`name`, `description`) VALUES
('เอกสารรายงาน', 'ไฟล์เอกสารและรายงานประจำงวด'),
('สื่อการเรียนรู้', 'เอกสารประกอบการอบรมและสไลด์'),
('ผลงานวิชาการ', 'บทความและงานวิจัย');

-- 3. ตารางรายการข้อมูล (เชื่อม Foreign Key กับ users และ categories พร้อมไฟล์แนบ)
CREATE TABLE IF NOT EXISTS `items` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `user_id` VARCHAR(36) NOT NULL,
  `category_id` INT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NULL,
  `file_path` VARCHAR(255) NULL,
  `completed` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_items_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_items_category` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL
);
```

---

## ขั้นตอนที่ 2: สร้างระบบ Back-end (`Node.js + Express`)

### 2.1 ติดตั้งแพ็กเกจและตั้งค่า `backend/package.json`

```bash
mkdir backend
cd backend
npm init -y
npm install express cors mysql2 bcrypt jsonwebtoken multer
npm install -D vitest supertest
```
*(ไม่ต้องลง `uuid` เพราะใช้ `crypto.randomUUID()` ที่มากับ Node.js อยู่แล้ว)*

เพิ่มคำสั่งใน `backend/package.json` ส่วน `"scripts"`:

```json
"scripts": {
  "start": "node index.js",
  "test": "vitest run"
}
```

### 2.2 สร้าง `backend/lib/db.js` (9 บรรทัด)

```js
const mysql = require('mysql2/promise');

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'node-jwt'
});

// ตรวจสอบการเชื่อมต่อและแสดงข้อความแจ้งเตือนใน Terminal
db.getConnection()
  .then((conn) => {
    console.log('เชื่อมต่อฐานข้อมูล MySQL สำเร็จ!');
    conn.release();
  })
  .catch((err) => {
    console.error('เชื่อมต่อ MySQL ไม่สำเร็จ:', err.message);
  });

module.exports = db;
```

### 2.3 สร้าง `backend/middleware/auth.js` (16 บรรทัด)

```js
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ status: 'error', message: 'กรุณาเข้าสู่ระบบ (ไม่พบ Token)', data: null });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(403).json({ status: 'error', message: 'Token ไม่ถูกต้องหรือหมดอายุ', data: null });
  }
}

module.exports = { verifyToken, JWT_SECRET };
```

### 2.4 สร้าง `backend/routes/auth.js` (สมัครสมาชิก / เข้าสู่ระบบ / โปรไฟล์ / รายชื่อผู้ใช้)

```js
const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../lib/db');
const { verifyToken, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

/**
 * @api {POST} /api/register สมัครสมาชิกใหม่
 * @access Public
 * @body {string} username - ชื่อผู้ใช้งาน
 * @body {string} password - รหัสผ่าน
 * @body {string} [role=user1] - ระดับสิทธิ์ (admin | user1 | user2)
 * @returns {201} สมัครสมาชิกสำเร็จพร้อมข้อมูลผู้ใช้ใหม่
 * @returns {400} กรอกข้อมูลไม่ครบ
 * @returns {409} ชื่อผู้ใช้นี้ถูกใช้งานแล้ว
 * @returns {500} เกิดข้อผิดพลาดในฐานข้อมูล
 */
router.post('/register', async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน', data: null });
  }

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE LOWER(username) = LOWER(?)', [username]);
    if (existing.length) {
      return res.status(409).json({ status: 'error', message: 'ชื่อผู้ใช้นี้ถูกใช้งานแล้ว', data: null });
    }

    const id = crypto.randomUUID();
    const userRole = ['admin', 'user1', 'user2'].includes(role) ? role : 'user1';
    const hash = await bcrypt.hash(password, 10);

    await db.query(
      'INSERT INTO users (id, username, password, role, registered) VALUES (?, ?, ?, ?, NOW())',
      [id, username, hash, userRole]
    );

    res.status(201).json({ status: 'success', message: 'สมัครสมาชิกสำเร็จ', data: { id, username, role: userRole } });
  } catch {
    res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในฐานข้อมูล', data: null });
  }
});

/**
 * @api {POST} /api/login เข้าสู่ระบบและรับ JWT Token
 * @access Public
 * @body {string} username - ชื่อผู้ใช้งาน
 * @body {string} password - รหัสผ่าน
 * @returns {200} เข้าสู่ระบบสำเร็จพร้อม JWT Token และข้อมูลผู้ใช้
 * @returns {400} กรอกข้อมูลไม่ครบ
 * @returns {401} ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง
 * @returns {500} เกิดข้อผิดพลาดในฐานข้อมูล
 */
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน', data: null });
  }

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ status: 'error', message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง', data: null });
    }

    const payload = { userId: user.id, username: user.username, role: user.role };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' });
    await db.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);

    res.json({
      status: 'success',
      message: 'เข้าสู่ระบบสำเร็จ',
      data: { token, user: { id: user.id, username: user.username, role: user.role } }
    });
  } catch {
    res.status(500).json({ status: 'error', message: 'เกิดข้อผิดพลาดในฐานข้อมูล', data: null });
  }
});

/**
 * @api {GET} /api/profile ดึงข้อมูลผู้ใช้งานปัจจุบันจาก JWT Token
 * @access Private (Bearer Token)
 * @header {string} Authorization - Bearer <JWT_TOKEN>
 * @returns {200} ยืนยันตัวตนสำเร็จพร้อมข้อมูลผู้ใช้ (userId, username, role)
 * @returns {401} ไม่พบ Token หรือ Token ไม่ถูกต้อง/หมดอายุ
 */
router.get('/profile', verifyToken, (req, res) => {
  res.json({ status: 'success', message: 'ยืนยันตัวตนสำเร็จ', data: req.user });
});

/**
 * @api {GET} /api/users ดึงรายชื่อผู้ใช้งานทั้งหมดในระบบ (เฉพาะ Admin)
 * @access Private (Admin only)
 * @header {string} Authorization - Bearer <JWT_TOKEN>
 * @returns {200} ดึงรายชื่อผู้ใช้งานสำเร็จ
 * @returns {401} ไม่พบ Token หรือ Token ไม่ถูกต้อง
 * @returns {403} เฉพาะผู้ดูแลระบบเท่านั้น
 * @returns {500} เกิดข้อผิดพลาดในฐานข้อมูล
 */
router.get('/users', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ status: 'error', message: 'เฉพาะผู้ดูแลระบบเท่านั้น', data: null });
  }
  try {
    const [rows] = await db.query(
      'SELECT id, username, role, registered, last_login FROM users ORDER BY registered DESC'
    );
    res.json({ status: 'success', message: 'ดึงรายชื่อผู้ใช้งานสำเร็จ', data: rows });
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถดึงรายชื่อผู้ใช้งานได้', data: null });
  }
});

module.exports = router;
```

### 2.5 สร้าง `backend/routes/items.js` (หมวดหมู่ + CRUD + ค้นหา + แนบไฟล์)

```js
const express = require('express');
const crypto = require('crypto');
const path = require('path');
const multer = require('multer');
const db = require('../lib/db');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

// ตั้งค่า Multer (สร้างโฟลเดอร์ uploads อัตโนมัติและเก็บนามสกุลไฟล์เดิมไว้)
const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

/**
 * @api {GET} /api/categories ดึงรายชื่อหมวดหมู่ทั้งหมด
 * @access Private (Bearer Token)
 * @header {string} Authorization - Bearer <JWT_TOKEN>
 * @returns {200} ดึงข้อมูลหมวดหมู่สำเร็จ
 * @returns {401} ไม่พบ Token หรือ Token ไม่ถูกต้อง
 * @returns {500} ไม่สามารถดึงข้อมูลหมวดหมู่ได้
 */
router.get('/categories', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY id ASC');
    res.json({ status: 'success', message: 'ดึงข้อมูลหมวดหมู่สำเร็จ', data: rows });
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถดึงข้อมูลหมวดหมู่ได้', data: null });
  }
});

/**
 * @api {POST} /api/categories เพิ่มหมวดหมู่ใหม่ (เฉพาะ Admin)
 * @access Private (Admin only)
 * @header {string} Authorization - Bearer <JWT_TOKEN>
 * @body {string} name - ชื่อหมวดหมู่ (จำเป็น)
 * @body {string} [description] - คำอธิบายหมวดหมู่
 * @returns {201} เพิ่มหมวดหมู่สำเร็จ
 * @returns {400} กรุณากรอกชื่อหมวดหมู่
 * @returns {401} ไม่พบ Token หรือ Token ไม่ถูกต้อง
 * @returns {403} เฉพาะผู้ดูแลระบบเท่านั้น
 * @returns {500} ไม่สามารถเพิ่มหมวดหมู่ได้
 */
router.post('/categories', verifyToken, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ status: 'error', message: 'เฉพาะผู้ดูแลระบบเท่านั้น', data: null });
  }
  const { name, description } = req.body;
  if (!name?.trim()) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกชื่อหมวดหมู่', data: null });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name.trim(), description?.trim() || null]
    );
    res.status(201).json({
      status: 'success',
      message: 'เพิ่มหมวดหมู่สำเร็จ',
      data: { id: result.insertId, name: name.trim(), description: description?.trim() || null }
    });
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถเพิ่มหมวดหมู่ได้', data: null });
  }
});

/**
 * @api {GET} /api/items ดึงรายการข้อมูลทั้งหมดพร้อมค้นหาและกรองหมวดหมู่
 * @access Private (Bearer Token)
 * @header {string} Authorization - Bearer <JWT_TOKEN>
 * @query {string} [search] - คำค้นหาในหัวข้อหรือรายละเอียด
 * @query {number} [category_id] - รหัสหมวดหมู่สำหรับกรองข้อมูล
 * @returns {200} ดึงข้อมูลรายการสำเร็จ
 * @returns {401} ไม่พบ Token หรือ Token ไม่ถูกต้อง
 * @returns {500} ไม่สามารถดึงข้อมูลรายการได้
 */
router.get('/items', verifyToken, async (req, res) => {
  const { search, category_id } = req.query;
  const where = [];
  const params = [];

  if (search?.trim()) {
    const kw = `%${search.trim()}%`;
    where.push('(i.title LIKE ? OR i.description LIKE ?)');
    params.push(kw, kw);
  }
  if (category_id?.trim()) {
    where.push('i.category_id = ?');
    params.push(category_id.trim());
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const sql = `
    SELECT i.*, u.username AS owner_name, c.name AS category_name
    FROM items i
    LEFT JOIN users u ON i.user_id = u.id
    LEFT JOIN categories c ON i.category_id = c.id
    ${whereSql}
    ORDER BY i.created_at DESC
  `;

  try {
    const [rows] = await db.query(sql, params);
    res.json({ status: 'success', message: 'ดึงข้อมูลรายการสำเร็จ', data: rows });
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถดึงข้อมูลรายการได้', data: null });
  }
});

/**
 * @api {POST} /api/items เพิ่มรายการข้อมูลใหม่พร้อมแนบไฟล์
 * @access Private (Bearer Token, multipart/form-data)
 * @header {string} Authorization - Bearer <JWT_TOKEN>
 * @body {string} title - หัวข้อรายการ (จำเป็น)
 * @body {string} [description] - รายละเอียดเพิ่มเติม
 * @body {number} [category_id] - รหัสหมวดหมู่
 * @file {File} [file] - ไฟล์แนบประกอบรายการ
 * @returns {201} บันทึกข้อมูลสำเร็จพร้อมรหัส id และ file_path
 * @returns {400} กรุณากรอกหัวข้อรายการ
 * @returns {401} ไม่พบ Token หรือ Token ไม่ถูกต้อง
 * @returns {500} ไม่สามารถเพิ่มรายการได้
 */
router.post('/items', verifyToken, upload.single('file'), async (req, res) => {
  const { title, description, category_id } = req.body;
  if (!title?.trim()) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกหัวข้อรายการ', data: null });
  }

  const id = crypto.randomUUID();
  const filePath = req.file ? `/uploads/${req.file.filename}` : null;

  try {
    await db.query(
      'INSERT INTO items (id, user_id, category_id, title, description, file_path, completed, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, NOW())',
      [id, req.user.userId, category_id?.trim() || null, title.trim(), description || '', filePath]
    );
    res.status(201).json({ status: 'success', message: 'บันทึกข้อมูลสำเร็จ', data: { id, file_path: filePath } });
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถเพิ่มรายการได้', data: null });
  }
});

/**
 * @api {PUT} /api/items/:id แก้ไขข้อมูลรายการและไฟล์แนบ
 * @access Private (Bearer Token - admin แก้ได้ทุกรายการ, user1/user2 แก้ได้เฉพาะของตนเอง)
 * @header {string} Authorization - Bearer <JWT_TOKEN>
 * @path {string} id - รหัสรายการที่ต้องการแก้ไข
 * @body {string} title - หัวข้อรายการ (จำเป็น)
 * @body {string} [description] - รายละเอียดเพิ่มเติม
 * @body {number} [category_id] - รหัสหมวดหมู่
 * @body {boolean|number} [completed] - สถานะเสร็จสิ้น (1/true หรือ 0/false)
 * @file {File} [file] - ไฟล์แนบใหม่ (ถ้ามี)
 * @returns {200} อัปเดตรายการสำเร็จ
 * @returns {400} กรุณากรอกหัวข้อรายการ
 * @returns {401} ไม่พบ Token หรือ Token ไม่ถูกต้อง
 * @returns {404} ไม่พบรายการหรือไม่มีสิทธิ์แก้ไข
 * @returns {500} ไม่สามารถแก้ไขรายการได้
 */
router.put('/items/:id', verifyToken, upload.single('file'), async (req, res) => {
  const { title, description, category_id, completed } = req.body;
  if (!title?.trim()) {
    return res.status(400).json({ status: 'error', message: 'กรุณากรอกหัวข้อรายการ', data: null });
  }

  const completedVal = ['true', true, '1', 1].includes(completed) ? 1 : 0;
  const params = [title.trim(), description || '', category_id?.trim() || null, completedVal];
  const fileSql = req.file ? ', file_path = ?' : '';
  if (req.file) params.push(`/uploads/${req.file.filename}`);

  params.push(req.params.id);
  const ownerSql = req.user.role === 'admin' ? '' : 'AND user_id = ?';
  if (req.user.role !== 'admin') params.push(req.user.userId);

  try {
    const [result] = await db.query(
      `UPDATE items SET title = ?, description = ?, category_id = ?, completed = ? ${fileSql} WHERE id = ? ${ownerSql}`,
      params
    );
    if (!result.affectedRows) {
      return res.status(404).json({ status: 'error', message: 'ไม่พบรายการหรือไม่มีสิทธิ์แก้ไข', data: null });
    }
    res.json({ status: 'success', message: 'อัปเดตรายการสำเร็จ', data: null });
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถแก้ไขรายการได้', data: null });
  }
});

/**
 * @api {DELETE} /api/items/:id ลบรายการข้อมูล
 * @access Private (Bearer Token - admin ลบได้ทุกรายการ, user1 ลบได้เฉพาะของตนเอง, user2 ห้ามลบ)
 * @header {string} Authorization - Bearer <JWT_TOKEN>
 * @path {string} id - รหัสรายการที่ต้องการลบ
 * @returns {200} ลบรายการสำเร็จ
 * @returns {401} ไม่พบ Token หรือ Token ไม่ถูกต้อง
 * @returns {403} สิทธิ์ user2 ไม่อนุญาตให้ลบข้อมูล
 * @returns {404} ไม่พบรายการหรือไม่มีสิทธิ์ลบ
 * @returns {500} ไม่สามารถลบรายการได้
 */
router.delete('/items/:id', verifyToken, async (req, res) => {
  if (req.user.role === 'user2') {
    return res.status(403).json({ status: 'error', message: 'สิทธิ์ user2 ไม่อนุญาตให้ลบข้อมูล', data: null });
  }

  const isAdmin = req.user.role === 'admin';
  const sql = isAdmin ? 'DELETE FROM items WHERE id = ?' : 'DELETE FROM items WHERE id = ? AND user_id = ?';
  const params = isAdmin ? [req.params.id] : [req.params.id, req.user.userId];

  try {
    const [result] = await db.query(sql, params);
    if (!result.affectedRows) {
      return res.status(404).json({ status: 'error', message: 'ไม่พบรายการหรือไม่มีสิทธิ์ลบ', data: null });
    }
    res.json({ status: 'success', message: 'ลบรายการสำเร็จ', data: null });
  } catch {
    res.status(500).json({ status: 'error', message: 'ไม่สามารถลบรายการได้', data: null });
  }
});

module.exports = router;
```

### 2.6 สร้าง `backend/index.js`

```js
const express = require('express');
const cors = require('cors');
const path = require('path');
const authRoutes = require('./routes/auth');
const itemRoutes = require('./routes/items');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// เปิดให้เข้าถึงไฟล์ที่อัปโหลด
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ลงทะเบียน Router
app.use('/api', authRoutes);
app.use('/api', itemRoutes);

// จัดการ 404 Not Found
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: `ไม่พบ API เส้นทาง ${req.method} ${req.originalUrl}`,
    data: null
  });
});

// เปิดพอร์ตเฉพาะเมื่อรันโดยตรง (ไม่เปิดซ้ำตอนรัน Test)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
```

---

## ขั้นตอนที่ 3: สร้างระบบ Front-end (`Vue 3 + Pinia + Vue Router`)

### 3.1 สร้างโปรเจกต์และติดตั้งแพ็กเกจ

```bash
npm create vite@latest frontend -- --template vue
cd frontend
npm install
npm install pinia vue-router
npm install -D @playwright/test
```

*(เคล็ดลับ: ลบโฟลเดอร์ `src/components/`, `src/assets/base.css`, และ `src/assets/logo.svg` ทิ้งได้เลยเพื่อความสะอาด และตรวจสอบใน `frontend/index.html` ว่า `<script type="module" src="/src/main.js"></script>` ชี้ไปที่ `.js` ถูกต้อง)*

### 3.2 สร้างตัวช่วยยิง API `frontend/src/api.js` (รวมแปลงรหัส Error ภาษาไทย)

```js
const API_URL = 'http://localhost:3000/api'

const STATUS_MESSAGES = {
  400: 'ข้อมูลที่ส่งไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง',
  401: 'กรุณาเข้าสู่ระบบใหม่อีกครั้ง (เซสชันหมดอายุ)',
  403: 'คุณไม่มีสิทธิ์ดำเนินการในส่วนนี้',
  404: 'ไม่พบข้อมูลหรือบริการที่ร้องขอ',
  409: 'ข้อมูลนี้มีอยู่ในระบบแล้ว',
  413: 'ไฟล์ที่อัปโหลดมีขนาดใหญ่เกินไป',
  500: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์',
  502: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ปลายทางได้',
  503: 'ระบบกำลังปิดปรับปรุงหรือทำงานหนักชั่วคราว'
}

export async function api(path, options = {}) {
  const token = localStorage.getItem('token')
  const headers = { ...options.headers }
  if (token) headers.Authorization = `Bearer ${token}`

  let body = options.body
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(API_URL + path, { ...options, headers, body })
  } catch {
    throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Backend ได้ กรุณาตรวจสอบว่าเปิดเซิร์ฟเวอร์แล้ว')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.message || STATUS_MESSAGES[res.status] || `เกิดข้อผิดพลาด (รหัส ${res.status})`)
  }
  return data
}
```

### 3.3 สร้าง CSS กลาง `frontend/src/assets/main.css`

```css
* {
  box-sizing: border-box;
  font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans Thai', sans-serif;
}

body {
  margin: 0;
  background: #f1f5f9;
  color: #1e293b;
  min-height: 100vh;
  line-height: 1.5;
}

/* ปรับความกว้างของหน้าจอให้เต็มตาและพอดีกับจอยุคใหม่ (1200px - 1280px) */
.container {
  max-width: 1200px;
  width: 92%;
  margin: 32px auto;
  padding: 0;
}

.auth-box {
  max-width: 420px;
  width: 92%;
  margin: 60px auto;
  padding: 0;
}

.card {
  background: #ffffff;
  padding: 24px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.04);
  margin-bottom: 20px;
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.between {
  justify-content: space-between;
}

@media (max-width: 640px) {
  .row {
    flex-direction: column;
    align-items: stretch;
  }
}

.input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 14px;
  color: #0f172a;
  background-color: #ffffff;
  margin-bottom: 12px;
  outline: none;
  transition: all 0.2s ease;
}

.input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 600;
  color: #ffffff;
  background-color: #0d6efd;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
}

.btn:hover:not(:disabled) {
  background-color: #0b5ed7;
  transform: translateY(-1px);
}

.btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn-red {
  background-color: #dc3545;
}
.btn-red:hover:not(:disabled) {
  background-color: #bb2d3b;
}

.btn-green {
  background-color: #198754;
}
.btn-green:hover:not(:disabled) {
  background-color: #157347;
}

.btn-gray {
  background-color: #6c757d;
}
.btn-gray:hover:not(:disabled) {
  background-color: #5c636a;
}

.alert {
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 16px;
  border: 1px solid #f8d7da;
  background-color: #f8d7da;
  color: #842029;
}

.alert-ok {
  border-color: #d1e7dd;
  background-color: #d1e7dd;
  color: #0f5132;
}

.badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 700;
  background-color: #dbeafe;
  color: #1d4ed8;
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  margin-top: 14px;
}

table {
  width: 100%;
  border-collapse: collapse;
  background-color: #ffffff;
}

th, td {
  padding: 12px 14px;
  border-bottom: 1px solid #e2e8f0;
  text-align: left;
  font-size: 14px;
}

th {
  background-color: #f8fafc;
  font-weight: 600;
  color: #475569;
}

tr:hover td {
  background-color: #f8fafc;
}

a {
  color: #0d6efd;
  text-decoration: none;
  font-weight: 500;
}

a:hover {
  text-decoration: underline;
}

/* ธีมแยกหน้าตามระดับผู้ใช้ */
.role-admin {
  background: #1e293b;
  color: #f8fafc;
  border-color: #0f172a;
}

.role-user1 {
  border-left: 6px solid #0d6efd;
  background: #f8fbff;
}

.role-user2 {
  border-left: 6px solid #198754;
  background: #f4fbf7;
}

.badge-admin {
  background-color: #fde68a;
  color: #92400e;
}

.badge-user1 {
  background-color: #dbeafe;
  color: #1d4ed8;
}

.badge-user2 {
  background-color: #d1fae5;
  color: #065f46;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
}

.stat-card {
  background: #ffffff;
  padding: 18px 20px;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
}

.stat-label {
  font-size: 13px;
  color: #64748b;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #0f172a;
}

.role-notice {
  padding: 12px 16px;
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 20px;
  background-color: #ecfdf5;
  border: 1px solid #a7f3d0;
  color: #065f46;
}

.brand-header {
  text-align: center;
  margin-bottom: 18px;
}

.brand-header h1 {
  margin: 0 0 4px 0;
  font-size: 22px;
  color: #0f172a;
}

.brand-header p {
  margin: 0;
  font-size: 14px;
  color: #64748b;
}

.field-error {
  color: #dc3545;
  font-size: 12px;
  margin: -6px 0 10px 2px;
}

.admin-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

@media (max-width: 768px) {
  .admin-grid {
    grid-template-columns: 1fr;
  }
}

.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.filter-tab {
  padding: 6px 14px;
  border-radius: 9999px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #475569;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.filter-tab.active {
  background: #0d6efd;
  border-color: #0d6efd;
  color: #ffffff;
}

.not-found-code {
  font-size: 56px;
  font-weight: 800;
  color: #0d6efd;
  line-height: 1;
}

.status-pill {
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid transparent;
  cursor: pointer;
}

.status-pill:disabled {
  cursor: default;
  opacity: 0.85;
}

.status-pill.done {
  background: #dcfce7;
  color: #166534;
  border-color: #bbf7d0;
}

.status-pill.pending {
  background: #fef3c7;
  color: #92400e;
  border-color: #fde68a;
}

.cat-tag {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 12px;
  background: #e2e8f0;
  color: #334155;
}

.file-link {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 6px;
  font-size: 12px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
}
```

### 3.4 สร้าง `frontend/src/stores/auth.js` (Pinia Store)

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

### 3.5 สร้าง `frontend/src/router/index.js` (แยกหน้า 3 สิทธิ์ + หน้า 404 + Navigation Guard)

```js
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'
import NotFoundView from '../views/NotFoundView.vue'

const roleHome = (role) => {
  if (role === 'admin') return '/admin'
  if (role === 'user2') return '/staff'
  return '/officer'
}

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'Login', component: LoginView },
    { path: '/register', name: 'Register', component: RegisterView },
    { path: '/admin', name: 'Admin', component: DashboardView, meta: { requiresAuth: true, role: 'admin' } },
    { path: '/officer', name: 'Officer', component: DashboardView, meta: { requiresAuth: true, role: 'user1' } },
    { path: '/staff', name: 'Staff', component: DashboardView, meta: { requiresAuth: true, role: 'user2' } },
    { path: '/dashboard', name: 'Dashboard', component: DashboardView, meta: { requiresAuth: true } },
    { path: '/', name: 'Home', component: DashboardView, meta: { requiresAuth: true } },
    { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFoundView }
  ]
})

router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  // หากหน้าปลายทางต้องล็อกอิน แต่ผู้ใช้ยังไม่ล็อกอิน ให้ส่งไปหน้า Login
  if (to.meta.requiresAuth && !authStore.isAuthenticated && to.name !== 'Login') {
    return { name: 'Login' }
  }

  // หากล็อกอินอยู่แล้ว ไม่ให้เข้าหน้า Login หรือ Register ซ้ำ
  if ((to.name === 'Login' || to.name === 'Register') && authStore.isAuthenticated) {
    return roleHome(authStore.userRole)
  }

  // ส่งหน้าแรก (/) หรือ /dashboard ไปยังหน้าเฉพาะตามสิทธิ์
  if (authStore.isAuthenticated && (to.path === '/' || to.path === '/dashboard')) {
    return roleHome(authStore.userRole)
  }

  // ป้องกันการเข้าหน้าของสิทธิ์อื่น
  if (to.meta.role && to.meta.role !== authStore.userRole) {
    return roleHome(authStore.userRole)
  }
})

export default router
```

### 3.6 แก้ไข `frontend/index.html`, `frontend/src/App.vue` และ `frontend/src/main.js`

**`frontend/index.html`**
```html
<!DOCTYPE html>
<html lang="th">
  <head>
    <meta charset="UTF-8">
    <link rel="icon" href="/favicon.ico">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ระบบบริหารจัดการงาน (TaskOps)</title>
  </head>
  <body>
    <div id="app"></div>
    <!-- แก้จาก /src/main.ts เป็น /src/main.js -->
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

**`frontend/src/App.vue`**
```vue
<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <RouterView />
</template>
```

**`frontend/src/main.js`**
```js
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/main.css' // <-- เพิ่มบรรทัดนี้เพื่อเรียกใช้ CSS ทุกหน้า

createApp(App).use(createPinia()).use(router).mount('#app')
```

### 3.7 สร้าง `frontend/src/views/LoginView.vue`

```vue
<script setup>
import { ref } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const submitted = ref(false)
const errorMessage = ref('')
const isLoading = ref(false)

const authStore = useAuthStore()
const router = useRouter()
const route = useRoute()

async function handleLogin() {
  submitted.value = true
  errorMessage.value = ''
  if (!username.value.trim() || !password.value) {
    errorMessage.value = 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน'
    return
  }

  isLoading.value = true
  try {
    await authStore.login(username.value.trim(), password.value)
    router.push(route.query.redirect || '/')
  } catch (err) {
    errorMessage.value = err.message
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="auth-box">
    <div class="brand-header">
      <h1>ระบบบริหารจัดการงาน (TaskOps)</h1>
      <p>เข้าสู่ระบบเพื่อจัดการงานและติดตามสถานะตามสิทธิ์</p>
    </div>
    <div class="card">
      <h2 style="text-align: center; margin-top: 0">เข้าสู่ระบบ</h2>
      <form @submit.prevent="handleLogin">
        <label>ชื่อผู้ใช้ (Username)</label>
        <input id="username" v-model="username" class="input" type="text" placeholder="กรอกชื่อผู้ใช้" />
        <div v-if="submitted && !username.trim()" class="field-error">กรุณากรอกชื่อผู้ใช้</div>

        <label>รหัสผ่าน (Password)</label>
        <div class="row" style="margin-bottom: 10px">
          <input
            id="password"
            v-model="password"
            class="input"
            :type="showPassword ? 'text' : 'password'"
            placeholder="กรอกรหัสผ่าน"
            style="flex: 1; margin-bottom: 0"
          />
          <button type="button" class="btn btn-gray" @click="showPassword = !showPassword">
            {{ showPassword ? 'ซ่อน' : 'แสดง' }}
          </button>
        </div>
        <div v-if="submitted && !password" class="field-error">กรุณากรอกรหัสผ่าน</div>

        <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>
        <button type="submit" class="btn" style="width: 100%" :disabled="isLoading">
          {{ isLoading ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ (Login)' }}
        </button>
      </form>
      <p style="text-align: center; margin-bottom: 0">
        ยังไม่มีบัญชี? <RouterLink :to="{ name: 'Register' }">สมัครสมาชิกที่นี่</RouterLink>
      </p>
    </div>
  </div>
</template>
```

### 3.8 สร้าง `frontend/src/views/RegisterView.vue`

```vue
<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const form = ref({ username: '', password: '', confirm: '', role: 'user1' })
const errorMessage = ref('')
const isLoading = ref(false)

const authStore = useAuthStore()
const router = useRouter()

async function handleRegister() {
  errorMessage.value = ''
  const { username, password, confirm, role } = form.value
  if (username.trim().length < 3) return (errorMessage.value = 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร')
  if (password.length < 4) return (errorMessage.value = 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร')
  if (password !== confirm) return (errorMessage.value = 'รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน')

  isLoading.value = true
  try {
    await authStore.register(username.trim(), password, role)
    alert('สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ')
    router.push({ name: 'Login' })
  } catch (err) {
    errorMessage.value = err.message
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="auth-box">
    <div class="brand-header">
      <h1>ระบบบริหารจัดการงาน (TaskOps)</h1>
      <p>สร้างบัญชีใหม่และเลือกระดับสิทธิ์การใช้งาน</p>
    </div>
    <div class="card">
      <h2 style="text-align: center; margin-top: 0">สมัครสมาชิก</h2>
      <form @submit.prevent="handleRegister">
        <label>ชื่อผู้ใช้ (Username)</label>
        <input v-model="form.username" class="input" type="text" placeholder="อย่างน้อย 3 ตัวอักษร" required />
        <div v-if="form.username && form.username.trim().length < 3" class="field-error">
          ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร
        </div>

        <label>รหัสผ่าน (Password)</label>
        <input v-model="form.password" class="input" type="password" placeholder="อย่างน้อย 4 ตัวอักษร" required />
        <div v-if="form.password && form.password.length < 4" class="field-error">
          รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร
        </div>

        <label>ยืนยันรหัสผ่าน</label>
        <input v-model="form.confirm" class="input" type="password" placeholder="กรอกรหัสผ่านอีกครั้ง" required />
        <div v-if="form.confirm && form.confirm !== form.password" class="field-error">
          รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน
        </div>

        <label>ระดับผู้ใช้งาน (Role)</label>
        <select v-model="form.role" class="input">
          <option value="user1">เจ้าหน้าที่ปฏิบัติการ (Officer / User 1)</option>
          <option value="user2">พนักงานทั่วไป (Staff / User 2)</option>
          <option value="admin">ผู้ดูแลระบบ (Administrator / Admin)</option>
        </select>

        <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>
        <button type="submit" class="btn" style="width: 100%" :disabled="isLoading">
          {{ isLoading ? 'กำลังบันทึก...' : 'สมัครสมาชิก' }}
        </button>
      </form>
      <p style="text-align: center; margin-bottom: 0">
        มีบัญชีอยู่แล้ว? <RouterLink :to="{ name: 'Login' }">เข้าสู่ระบบ</RouterLink>
      </p>
    </div>
  </div>
</template>
```

### 3.9 สร้าง `frontend/src/views/DashboardView.vue`

```vue
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { api } from '../api'

const authStore = useAuthStore()
const router = useRouter()

const roleConfig = {
  admin: {
    title: 'ศูนย์ควบคุมผู้ดูแลระบบ (Admin)',
    subtitle: 'จัดการงานและตรวจสอบข้อมูลของทุกคนในระบบ',
    badge: 'ผู้ดูแลระบบ (Admin)',
    headerClass: 'role-admin',
    badgeClass: 'badge-admin'
  },
  user1: {
    title: 'หน้าจัดการงาน (Officer)',
    subtitle: 'สร้าง แก้ไข และลบรายการงานในความรับผิดชอบของคุณ',
    badge: 'เจ้าหน้าที่ปฏิบัติการ (Officer)',
    headerClass: 'role-user1',
    badgeClass: 'badge-user1'
  },
  user2: {
    title: 'หน้าติดตามงาน (Staff)',
    subtitle: 'ดูงานทั้งหมดและอัปเดตข้อมูลของคุณ (ไม่มีสิทธิ์ลบ)',
    badge: 'พนักงานทั่วไป (Staff)',
    headerClass: 'role-user2',
    badgeClass: 'badge-user2'
  }
}

const profile = ref(null)
const currentRole = computed(() => profile.value?.role || authStore.userRole)
const activeConfig = computed(() => roleConfig[currentRole.value] || roleConfig.user1)
const categories = ref([])
const items = ref([])
const users = ref([])
const msg = ref({ error: '', ok: '' })

// ค้นหา กรองด่วน และแบ่งหน้า
const search = ref('')
const filterCat = ref('')
const quickFilter = ref('all')
const page = ref(1)
const pageSize = 5

// ฟอร์มเพิ่มและแก้ไข (รวมเป็น Object เพื่อให้จำง่าย)
const emptyForm = () => ({ title: '', description: '', category_id: '', file: null })
const form = ref(emptyForm())
const newCat = ref({ name: '', description: '' })
const showCreateForm = ref(false)
const edit = ref(null)
const fileInput = ref(null)

const currentUserId = computed(() => profile.value?.userId || profile.value?.id)
const canManage = (item) => profile.value?.role === 'admin' || item.user_id === currentUserId.value
const formatDate = (val) => (val ? new Date(val).toLocaleDateString('th-TH', { day: '2-digit', month: 'short', year: '2-digit' }) : '-')
const filteredItems = computed(() => {
  if (quickFilter.value === 'mine') return items.value.filter((item) => item.user_id === currentUserId.value)
  if (quickFilter.value === 'pending') return items.value.filter((item) => !item.completed)
  if (quickFilter.value === 'completed') return items.value.filter((item) => Boolean(item.completed))
  return items.value
})
const totalPages = computed(() => Math.max(1, Math.ceil(filteredItems.value.length / pageSize)))
const pagedItems = computed(() => filteredItems.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const stats = computed(() => {
  const total = items.value.length
  const completed = items.value.filter((item) => Boolean(item.completed)).length
  return { total, completed, pending: total - completed }
})

function notify(okText) {
  msg.value = { error: '', ok: okText }
  setTimeout(() => (msg.value.ok = ''), 3000)
}

function toFormData(obj) {
  const fd = new FormData()
  for (const [k, v] of Object.entries(obj)) {
    if (v !== null && v !== undefined) fd.append(k, v)
  }
  return fd
}

async function fetchItems() {
  msg.value.error = ''
  try {
    const q = new URLSearchParams()
    if (search.value.trim()) q.append('search', search.value.trim())
    if (filterCat.value) q.append('category_id', filterCat.value)
    items.value = (await api(`/items?${q}`)).data
    page.value = 1
  } catch (err) {
    msg.value.error = err.message
  }
}

onMounted(async () => {
  try {
    profile.value = (await api('/profile')).data
    categories.value = (await api('/categories')).data
    if (currentRole.value === 'admin') {
      users.value = (await api('/users')).data
    }
    await fetchItems()
  } catch (err) {
    msg.value.error = err.message
  }
})

function setQuickFilter(val) {
  quickFilter.value = val
  page.value = 1
}

async function handleCreateCategory() {
  if (!newCat.value.name.trim()) return (msg.value.error = 'กรุณากรอกชื่อหมวดหมู่')
  try {
    const res = await api('/categories', { method: 'POST', body: newCat.value })
    newCat.value = { name: '', description: '' }
    categories.value = (await api('/categories')).data
    notify(res.message || 'เพิ่มหมวดหมู่สำเร็จ')
  } catch (err) {
    msg.value.error = err.message
  }
}

async function handleCreate() {
  if (!form.value.title.trim()) return (msg.value.error = 'กรุณากรอกหัวข้อรายการก่อนบันทึก')
  try {
    const res = await api('/items', { method: 'POST', body: toFormData(form.value) })
    form.value = emptyForm()
    showCreateForm.value = false
    if (fileInput.value) fileInput.value.value = ''
    notify(res.message || 'บันทึกข้อมูลสำเร็จ')
    await fetchItems()
  } catch (err) {
    msg.value.error = err.message
  }
}

async function toggleCompleted(item) {
  if (!canManage(item)) return
  try {
    const payload = {
      title: item.title,
      description: item.description || '',
      category_id: item.category_id || '',
      completed: !item.completed
    }
    await api(`/items/${item.id}`, { method: 'PUT', body: toFormData(payload) })
    notify(item.completed ? 'เปลี่ยนสถานะเป็นรอดำเนินการ' : 'ทำเครื่องหมายเสร็จสิ้นแล้ว')
    await fetchItems()
  } catch (err) {
    msg.value.error = err.message
  }
}

function startEdit(item) {
  edit.value = {
    id: item.id,
    title: item.title,
    description: item.description || '',
    category_id: item.category_id || '',
    completed: Boolean(item.completed),
    file: null
  }
}

async function handleUpdate() {
  if (!edit.value.title.trim()) return (msg.value.error = 'หัวข้อรายการต้องไม่เป็นค่าว่าง')
  try {
    const { id, ...payload } = edit.value
    const res = await api(`/items/${id}`, { method: 'PUT', body: toFormData(payload) })
    edit.value = null
    notify(res.message || 'อัปเดตรายการสำเร็จ')
    await fetchItems()
  } catch (err) {
    msg.value.error = err.message
  }
}

async function handleDelete(item) {
  if (!confirm(`ยืนยันการลบรายการ "${item.title}" ใช่หรือไม่?`)) return
  try {
    const res = await api(`/items/${item.id}`, { method: 'DELETE' })
    notify(res.message || 'ลบรายการสำเร็จ')
    await fetchItems()
  } catch (err) {
    msg.value.error = err.message
  }
}

function handleLogout() {
  authStore.logout()
  router.push({ name: 'Login' })
}
</script>

<template>
  <div class="container">
    <!-- แถบผู้ใช้ด้านบน -->
    <div class="card row between" :class="activeConfig.headerClass">
      <div>
        <h2 style="margin: 0 0 4px 0">{{ activeConfig.title }}</h2>
        <div style="font-size: 13px; opacity: 0.85; margin-bottom: 6px">{{ activeConfig.subtitle }}</div>
        <div v-if="profile" style="font-size: 14px">
          ผู้ใช้: <strong>{{ profile.username }}</strong> |
          สิทธิ์: <span class="badge" :class="activeConfig.badgeClass">{{ activeConfig.badge }}</span>
        </div>
      </div>
      <button class="btn btn-red" @click="handleLogout">ออกจากระบบ (Logout)</button>
    </div>

    <!-- สรุปภาพรวมเฉพาะ Admin -->
    <div v-if="currentRole === 'admin'" class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">งานทั้งหมดในระบบ</div>
        <div class="stat-value">{{ stats.total }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">เสร็จสิ้นแล้ว</div>
        <div class="stat-value" style="color: #198754">{{ stats.completed }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">รอดำเนินการ</div>
        <div class="stat-value" style="color: #d97706">{{ stats.pending }}</div>
      </div>
    </div>

    <!-- แถบแจ้งสิทธิ์เฉพาะ Staff -->
    <div v-if="currentRole === 'user2'" class="role-notice">
      สิทธิ์พนักงานทั่วไป สามารถดูรายการงานทั้งหมด เพิ่มงาน และแก้ไขงานของตนเองได้ แต่ไม่สามารถลบรายการได้
    </div>

    <!-- ส่วนจัดการระบบเฉพาะ Admin -->
    <div v-if="currentRole === 'admin'" class="admin-grid">
      <div class="card" style="margin-bottom: 0">
        <h3 style="margin-top: 0">เพิ่มหมวดหมู่ใหม่</h3>
        <form @submit.prevent="handleCreateCategory">
          <input v-model="newCat.name" type="text" class="input" placeholder="ชื่อหมวดหมู่ *" required />
          <input v-model="newCat.description" type="text" class="input" placeholder="คำอธิบายหมวดหมู่ (ไม่บังคับ)" />
          <button type="submit" class="btn btn-green" style="width: 100%">บันทึกหมวดหมู่</button>
        </form>
      </div>

      <div class="card" style="margin-bottom: 0">
        <h3 style="margin-top: 0">รายชื่อสมาชิกในระบบ ({{ users.length }} คน)</h3>
        <div class="table-wrap" style="margin-top: 0; max-height: 210px; overflow-y: auto">
          <table>
            <thead>
              <tr>
                <th>ชื่อผู้ใช้</th>
                <th>สิทธิ์</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in users" :key="u.id">
                <td><strong>{{ u.username }}</strong></td>
                <td><span class="badge" :class="roleConfig[u.role]?.badgeClass">{{ roleConfig[u.role]?.badge || u.role }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div v-if="msg.ok" class="alert alert-ok">{{ msg.ok }}</div>
    <div v-if="msg.error" class="alert">{{ msg.error }}</div>

    <!-- ฟอร์มเพิ่มข้อมูลใหม่ + แนบไฟล์ -->
    <div v-if="showCreateForm" class="card">
      <div class="row between" style="margin-bottom: 10px">
        <h3 style="margin: 0">เพิ่มข้อมูลใหม่</h3>
        <button type="button" class="btn btn-gray" @click="showCreateForm = false">ปิดฟอร์ม</button>
      </div>
      <form @submit.prevent="handleCreate">
        <div class="row">
          <input v-model="form.title" type="text" class="input" placeholder="หัวข้อรายการ *" style="flex: 2" required />
          <select v-model="form.category_id" class="input" style="flex: 1">
            <option value="">-- เลือกหมวดหมู่ --</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
        </div>
        <input v-model="form.description" type="text" class="input" placeholder="รายละเอียดเพิ่มเติม" />
        <div class="row between">
          <div>
            <label style="font-size: 14px">แนบไฟล์ประกอบ: </label>
            <input ref="fileInput" type="file" @change="(e) => (form.file = e.target.files[0] || null)" />
          </div>
          <button type="submit" class="btn">บันทึกข้อมูล</button>
        </div>
      </form>
    </div>

    <!-- ค้นหาและตารางข้อมูล -->
    <div class="card">
      <div class="row between" style="margin-bottom: 12px">
        <h3 style="margin: 0">รายการข้อมูลทั้งหมด</h3>
        <button type="button" class="btn" @click="showCreateForm = !showCreateForm">
          {{ showCreateForm ? 'ซ่อนฟอร์ม' : '+ เพิ่มงานใหม่' }}
        </button>
      </div>
      <div class="filter-tabs">
        <button
          v-for="tab in [
            { key: 'all', label: 'ทั้งหมด' },
            { key: 'mine', label: 'งานของฉัน' },
            { key: 'pending', label: 'รอดำเนินการ' },
            { key: 'completed', label: 'เสร็จสิ้นแล้ว' }
          ]"
          :key="tab.key"
          type="button"
          class="filter-tab"
          :class="{ active: quickFilter === tab.key }"
          @click="setQuickFilter(tab.key)"
        >
          {{ tab.label }}
        </button>
      </div>
      <div class="row" style="margin-bottom: 12px">
        <input
          v-model="search"
          type="text"
          class="input"
          placeholder="ค้นหาตามหัวข้อหรือรายละเอียด..."
          style="flex: 2; margin-bottom: 0"
          @keyup.enter="fetchItems"
        />
        <select v-model="filterCat" class="input" style="flex: 1; margin-bottom: 0" @change="fetchItems">
          <option value="">ทุกหมวดหมู่</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
        <button class="btn btn-gray" @click="fetchItems">ค้นหา</button>
      </div>

      <p v-if="filteredItems.length === 0" style="text-align: center; color: #666">ไม่พบข้อมูลรายการ</p>

      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>สถานะ</th>
              <th>หมวดหมู่</th>
              <th>หัวข้อ</th>
              <th>รายละเอียด</th>
              <th>ไฟล์แนบ</th>
              <th>วันที่สร้าง</th>
              <th>เจ้าของข้อมูล</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in pagedItems" :key="item.id">
              <template v-if="edit?.id === item.id">
                <td><label><input v-model="edit.completed" type="checkbox" /> เสร็จสิ้น</label></td>
                <td>
                  <select v-model="edit.category_id" class="input" style="margin-bottom: 0">
                    <option value="">ไม่ระบุ</option>
                    <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                  </select>
                </td>
                <td><input v-model="edit.title" type="text" class="input" style="margin-bottom: 0" required /></td>
                <td><input v-model="edit.description" type="text" class="input" style="margin-bottom: 0" /></td>
                <td><input type="file" @change="(e) => (edit.file = e.target.files[0] || null)" /></td>
                <td>{{ formatDate(item.created_at) }}</td>
                <td>{{ item.owner_name || '-' }}</td>
                <td>
                  <button class="btn btn-green" style="margin-right: 4px" @click="handleUpdate">บันทึก</button>
                  <button class="btn btn-gray" @click="edit = null">ยกเลิก</button>
                </td>
              </template>

              <template v-else>
                <td>
                  <button
                    type="button"
                    class="status-pill"
                    :class="item.completed ? 'done' : 'pending'"
                    :disabled="!canManage(item)"
                    @click="toggleCompleted(item)"
                  >
                    {{ item.completed ? '✅ เสร็จสิ้น' : '⏳ รอดำเนินการ' }}
                  </button>
                </td>
                <td><span v-if="item.category_name" class="cat-tag">{{ item.category_name }}</span><span v-else>-</span></td>
                <td><strong>{{ item.title }}</strong></td>
                <td>{{ item.description || '-' }}</td>
                <td>
                  <a v-if="item.file_path" class="file-link" :href="`http://localhost:3000${item.file_path}`" target="_blank">📎 เปิดไฟล์</a>
                  <span v-else>-</span>
                </td>
                <td style="white-space: nowrap; color: #64748b">{{ formatDate(item.created_at) }}</td>
                <td>{{ item.owner_name || '-' }}</td>
                <td>
                  <template v-if="canManage(item)">
                    <button class="btn btn-gray" style="margin-right: 4px" @click="startEdit(item)">แก้ไข</button>
                    <button v-if="profile?.role !== 'user2'" class="btn btn-red" @click="handleDelete(item)">ลบ</button>
                  </template>
                  <span v-else style="color: #888; font-size: 13px">ดูได้อย่างเดียว</span>
                </td>
              </template>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="filteredItems.length > 0" class="row between" style="margin-top: 12px; font-size: 14px">
        <span>แสดงหน้า {{ page }} จาก {{ totalPages }} (ทั้งหมด {{ filteredItems.length }} รายการ)</span>
        <div class="row">
          <button :disabled="page <= 1" class="btn btn-gray" @click="page--">ก่อนหน้า</button>
          <button :disabled="page >= totalPages" class="btn btn-gray" @click="page++">ถัดไป</button>
        </div>
      </div>
    </div>
  </div>
</template>
```

### 3.10 สร้าง `frontend/src/views/NotFoundView.vue` (หน้า 404)

```vue
<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="auth-box">
    <div class="card" style="text-align: center">
      <div class="not-found-code">404</div>
      <h2 style="margin: 8px 0">ไม่พบหน้าที่คุณต้องการ</h2>
      <p style="color: #64748b; font-size: 14px; margin-bottom: 20px">
        ลิงก์นี้อาจไม่ถูกต้อง หรือหน้าเว็บถูกย้ายไปยังเส้นทางอื่นแล้ว
      </p>
      <RouterLink to="/" class="btn" style="text-decoration: none">กลับสู่หน้าหลัก</RouterLink>
    </div>
  </div>
</template>
```
---

## ขั้นตอนที่ 4: ระบบทดสอบอัตโนมัติ (Unit / Integration / E2E)

### 4.1 Unit Test (`backend/tests/unit.test.js`)

```js
import { describe, it, expect, vi } from 'vitest';
const jwt = require('jsonwebtoken');
const { verifyToken, JWT_SECRET } = require('../middleware/auth');

describe('Unit Test: verifyToken Middleware', () => {
  it('UNIT-001: ปฏิเสธคำขอด้วยสถานะ 401 เมื่อไม่มี Token', () => {
    const req = { headers: {} };
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();

    verifyToken(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('UNIT-002: ถอดรหัส Token ที่ถูกต้องและเรียก next() ได้', () => {
    const token = jwt.sign({ userId: 'u-001', username: 'asd', role: 'admin' }, JWT_SECRET);
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();

    verifyToken(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(req.user.role).toBe('admin');
  });
});
```

### 4.2 Integration Test (`backend/tests/integration.test.js`)

```js
import { describe, it, expect } from 'vitest';
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../index');
const { JWT_SECRET } = require('../middleware/auth');

describe('Integration Test: RESTful API', () => {
  it('INT-001: POST /api/login คืนค่า 400 เมื่อส่งข้อมูลไม่ครบ', async () => {
    const res = await request(app).post('/api/login').send({ username: '' });
    expect(res.statusCode).toBe(400);
  });

  it('INT-002: GET /api/profile คืนค่า 200 เมื่อแนบ Bearer Token ถูกต้อง', async () => {
    const token = jwt.sign({ userId: 'u-001', username: 'asd', role: 'admin' }, JWT_SECRET);
    const res = await request(app).get('/api/profile').set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.data.username).toBe('asd');
  });

  it('INT-003: GET /api/users คืนค่า 403 เมื่อผู้ใช้ไม่ใช่ admin', async () => {
    const token = jwt.sign({ userId: 'u-002', username: 'off', role: 'user1' }, JWT_SECRET);
    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(403);
  });

  it('INT-004: POST /api/categories คืนค่า 403 เมื่อผู้ใช้ไม่ใช่ admin', async () => {
    const token = jwt.sign({ userId: 'u-002', username: 'off', role: 'user1' }, JWT_SECRET);
    const res = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'หมวดทดสอบ' });
    expect(res.statusCode).toBe(403);
  });
});
```

### 4.3 E2E Test (`frontend/tests/e2e.spec.js`)

```js
import { test, expect } from '@playwright/test';

const TEST_USER = 'asd';
const TEST_PASS = '1234'; // แก้ให้ตรงกับรหัสผ่านจริงที่ใช้ทดสอบ

test.describe('E2E Workflow Tests', () => {
  test('E2E-001: ผู้ใช้เข้าสู่ระบบสำเร็จ', async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await page.locator('#username').fill(TEST_USER);
    await page.locator('#password').fill(TEST_PASS);
    await page.locator('button[type="submit"]').click();

    await expect(page).toHaveURL(/.*\/(admin|officer|staff)/);
    await expect(page.getByRole('heading', { level: 2 })).toContainText(/ศูนย์ควบคุมผู้ดูแลระบบ|หน้าจัดการงาน|หน้าติดตามงาน/);
  });

  test('E2E-002: ผู้ใช้ส่งข้อมูลสำเร็จ', async ({ page }) => {
    await page.goto('http://localhost:5173/login');
    await page.locator('#username').fill(TEST_USER);
    await page.locator('#password').fill(TEST_PASS);
    await page.locator('button[type="submit"]').click();

    const itemTitle = `ทดสอบระบบ ${Date.now()}`;
    await page.getByRole('button', { name: '+ เพิ่มงานใหม่' }).click();
    await page.getByPlaceholder('หัวข้อรายการ *').fill(itemTitle);
    await page.getByRole('button', { name: 'บันทึกข้อมูล' }).click();

    await expect(page.getByText('บันทึกข้อมูลสำเร็จ')).toBeVisible();
  });
});
```

> หมายเหตุ: หากจะรัน E2E ด้วย `npm run test:e2e` ใน `frontend` ให้เปิด Backend และ Frontend พร้อมสร้างผู้ใช้ทดสอบ `asd` (รหัสผ่าน `1234`) ไว้ก่อน
---

## ขั้นตอนที่ 5: เตรียมไฟล์ DevOps (`Docker + Docker Compose + GitLab CI/CD`)

**`backend/Dockerfile`**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
RUN mkdir -p uploads
EXPOSE 3000
CMD ["node", "index.js"]
```

**`backend/.dockerignore`**
```text
node_modules
uploads/*
.git
.env
```

**`frontend/nginx.conf`**
```nginx
server {
  listen 80;
  server_name _;

  root /usr/share/nginx/html;
  index index.html;

  # รองรับ Vue Router History Mode (/admin, /officer, /staff)
  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

**`frontend/Dockerfile`**
```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**`frontend/.dockerignore`**
```text
node_modules
dist
.git
test-results
playwright-report
*.log
```

**`docker-compose.yaml` (วางที่ root โปรเจกต์)**
```yaml
services:
  db:
    image: mariadb:11
    restart: unless-stopped
    environment:
      MARIADB_ROOT_PASSWORD: ${DB_PASSWORD:-1234}
      MARIADB_DATABASE: ${DB_NAME:-node-jwt}
    ports:
      - "3306:3306"
    volumes:
      - mariadb_data:/var/lib/mysql
      - ./database/init.sql:/docker-entrypoint-initdb.d/init.sql:ro

  backend:
    build: ./backend
    restart: unless-stopped
    depends_on:
      - db
    environment:
      DB_HOST: db
      DB_USER: ${DB_USER:-root}
      DB_PASSWORD: ${DB_PASSWORD:-1234}
      DB_NAME: ${DB_NAME:-node-jwt}
      JWT_SECRET: ${JWT_SECRET:-competition-secret-key}
    ports:
      - "3000:3000"
    volumes:
      - ./backend/uploads:/app/uploads

  frontend:
    build: ./frontend
    restart: unless-stopped
    depends_on:
      - backend
    ports:
      - "8080:80"

volumes:
  mariadb_data:
```

**`.gitlab-ci.yml` (วางที่ root โปรเจกต์)**
```yaml
# GitLab CI/CD Pipeline ครบ 4 ขั้นตอน: build -> test -> push -> deploy
# สามารถปรับตัวแปร CI_REGISTRY และ URL ของ Registry ให้ตรงกับเครื่องเซิร์ฟเวอร์ในวันแข่งขันได้ทันที

stages:
  - build
  - test
  - push
  - deploy

variables:
  IMAGE_BACKEND: "$CI_REGISTRY_IMAGE/backend:$CI_COMMIT_SHORT_SHA"
  IMAGE_FRONTEND: "$CI_REGISTRY_IMAGE/frontend:$CI_COMMIT_SHORT_SHA"

build_frontend:
  stage: build
  image: node:22-alpine
  script:
    - cd frontend
    - npm ci
    - npm run build
  artifacts:
    paths:
      - frontend/dist/
    expire_in: 1 hour

test_backend:
  stage: test
  image: node:22-alpine
  script:
    - cd backend
    - npm ci
    - npm test

push_images:
  stage: push
  image: docker:27
  services:
    - docker:27-dind
  only:
    - main
  script:
    - docker login -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD" "$CI_REGISTRY"
    - docker build -t "$IMAGE_BACKEND" ./backend
    - docker build -t "$IMAGE_FRONTEND" ./frontend
    - docker push "$IMAGE_BACKEND"
    - docker push "$IMAGE_FRONTEND"

deploy_production:
  stage: deploy
  only:
    - main
  script:
    - docker compose up -d --build
```
---

## ขั้นตอนที่ 6: โค้ด Mermaid สำหรับวาดผังงานใน Draw.io

เปิดโปรแกรม **Draw.io** > **Arrange** > **Insert** > **Advanced** > **Mermaid...** แล้ววางโค้ดด้านล่าง

### 6.1 Class Diagram (ฐานข้อมูล 3 ตาราง)

```mermaid
classDiagram
    class Users {
        +VARCHAR(36) id [PK]
        +VARCHAR(255) username
        +VARCHAR(255) password
        +VARCHAR(20) role
        +DATETIME registered
        +DATETIME last_login
    }
    class Categories {
        +INT id [PK]
        +VARCHAR(100) name
        +TEXT description
    }
    class Items {
        +VARCHAR(36) id [PK]
        +VARCHAR(36) user_id [FK]
        +INT category_id [FK]
        +VARCHAR(255) title
        +TEXT description
        +VARCHAR(255) file_path
        +TINYINT(1) completed
        +DATETIME created_at
    }
    Users "1" --> "0..*" Items : สร้างรายการ
    Categories "1" --> "0..*" Items : จัดหมวดหมู่
```

### 6.2 Login Flow (ผังงานการเข้าสู่ระบบ)

```mermaid
flowchart TD
    Start([เริ่มต้น]) --> Input[/กรอก Username และ Password/]
    Input --> Check{ข้อมูลครบหรือไม่?}
    Check -- ไม่ครบ --> Err1[แจ้งเตือนกรุณากรอกข้อมูล] --> Input
    Check -- ครบ --> API[ส่ง POST /api/login]
    API --> Auth{รหัสผ่าน bcrypt ถูกต้อง?}
    Auth -- ผิด --> Err2[คืนค่า 401 แจ้งเตือน Error] --> Input
    Auth -- ถูก --> JWT[สร้าง JWT Token + อัปเดต last_login]
    JWT --> Save[เก็บ Token ลง Pinia / localStorage]
    Save --> Role{แยกหน้าตาม Role}
    Role -- admin --> AdminPage[ไปหน้า /admin]
    Role -- user1 --> OfficerPage[ไปหน้า /officer]
    Role -- user2 --> StaffPage[ไปหน้า /staff]
    AdminPage --> End([สิ้นสุด])
    OfficerPage --> End
    StaffPage --> End
```

---

## ขั้นตอนที่ 7: คำสั่งรันทั้งระบบและนำขึ้น GitHub

### รันทดสอบทั้งระบบ (แบบปกติ)
```bash
# Terminal 1: รัน Back-end (http://localhost:3000)
cd backend
npm start

# Terminal 2: รัน Front-end (http://localhost:5173)
cd frontend
npm run dev
```

### รันทั้งระบบด้วย Docker Compose
```bash
docker compose up -d --build
# Frontend: http://localhost:8080 | Backend: http://localhost:3000 | MariaDB: 3306
```

### นำขึ้น Git / GitHub / GitLab (อย่าลืมสร้าง `.gitignore` ก่อน)
```bash
git init
git add .
git commit -m "feat: full-stack web application"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

---

## เช็กลิสต์ตรวจรับงานก่อนส่งกรรมการ

1. ฐานข้อมูล `node-jwt` (MariaDB/MySQL) มีครบ 3 ตาราง (`users`, `categories`, `items`) เชื่อม Foreign Key ครบ และมีหมวดหมู่ตั้งต้น 3 รายการ.
2. สมัครและทดสอบล็อกอินครบ 3 สิทธิ์พร้อมหน้าจอแยก:
   - **`admin`** เข้าหน้า `/admin` เห็นการ์ดสรุป, เพิ่มหมวดหมู่, ดูรายชื่อสมาชิก, และแก้ไข/ลบงานได้ทุกคน.
   - **`user1`** เข้าหน้า `/officer` เห็นงานทั้งหมด, เพิ่ม/แก้ไข/ลบได้เฉพาะงานของตนเอง, และดูงานผู้อื่นได้.
   - **`user2`** เข้าหน้า `/staff` เห็นแถบแจ้งสิทธิ์, เพิ่ม/แก้ไขได้เฉพาะงานของตนเอง แต่ไม่มีปุ่มลบ (และ API บล็อก `403` หากยิงตรง).
   - ทดสอบพิมพ์ URL มั่ว (เช่น `/abc`) ต้องขึ้นหน้า `404` และพิมพ์ URL ข้ามสิทธิ์ต้องเด้งกลับหน้าตัวเอง.
3. ทดสอบคลิกสลับสถานะ 1 คลิก, ปุ่ม `+ เพิ่มงานใหม่`, กรองด่วน, อัปโหลดไฟล์, ค้นหาคำ, กรองหมวดหมู่, และ Pagination ทำงานได้จริง.
4. รัน `npm test` ใน `backend` ผ่าน 6/6 และ `npm run build` ใน `frontend` ผ่านไม่มี Error.