// E2E Test ด้วย Playwright: จำลองผู้ใช้เปิดเบราว์เซอร์จริงตั้งแต่หน้า Login จนถึงเพิ่มงานใหม่
// ก่อนรันต้องเปิดทั้ง Backend (3000), Frontend (5173) และสมัครบัญชี off01 / 1234 (สิทธิ์ user1) ไว้ก่อน
import { test, expect } from '@playwright/test'

// ฟังก์ชันช่วยเข้าสู่ระบบเพื่อใช้ซ้ำได้ทั้ง E2E-001 และ E2E-002
async function login(page) {
  await page.goto('http://localhost:5173/login')
  await page.locator('#username').fill('off01')
  await page.locator('#password').fill('1234')
  await page.locator('button[type="submit"]').click()
}

test.describe('E2E Workflow Tests', () => {
  // กรณี E2E-001: เข้าสู่ระบบสำเร็จแล้วต้องเปลี่ยนเส้นทางไปยังหน้าตามสิทธิ์ (/admin, /officer หรือ /staff)
  test('E2E-001: ผู้ใช้เข้าสู่ระบบสำเร็จ', async ({ page }) => {
    await login(page)
    await expect(page).toHaveURL(/.*\/(admin|officer|staff)/)
  })

  // กรณี E2E-002: ล็อกอินแล้วกดเปิดฟอร์ม กรอกหัวข้อ กดบันทึก ต้องเห็นข้อความยืนยัน "บันทึกข้อมูลสำเร็จ"
  test('E2E-002: ผู้ใช้ส่งข้อมูลสำเร็จ', async ({ page }) => {
    await login(page)
    await page.getByRole('button', { name: '+ เพิ่มงานใหม่' }).click()
    await page.getByPlaceholder('หัวข้อรายการ *').fill(`ทดสอบระบบ ${Date.now()}`)
    await page.getByRole('button', { name: 'บันทึกข้อมูล' }).click()

    await expect(page.getByText('บันทึกข้อมูลสำเร็จ')).toBeVisible()
  })
})
