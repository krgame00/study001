<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { api } from '../api'

const authStore = useAuthStore()
const router = useRouter()

const profile = ref(null)
const categories = ref([])
const items = ref([])
const okMessage = ref('')
const errorMessage = ref('')

const search = ref('')
const filterCat = ref('')
const page = ref(1)
const pageSize = 5

const emptyForm = () => ({ id: null, title: '', description: '', category_id: '', completed: false, file: null })
const form = ref(emptyForm())
const showForm = ref(false)
const roleMap = { admin: 'ผู้ดูแลระบบ (ADMIN)', user1: 'เจ้าหน้าที่ (OFFICER)', user2: 'พนักงาน (STAFF)' }

const totalPages = computed(() => Math.max(1, Math.ceil(items.value.length / pageSize)))
const pagedItems = computed(() => items.value.slice((page.value - 1) * pageSize, page.value * pageSize))

function canManage(item) {
  return profile.value?.role === 'admin' || item.user_id === profile.value?.userId
}

function toFormData(obj) {
  const fd = new FormData()
  for (const [key, val] of Object.entries(obj)) {
    if (val !== null && val !== undefined) fd.append(key, val)
  }
  return fd
}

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

onMounted(async () => {
  try {
    profile.value = (await api('/profile')).data
    categories.value = (await api('/categories')).data
    await fetchItems()
  } catch (err) {
    errorMessage.value = err.message
  }
})

function openCreate() {
  form.value = emptyForm()
  showForm.value = true
}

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

function closeForm() {
  form.value = emptyForm()
  showForm.value = false
}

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

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <div class="container">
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

    <div v-if="profile?.role === 'user2'" class="notice">
      สิทธิ์ Staff: ดูได้ทั้งหมด เพิ่มและแก้ไขงานตนเองได้ แต่ลบรายการไม่ได้
    </div>
    <div v-if="okMessage" class="alert alert-ok">{{ okMessage }}</div>
    <div v-if="errorMessage" class="alert">{{ errorMessage }}</div>

    <div class="stats">
      <div class="card">ทั้งหมด <b>{{ items.length }}</b></div>
      <div class="card">รอดำเนินการ <b>{{ items.filter((i) => !i.completed).length }}</b></div>
      <div class="card">เสร็จสิ้นแล้ว <b>{{ items.filter((i) => i.completed).length }}</b></div>
    </div>

    <div v-if="showForm" class="card">
      <h3 style="margin-top: 0">{{ form.id ? 'แก้ไขข้อมูล' : 'เพิ่มข้อมูลใหม่' }}</h3>
      <form class="row" @submit.prevent="handleSubmit">
        <input v-model="form.title" class="input" placeholder="หัวข้อรายการ *" style="flex: 2" required />
        <select v-model="form.category_id" class="input" style="flex: 1">
          <option value="">-- เลือกหมวดหมู่ --</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
        </select>
        <input v-model="form.description" class="input" placeholder="รายละเอียดเพิ่มเติม" style="flex: 2" />
        <label v-if="form.id"><input v-model="form.completed" type="checkbox" /> เสร็จสิ้น</label>
        <input :key="form.id || 'new'" type="file" @change="(e) => (form.file = e.target.files[0] || null)" />
        <button type="button" class="btn btn-gray" @click="closeForm">ยกเลิก</button>
        <button type="submit" class="btn btn-green">บันทึกข้อมูล</button>
      </form>
    </div>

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
            <tr v-if="pagedItems.length === 0">
              <td colspan="6" style="text-align: center; color: #64748b">ไม่พบข้อมูลรายการ</td>
            </tr>
            <tr v-for="item in pagedItems" :key="item.id">
              <td><span class="badge" :class="item.completed ? 'badge-done' : 'badge-wait'">{{ item.completed ? 'เสร็จสิ้น' : 'รอดำเนินการ' }}</span></td>
              <td><span v-if="item.category_name" class="badge badge-cat">{{ item.category_name }}</span><span v-else>-</span></td>
              <td><strong>{{ item.title }}</strong><br /><small style="color: #64748b">{{ item.description }}</small></td>
              <td><a v-if="item.file_path" :href="`http://localhost:3000${item.file_path}`" target="_blank">เปิดไฟล์</a><span v-else>-</span></td>
              <td>{{ item.owner_name }}</td>
              <td>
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
