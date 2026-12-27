// ไฟล์เริ่มต้นของเซิร์ฟเวอร์ Backend (Express)
const express = require('express')
const cors = require('cors')
const path = require('path')
const authRoutes = require('./routes/auth')
const itemRoutes = require('./routes/items')

const app = express()
const PORT = 3000

// อนุญาตให้ Frontend คนละพอร์ต (เช่น localhost:5173) เรียกใช้งาน API ได้
app.use(cors())
// แปลง Request Body รูปแบบ JSON ให้เป็นออบเจกต์ req.body อัตโนมัติ
app.use(express.json())
// เปิดให้เบราว์เซอร์เปิดดูไฟล์ที่อัปโหลดไว้ผ่าน URL เช่น /uploads/xxx.png
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// ผูกกลุ่มเส้นทาง API ทั้งหมดไว้ใต้ prefix /api
app.use('/api', authRoutes)
app.use('/api', itemRoutes)

// ดักเส้นทาง API ที่ไม่มีอยู่จริงและส่งคำตอบ JSON 404 ในรูปแบบมาตรฐานเดียวกัน
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'ไม่พบ API เส้นทางนี้', data: null })
})

// เปิดพอร์ตเฉพาะเมื่อสั่งรันไฟล์นี้ตรงๆ (node index.js) เพื่อให้ Supertest import app ไปทดสอบได้โดยไม่ชนพอร์ต
if (require.main === module) {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
}

module.exports = app
