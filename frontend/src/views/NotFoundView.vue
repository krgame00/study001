<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="auth-box">
    <div class="card" style="text-align: center">
      <div class="not-found-code">404</div>
      <h2 style="margin: 8px 0">ไม่พบหน้าที่คุณต้องการ</h2>
      <p style="color: #64748b; font-size: 14px; margin-bottom: 20px">
        ลิงก์นี้อาจไม่ถูกต้อง หรือหน้าเว็บถูกย้ายไปยังเส้นทางอื่นแล้ว
      </p>
      <RouterLink to="/" class="btn" style="text-decoration: none">กลับสู่หน้าหลัก</RouterLink>
    </div>
  </div>
</template>
