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
