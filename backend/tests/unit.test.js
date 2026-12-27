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
