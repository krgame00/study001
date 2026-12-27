// ไฟล์เริ่มต้นฝั่ง Frontend: สร้างแอป Vue 3 และติดตั้ง Pinia, Vue Router พร้อมสไตล์หลัก
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/main.css'

// ผูกแอป Vue เข้ากับแท็ก <div id="app"> ในไฟล์ index.html
createApp(App).use(createPinia()).use(router).mount('#app')
