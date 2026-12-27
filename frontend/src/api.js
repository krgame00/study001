// ที่อยู่พื้นฐานของ Backend API
const API_URL = 'http://localhost:3000/api'

// ตารางแปลรหัสสถานะ HTTP เป็นข้อความภาษาไทยที่ผู้ใช้เข้าใจง่าย (สำรองกรณี Backend ไม่ได้ส่ง message)
const STATUS_MESSAGES = {
  400: 'ข้อมูลที่ส่งไม่ถูกต้อง',
  401: 'กรุณาเข้าสู่ระบบใหม่อีกครั้ง',
  403: 'คุณไม่มีสิทธิ์ใช้งานส่วนนี้',
  404: 'ไม่พบข้อมูลที่ต้องการ',
  409: 'ข้อมูลนี้มีอยู่ในระบบแล้ว',
  500: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์'
}

// ฟังก์ชันกลางสำหรับเรียก Backend API ทุกเส้นทางในแอป
export async function api(path, options = {}) {
  // ดึง JWT Token จาก localStorage แล้วแนบใน Header Authorization อัตโนมัติ
  const token = localStorage.getItem('token')
  const headers = { ...options.headers }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  // ถ้า body ไม่ใช่ FormData (อัปโหลดไฟล์) ให้แปลงเป็น JSON และตั้ง Content-Type อัตโนมัติ
  // ถ้าเป็น FormData ต้องปล่อยให้เบราว์เซอร์ตั้ง boundary ของ multipart เอง
  let body = options.body
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(API_URL + path, { ...options, headers, body })
  } catch {
    // ดักกรณีเชื่อมต่อเซิร์ฟเวอร์ไม่ได้ (เช่น ยังไม่ได้เปิด Backend หรือเน็ตหลุด)
    throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Backend ได้')
  }

  // แปลงคำตอบเป็น JSON อย่างปลอดภัย (กันพังกรณีเซิร์ฟเวอร์ตอบกลับไม่ใช่ JSON)
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    // เลือกข้อความจาก Backend ก่อน หากไม่มีให้แปลจากตาราง STATUS_MESSAGES
    throw new Error(data?.message || STATUS_MESSAGES[res.status] || `เกิดข้อผิดพลาด (${res.status})`)
  }
  return data
}
