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
