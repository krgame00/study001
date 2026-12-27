import { test, expect } from '@playwright/test'

async function login(page) {
  await page.goto('http://localhost:5173/login')
  await page.locator('#username').fill('off01')
  await page.locator('#password').fill('1234')
  await page.locator('button[type="submit"]').click()
}

test.describe('E2E Workflow Tests', () => {
  test('E2E-001: ผู้ใช้เข้าสู่ระบบสำเร็จ', async ({ page }) => {
    await login(page)
    await expect(page).toHaveURL(/.*\/(admin|officer|staff)/)
  })

  test('E2E-002: ผู้ใช้ส่งข้อมูลสำเร็จ', async ({ page }) => {
    await login(page)
    await page.getByRole('button', { name: '+ เพิ่มงานใหม่' }).click()
    await page.getByPlaceholder('หัวข้อรายการ *').fill(`ทดสอบระบบ ${Date.now()}`)
    await page.getByRole('button', { name: 'บันทึกข้อมูล' }).click()

    await expect(page.getByText('บันทึกข้อมูลสำเร็จ')).toBeVisible()
  })
})
