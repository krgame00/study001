// Integration Test ใช้ Supertest จำลองยิงคำขอ HTTP เข้า Express app จริงเพื่อทดสอบการทำงานร่วมกันของ Route และ Middleware
import { describe, it, expect } from 'vitest'
const request = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../index')
const { JWT_SECRET } = require('../middleware/auth')

describe('Integration Test: RESTful API', () => {
  // ทดสอบ Validation ของ POST /api/login เมื่อไม่ได้ส่งรหัสผ่าน ต้องคืนค่า 400 Bad Request
  it('POST /api/login คืนค่า 400 เมื่อส่งข้อมูลไม่ครบ', async () => {
    const res = await request(app).post('/api/login').send({ username: '' })
    expect(res.statusCode).toBe(400)
  })

  // ทดสอบการทำงานร่วมกันระหว่าง verifyToken กับ GET /api/profile เมื่อแนบ Token ถูกต้องต้องได้ 200 OK
  it('GET /api/profile คืนค่า 200 เมื่อแนบ Token ถูกต้อง', async () => {
    const token = jwt.sign({ userId: '1', username: 'test', role: 'admin' }, JWT_SECRET)
    const res = await request(app).get('/api/profile').set('Authorization', `Bearer ${token}`)
    expect(res.statusCode).toBe(200)
  })
})
