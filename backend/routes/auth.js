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
