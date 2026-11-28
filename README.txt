NUBY-PHONE — คู่มือติดตั้ง
1. สร้าง Project ที่ https://supabase.com/dashboard แล้วเปิด SQL Editor รัน schema.sql หนึ่งครั้งในโปรเจกต์ใหม่
2. Authentication > Users > Add user สร้างบัญชีพนักงานและคัดลอก UUID จากนั้นรัน SQL: insert into public.staff(user_id) values ('UUID-ของพนักงาน'); ทำซ้ำสำหรับแต่ละคน ปิด public signup หากไม่ใช้
3. เปิด config.js ใส่ Project URL และ publishable key (หรือ anon key) เท่านั้น ห้ามใช้ service_role หรือ secret key ตั้งค่าลิงก์ LINE OA ให้แล้ว: https://lin.ee/r9Qlnqh
4. อัปโหลดไฟล์ทั้งหมดไป GitHub repository แล้ว Import ที่ https://vercel.com/new เลือก Other ไม่มี build command ใช้ root เป็น output หากต้องระบุ เลือกแผนที่อนุญาตใช้เชิงพาณิชย์
5. เปิด URL ที่ Vercel ให้ แล้วเข้า /admin.html ล็อกอิน เพิ่มสินค้า ใส่ URL รูปภาพ HTTPS ที่เปิดสาธารณะได้ (ยังไม่มีระบบอัปโหลดรูป) กรอกราคาและคำอธิบายทั้งสองภาษา
6. ทดสอบหน้าร้านในโหมดไม่ล็อกอิน ทดสอบเพิ่ม แก้ไข ลบ และบัญชีที่ไม่ได้รับสิทธิ์ ทดสอบ LINE OA ก่อนแชร์ลูกค้า
7. หากจดทะเบียน nubyphone.com แล้ว เพิ่มโดเมนใน Vercel Settings > Domains และตั้ง DNS ตามค่าที่ Vercel แสดง
ข้อจำกัด: ยังไม่ deploy หรือทดสอบกับ Supabase จริง ข้อมูลตัวอย่างแสดงเมื่อไม่ได้ตั้งค่าเท่านั้น ไม่เก็บข้อมูลลูกค้าหรือรับเงิน ไม่มีระบบอัปโหลดภาพในรุ่นนี้
