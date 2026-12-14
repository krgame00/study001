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
