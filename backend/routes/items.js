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
