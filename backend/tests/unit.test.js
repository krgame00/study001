import { describe, it, expect, vi } from 'vitest'
const jwt = require('jsonwebtoken')
const { verifyToken, JWT_SECRET } = require('../middleware/auth')

describe('Unit Test: verifyToken', () => {
  it('คืนค่า 401 เมื่อไม่มี Token', () => {
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() }
    verifyToken({ headers: {} }, res, vi.fn())
    expect(res.status).toHaveBeenCalledWith(401)
  })

  it('เรียก next() เมื่อ Token ถูกต้อง', () => {
    const token = jwt.sign({ userId: '1', role: 'admin' }, JWT_SECRET)
    const req = { headers: { authorization: `Bearer ${token}` } }
    const next = vi.fn()
    verifyToken(req, {}, next)
    expect(next).toHaveBeenCalled()
  })
})
