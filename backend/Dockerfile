# ใช้ Node.js 22 บน Alpine Linux เพื่อให้ไฟล์ Image ขนาดเล็กและเบา
FROM node:22-alpine
# กำหนดโฟลเดอร์ทำงานหลักภายใน Container
WORKDIR /app
# คัดลอกไฟล์รายการแพ็กเกจมาก่อน เพื่อใช้ประโยชน์จาก Docker Build Cache
COPY package*.json ./
# ติดตั้งเฉพาะแพ็กเกจที่จำเป็นสำหรับใช้งานจริง (ไม่รวม devDependencies)
RUN npm install --production
# คัดลอกโค้ด Backend ทั้งหมดเข้าสู่ Container
COPY . .
# สร้างโฟลเดอร์ uploads สำหรับเก็บไฟล์แนบของผู้ใช้
RUN mkdir -p uploads
# ระบุพอร์ตที่เซิร์ฟเวอร์ Express เปิดรับการเชื่อมต่อ
EXPOSE 3000
# คำสั่งเริ่มต้นเมื่อสั่งเปิด Container
CMD ["node", "index.js"]
