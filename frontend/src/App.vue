<script setup>
// RouterView คือพื้นที่วางหน้าเว็บที่เปลี่ยนไปตาม URL ปัจจุบัน (Login, Register, Dashboard)
import { RouterView } from 'vue-router'
</script>

<template>
  <!-- แสดงคอมโพเนนต์ของเส้นทางที่ Vue Router จับคู่ได้ -->
  <RouterView />
</template>
