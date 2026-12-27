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
