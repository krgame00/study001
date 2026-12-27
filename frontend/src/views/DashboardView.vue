<script setup>
// หน้าหลักจัดการรายการงาน (Dashboard): ใช้ร่วมกันทั้ง /admin, /officer, /staff โดยปรับปุ่มและสีตามสิทธิ์
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { api } from '../api'

const authStore = useAuthStore()
const router = useRouter()

// ข้อมูลหลักที่ดึงมาจาก Backend และข้อความแจ้งเตือนผลลัพธ์
const profile = ref(null)
const categories = ref([])
const items = ref([])
const okMessage = ref('')
const errorMessage = ref('')

// ตัวแปรสำหรับค้นหา กรองหมวดหมู่ และแบ่งหน้า (หน้าละ 5 รายการ)
const search = ref('')
const filterCat = ref('')
const page = ref(1)
const pageSize = 5

// ใช้ฟอร์มเดียวกันทั้งเพิ่มและแก้ไข: ถ้า form.id เป็น null คือเพิ่มใหม่ ถ้ามีค่าคือแก้ไขรายการนั้น
const emptyForm = () => ({ id: null, title: '', description: '', category_id: '', completed: false, file: null })
const form = ref(emptyForm())
const showForm = ref(false)
// ตารางแปลงรหัสสิทธิ์เป็นชื่อหัวข้อภาษาไทยบนแถบหัวเว็บ
const roleMap = { admin: 'ผู้ดูแลระบบ (ADMIN)', user1: 'เจ้าหน้าที่ (OFFICER)', user2: 'พนักงาน (STAFF)' }

// คำนวณจำนวนหน้าทั้งหมดและรายการเฉพาะหน้าปัจจุบันอัตโนมัติ
const totalPages = computed(() => Math.max(1, Math.ceil(items.value.length / pageSize)))
const pagedItems = computed(() => items.value.slice((page.value - 1) * pageSize, page.value * pageSize))

// ตรวจสิทธิ์การจัดการแต่ละแถว: admin จัดการได้หมด ส่วน user1/user2 จัดการได้เฉพาะงานที่ตนเองสร้าง
function canManage(item) {
  return profile.value?.role === 'admin' || item.user_id === profile.value?.userId
}

// แปลงออบเจกต์ฟอร์มเป็น FormData เพื่อรองรับการส่งไฟล์แนบ (multipart/form-data)
function toFormData(obj) {
  const fd = new FormData()
  for (const [key, val] of Object.entries(obj)) {
    if (val !== null && val !== undefined) fd.append(key, val)
  }
  return fd
}

// ดึงรายการงานจาก Backend ตามคำค้นหาและหมวดหมู่ที่เลือก แล้วรีเซ็ตกลับหน้า 1
async function fetchItems() {
  errorMessage.value = ''
  try {
    const q = new URLSearchParams()
    if (search.value.trim()) q.append('search', search.value.trim())
    if (filterCat.value) q.append('category_id', filterCat.value)
    const res = await api(`/items?${q}`)
    items.value = res.data
    page.value = 1
  } catch (err) {
    errorMessage.value = err.message
  }
}

// โหลดข้อมูลโปรไฟล์ หมวดหมู่ และรายการงานทันทีเมื่อเปิดหน้านี้ขึ้นมา
onMounted(async () => {
  try {
    profile.value = (await api('/profile')).data
    categories.value = (await api('/categories')).data
    await fetchItems()
  } catch (err) {
    errorMessage.value = err.message
  }
})

// เปิดฟอร์มในโหมดเพิ่มงานใหม่ (ล้างค่าเดิมทั้งหมด)
function openCreate() {
  form.value = emptyForm()
  showForm.value = true
}

// เปิดฟอร์มในโหมดแก้ไขโดยดึงค่าของแถวที่กดมากรอกไว้ล่วงหน้า
function startEdit(item) {
  form.value = {
    id: item.id,
    title: item.title,
    description: item.description || '',
    category_id: item.category_id || '',
    completed: Boolean(item.completed),
    file: null
  }
  showForm.value = true
}

// ปิดฟอร์มและล้างค่าที่ค้างอยู่
function closeForm() {
  form.value = emptyForm()
  showForm.value = false
}

// บันทึกฟอร์ม: หากมี form.id เรียก PUT เพื่อแก้ไข หากไม่มีเรียก POST เพื่อสร้างใหม่
async function handleSubmit() {
  errorMessage.value = ''
  const { id, completed, ...rest } = form.value
  try {
    const res = id
      ? await api(`/items/${id}`, { method: 'PUT', body: toFormData({ ...rest, completed }) })
      : await api('/items', { method: 'POST', body: toFormData(rest) })
    okMessage.value = res.message
    closeForm()
    await fetchItems()
  } catch (err) {
    errorMessage.value = err.message
  }
}

// ลบรายการงานหลังผู้ใช้กดยืนยันในกล่องแจ้งเตือน
async function handleDelete(item) {
  if (!confirm(`ยืนยันการลบรายการ "${item.title}"?`)) return
  try {
    const res = await api(`/items/${item.id}`, { method: 'DELETE' })
    okMessage.value = res.message
    await fetchItems()
  } catch (err) {
    errorMessage.value = err.message
  }
}

// ออกจากระบบแล้วกลับไปหน้า Login
function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="container">
    <!-- แถบหัวเว็บเปลี่ยนสีตามระดับสิทธิ์ผู้ใช้ (role-admin / role-user1 / role-user2) -->
    <div class="card row between" :class="'role-' + (profile?.role || 'user1')">
      <div>
        <h2 style="margin: 0">{{ roleMap[profile?.role] || 'ระบบจัดการงาน' }}</h2>
        <small>ผู้ใช้: {{ profile?.username }}</small>
      </div>
      <div class="row">
        <button class="btn btn-green" @click="openCreate">+ เพิ่มงานใหม่</button>
        <button class="btn btn-red" @click="handleLogout">ออกจากระบบ</button>
      </div>
    </div>

    <!-- แถบแจ้งข้อจำกัดสิทธิ์สำหรับพนักงานทั่วไป (user2) และกล่องแจ้งเตือนผลลัพธ์ -->
    <div v-if="profile?.role === 'user2'" class="notice">
      สิทธิ์ Staff: ดูได้ทั้งหมด เพิ่มและแก้ไขงานตนเองได้ แต่ลบรายการไม่ได้
    </div>
    <div v-if="okMessage" class="alert alert-ok">{{ okMessage }}</div>
    <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>

    <!-- แถบสรุปสถิติ 3 ช่อง (ทั้งหมด / รอดำเนินการ / เสร็จสิ้นแล้ว) -->
    <div class="stats">
      <div class="card">ทั้งหมด <b>{{ items.length }}</b></div>
      <div class="card">รอดำเนินการ <b>{{ items.filter((i) => !i.completed).length }}</b></div>
      <div class="card">เสร็จสิ้นแล้ว <b>{{ items.filter((i) => i.completed).length }}</b></div>
    </div>

    <!-- ฟอร์มร่วมเพิ่ม/แก้ไขข้อมูล (เปิดแสดงเมื่อกด + เพิ่มงานใหม่ หรือปุ่ม แก้ไข) -->
    <div v-if="showForm" class="card">
      <h3 style="margin-top: 0">{{ form.id ? 'แก้ไขข้อมูล' : 'เพิ่มข้อมูลใหม่' }}</h3>
      <form class="row" @submit.prevent="handleSubmit">
        <input v-model="form.title" class="input" placeholder="หัวข้อรายการ *" style="flex: 2" required />
        <select v-model="form.category_id" class="input" style="flex: 1">
          <option value="">-- เลือกหมวดหมู่ --</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
        <input v-model="form.description" class="input" placeholder="รายละเอียดเพิ่มเติม" style="flex: 2" />
        <!-- ช่องติ๊กสถานะเสร็จสิ้นแสดงเฉพาะตอนแก้ไขรายการ -->
        <label v-if="form.id"><input v-model="form.completed" type="checkbox" /> เสร็จสิ้น</label>
        <!-- ใช้ :key เพื่อรีเซ็ตช่องเลือกไฟล์อัตโนมัติเวลาสลับระหว่างเพิ่มใหม่กับแก้ไขแถวอื่น -->
        <input :key="form.id || 'new'" type="file" @change="(e) => (form.file = e.target.files[0] || null)" />
        <button type="button" class="btn btn-gray" @click="closeForm">ยกเลิก</button>
        <button type="submit" class="btn btn-green">บันทึกข้อมูล</button>
      </form>
    </div>

    <!-- ส่วนค้นหา กรองหมวดหมู่ ตารางรายการ และปุ่มแบ่งหน้า -->
    <div class="card">
      <h3 style="margin-top: 0">รายการข้อมูลทั้งหมด</h3>
      <div class="row" style="margin-bottom: 12px">
        <input v-model="search" class="input" placeholder="ค้นหาตามหัวข้อหรือรายละเอียด..." style="flex: 2; margin: 0" @keyup.enter="fetchItems" />
        <select v-model="filterCat" class="input" style="flex: 1; margin: 0" @change="fetchItems">
          <option value="">ทุกหมวดหมู่</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
        <button class="btn btn-gray" @click="fetchItems">ค้นหา</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>สถานะ</th><th>หมวดหมู่</th><th>หัวข้อ</th><th>ไฟล์แนบ</th><th>เจ้าของ</th><th>จัดการ</th></tr>
          </thead>
          <tbody>
            <!-- แสดงข้อความแจ้งเมื่อไม่มีรายการที่ตรงเงื่อนไข -->
            <tr v-if="pagedItems.length === 0">
              <td colspan="6" style="text-align: center; color: #64748b">ไม่พบข้อมูลรายการ</td>
            </tr>
            <!-- วนลูปแสดงรายการงานในหน้าปัจจุบัน -->
            <tr v-for="item in pagedItems" :key="item.id">
              <td><span class="badge" :class="item.completed ? 'badge-done' : 'badge-wait'">{{ item.completed ? 'เสร็จสิ้น' : 'รอดำเนินการ' }}</span></td>
              <td><span v-if="item.category_name" class="badge badge-cat">{{ item.category_name }}</span><span v-else>-</span></td>
              <td><strong>{{ item.title }}</strong><br /><small style="color: #64748b">{{ item.description }}</small></td>
              <td><a v-if="item.file_path" :href="`http://localhost:3000${item.file_path}`" target="_blank">เปิดไฟล์</a><span v-else>-</span></td>
              <td>{{ item.owner_name }}</td>
              <td>
                <!-- แสดงปุ่มตามสิทธิ์และความเป็นเจ้าของ (ซ่อนปุ่มลบสำหรับ user2) -->
                <template v-if="canManage(item)">
                  <button class="btn btn-gray" @click="startEdit(item)">แก้ไข</button>
                  <button v-if="profile?.role !== 'user2'" class="btn btn-red" @click="handleDelete(item)">ลบ</button>
                </template>
                <span v-else style="color: #64748b">ดูได้อย่างเดียว</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- แถบเปลี่ยนหน้า (Pagination) -->
      <div class="row between" style="margin-top: 12px">
        <span>แสดงหน้า {{ page }} จาก {{ totalPages }}</span>
        <div class="row">
          <button :disabled="page <= 1" class="btn btn-gray" @click="page--">ก่อนหน้า</button>
          <button :disabled="page >= totalPages" class="btn btn-gray" @click="page++">ถัดไป</button>
        </div>
      </div>
    </div>
  </div>
</template>
