const API_URL = 'http://localhost:3000/api'

const STATUS_MESSAGES = {
  400: 'ข้อมูลที่ส่งไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง',
  401: 'กรุณาเข้าสู่ระบบใหม่อีกครั้ง (เซสชันหมดอายุ)',
  403: 'คุณไม่มีสิทธิ์ดำเนินการในส่วนนี้',
  404: 'ไม่พบข้อมูลหรือบริการที่ร้องขอ',
  409: 'ข้อมูลนี้มีอยู่ในระบบแล้ว',
  413: 'ไฟล์ที่อัปโหลดมีขนาดใหญ่เกินไป',
  500: 'เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์',
  502: 'ไม่สามารถติดต่อเซิร์ฟเวอร์ปลายทางได้',
  503: 'ระบบกำลังปิดปรับปรุงหรือทำงานหนักชั่วคราว'
}

export async function api(path, options = {}) {
  const token = localStorage.getItem('token')
  const headers = { ...options.headers }
  if (token) headers.Authorization = `Bearer ${token}`

  let body = options.body
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(API_URL + path, { ...options, headers, body })
  } catch {
    throw new Error('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ Backend ได้ กรุณาตรวจสอบว่าเปิดเซิร์ฟเวอร์แล้ว')
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new Error(data?.message || STATUS_MESSAGES[res.status] || `เกิดข้อผิดพลาด (รหัส ${res.status})`)
  }
  return data
}
