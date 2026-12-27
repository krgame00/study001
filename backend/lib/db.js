// ใช้ไลบรารี mysql2 แบบ Promise เพื่อรองรับ async/await และทำงานร่วมกับ MariaDB/MySQL ได้
const mysql = require('mysql2/promise')

// สร้าง Connection Pool เปิดสายเชื่อมต่อรอไว้ รองรับผู้ใช้พร้อมกันหลายคนโดยไม่ต้องต่อสายใหม่ทุกครั้ง
// ใช้ process.env เพื่อสลับค่าได้ระหว่างรันในเครื่อง (localhost) กับรันใน Docker Compose (ชื่อ service เช่น db)
const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'node-jwt'
})

// ส่งออกตัวเชื่อมฐานข้อมูลให้ไฟล์ Route อื่นนำไปเรียก db.query(...)
module.exports = db
