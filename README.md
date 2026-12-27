# Full-Stack Web Application (Vue 3 + Node.js + MariaDB / MySQL)

โปรเจกต์เว็บแอปพลิเคชันจัดการข้อมูลฉบับย่อ (EXAM-LITE) สำหรับการแข่งขันทักษะวิชาชีพ รายการที่ 58 (ส่วนที่ 4: ซอฟต์แวร์และการประยุกต์)

---

## โครงสร้างโปรเจกต์

```
project-root/
├── database/
│   └── init.sql                 # คำสั่ง SQL สร้างฐานข้อมูลและ 3 ตาราง
├── backend/
│   ├── lib/
│   │   └── db.js                # เชื่อมต่อฐานข้อมูล MySQL
│   ├── middleware/
│   │   └── auth.js              # ตรวจสอบ JWT Token
│   ├── routes/
│   │   ├── auth.js              # API สมัครสมาชิก, เข้าสู่ระบบ, โปรไฟล์
│   │   └── items.js             # API หมวดหมู่ และ CRUD + ค้นหา + อัปโหลดไฟล์
│   ├── tests/
│   │   ├── unit.test.js         # Unit Test (Vitest)
│   │   └── integration.test.js  # Integration Test (Supertest)
│   ├── uploads/                 # โฟลเดอร์เก็บไฟล์ที่อัปโหลด
│   ├── index.js                 # Express Application Entrypoint
│   ├── package.json
│   ├── Dockerfile               # Docker Image Configuration
│   └── .dockerignore
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   │   └── main.css         # Responsive Stylesheet
│   │   ├── router/
│   │   │   └── index.js         # Vue Router + Navigation Guard
│   │   ├── stores/
│   │   │   └── auth.js          # Pinia Auth Store (State + Token)
│   │   ├── views/
│   │   │   ├── LoginView.vue    # หน้า Login
│   │   │   ├── RegisterView.vue # หน้า Register (เลือก Role)
│   │   │   └── DashboardView.vue# หน้าจัดการข้อมูล (CRUD + Upload + Filter + Pagination)
│   │   ├── api.js               # Helper เรียก Backend API + แนบ Token อัตโนมัติ
│   │   ├── App.vue
│   │   └── main.js
│   ├── tests/
│   │   └── e2e.spec.js          # E2E Test (Playwright)
│   ├── Dockerfile               # Multi-stage Docker Build + Nginx
│   ├── nginx.conf               # Nginx Config รองรับ Vue Router History Mode
│   ├── .dockerignore
│   └── package.json
├── docs/
│   ├── AI-WORKING-NOTES.md      # บันทึกสถานะและผลการตรวจสอบ
│   └── diagrams/
│       ├── 4.1-flows-and-usecase.drawio  # Login/Admin/User1/User2 Flow + Usecase
│       ├── 4.2-class-diagram.drawio      # Class Diagram (users, items, categories)
│       └── 4.3-ui-wireframes.drawio      # UI Wireframe 5 หน้าจอ
├── docker-compose.yaml          # รัน MariaDB + Backend + Frontend พร้อมกัน
├── .gitlab-ci.yml               # GitLab CI/CD 4 Stages (build, test, push, deploy)
├── EXAM-LITE.md                 # คู่มือซ้อมทำระบบฉบับย่อ
├── STUDY-EXPLAIN.md             # คำอธิบายแนวคิดและแนวตอบคำถามกรรมการ
└── README.md                    # เอกสารอธิบายระบบและ RESTful API
```

---

## ขั้นตอนการติดตั้งและรันระบบ

### 1. ฐานข้อมูล (MariaDB / MySQL)
นำคำสั่งจาก `database/init.sql` ไปรันใน DBeaver หรือ CLI (ชื่อฐานข้อมูล `node-jwt`):
```bash
mysql -u root -p < database/init.sql
```

### 2. ฝั่ง Back-end
```bash
cd backend
npm install
npm start       # ทำงานที่ http://localhost:3000
npm test        # รัน Unit & Integration Tests (Vitest)
```

### 3. ฝั่ง Front-end
```bash
cd frontend
npm install
npm run dev       # ทำงานที่ http://localhost:5173
npm run build     # Build สำหรับ Production
npm run test:e2e  # รัน E2E Test (Playwright; ต้องสมัคร off01/1234 และเปิดทั้ง 2 เซิร์ฟเวอร์ก่อน)
```

---

### 4. การรันทั้งระบบด้วย Docker Compose
```bash
docker compose up -d --build
```
- Frontend จะทำงานที่ `http://localhost:8080`
- Backend จะทำงานที่ `http://localhost:3000`
- MariaDB จะทำงานที่พอร์ต `3306` และสร้างตารางจาก `database/init.sql` อัตโนมัติ

---

## เอกสารอธิบาย RESTful API

ทุก Endpoint (ยกเว้น `/register` และ `/login`) ต้องแนบ Header:
`Authorization: Bearer <JWT_TOKEN>`

### 1. ระบบยืนยันตัวตน (Authentication)

| Method | Endpoint | คำอธิบาย | ตัวอย่าง Request Body |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/register` | สมัครสมาชิกใหม่ | `{ "username": "...", "password": "...", "role": "admin" \| "user1" \| "user2" }` |
| `POST` | `/api/login` | เข้าสู่ระบบและรับ Token | `{ "username": "...", "password": "..." }` |
| `GET` | `/api/profile` | ดึงข้อมูลผู้ใช้งานปัจจุบัน | *(Bearer Token)* |

### 2. หมวดหมู่และรายการข้อมูล (Categories & Items)

| Method | Endpoint | รูปแบบข้อมูล | คำอธิบาย |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categories` | JSON | ดึงรายชื่อหมวดหมู่ทั้งหมดสำหรับตัวกรอง |
| `GET` | `/api/items` | Query Params | ค้นหาและดึงรายการ (`?search=...&category_id=...`) |
| `POST` | `/api/items` | `multipart/form-data` | เพิ่มรายการใหม่พร้อมแนบไฟล์ (`title`, `description`, `category_id`, `file`) |
| `PUT` | `/api/items/:id` | `multipart/form-data` | แก้ไขข้อมูลและไฟล์แนบ (`title`, `description`, `category_id`, `completed`, `file`) |
| `DELETE` | `/api/items/:id` | URL Param | ลบรายการข้อมูล |

---

### 3. ตัวอย่าง Response Body และรหัสสถานะ (HTTP Status Codes)

#### กรณีสำเร็จ (`200 OK` / `201 Created`)
```json
{
  "status": "success",
  "message": "ดึงข้อมูลรายการสำเร็จ",
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "user_id": "u-001",
      "category_id": 1,
      "title": "สรุปรายงานประจำเดือน",
      "description": "ส่งภายในวันศุกร์",
      "file_path": "/uploads/1794760859491.pdf",
      "completed": 0,
      "owner_name": "admin",
      "category_name": "เอกสารรายงาน"
    }
  ]
}
```

#### กรณีเกิดข้อผิดพลาด (Error Responses)

| HTTP Status | ความหมาย | ตัวอย่าง Response Body |
| :--- | :--- | :--- |
| `400 Bad Request` | ส่งข้อมูลไม่ครบหรือไม่ถูกต้อง | `{ "status": "error", "message": "กรุณากรอกหัวข้อรายการ", "data": null }` |
| `401 Unauthorized` | ไม่พบ Token หรือรหัสผ่านผิด | `{ "status": "error", "message": "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง", "data": null }` |
| `403 Forbidden` | สิทธิ์ไม่เพียงพอ (เช่น `user2` สั่งลบ) | `{ "status": "error", "message": "สิทธิ์ user2 ไม่อนุญาตให้ลบข้อมูล", "data": null }` |
| `404 Not Found` | ไม่พบรายการหรือไม่มีสิทธิ์แก้ไข/ลบ | `{ "status": "error", "message": "ไม่พบรายการหรือไม่มีสิทธิ์แก้ไข", "data": null }` |
| `409 Conflict` | ข้อมูลซ้ำในระบบ (ชื่อผู้ใช้ซ้ำ) | `{ "status": "error", "message": "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว", "data": null }` |
| `500 Internal Server Error` | เกิดข้อผิดพลาดฝั่งฐานข้อมูล/เซิร์ฟเวอร์ | `{ "status": "error", "message": "เกิดข้อผิดพลาดในฐานข้อมูล", "data": null }` |

---

## การแบ่งสิทธิ์การใช้งาน (Role-based Access Control)
- **admin**: ผู้ดูแลระบบ (Administrator) — มองเห็นข้อมูลของทุกคนในระบบ, สามารถสร้าง, แก้ไข และลบได้ทุกรายการ.
- **user1**: เจ้าหน้าที่ปฏิบัติการ (Officer) — มองเห็นข้อมูลของทุกคนในระบบ, สามารถสร้าง, แก้ไข และลบได้เฉพาะข้อมูลของตนเอง (ดูข้อมูลของผู้อื่นได้).
- **user2**: พนักงานทั่วไป (Staff) — มองเห็นข้อมูลของทุกคนในระบบ, สามารถสร้าง และแก้ไขได้เฉพาะข้อมูลของตนเอง แต่ไม่มีสิทธิ์ลบข้อมูลใดๆ.
