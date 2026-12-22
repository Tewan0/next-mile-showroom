# NEXT MILE — Premium Used Car & Superbike Showroom

เว็บแอปพลิเคชันโชว์รูมรถยนต์และรถจักรยานยนต์ (บิ๊กไบค์) มือสองคัดสภาพระดับพรีเมียม ที่ออกแบบมาเพื่อนำเสนอประสบการณ์ซื้อ-ขายรถอย่างโปร่งใส ด้วยการเล่าเรื่องแบบ **Interactive Scroll Storytelling**, การจำลองเสียงเครื่องยนต์ด้วย **Web Audio API**, ระบบเปรียบเทียบรถ, เครื่องคำนวณค่างวดแบบลดต้นลดดอก และฟอร์มฝากขายรถ 4 ขั้นตอน

> **หมายเหตุ (Demo Notice):** โปรเจกต์นี้สร้างขึ้นเพื่อการสาธิตประสบการณ์ใช้งาน (Showcase / Prototype) เท่านั้น ข้อมูลรถ ราคา รายงานการตรวจสภาพ 210 จุด การคำนวณค่างวด และการจองสิทธิ์ทั้งหมดเป็น **ข้อมูลตัวอย่าง (Sample Data)** ไม่มีการจำหน่ายจริงหรือผูกพันสัญญาใด ๆ

---

## ฟีเจอร์หลัก (Key Features)

- **8-Beat Cinematic Scroll Story (`GSAP ScrollTrigger`)**
  เล่าเรื่องขั้นตอนการตรวจสภาพรถแบบ Interactive ตั้งแต่เปิดแสงในห้องตรวจ วัดความหนาชั้นสี (Micron) สแกนโครงสร้างแบบ X-Ray แสดงผลตรวจ 210 จุด เจาะลึกห้องเครื่อง ไปจนถึงการตรวจบิ๊กไบค์ พร้อม Pointer Parallax แบบลื่นไหล 60fps
- **Procedural Engine Sound Synthesizer (`Web Audio API`)**
  จำลองเสียงสตาร์ทเครื่องยนต์และคลื่นรอบเครื่อง (RPM) สด ๆ ในเบราว์เซอร์โดยไม่ต้องพึ่งไฟล์เสียงภายนอก (ปิดเสียงเป็นค่าเริ่มต้น และทำงานเมื่อผู้ใช้กดเปิดเอง)
- **Showroom & Multi-Filter Search**
  แสดงรายการรถตัวอย่าง 6 รุ่น (รถยนต์ 4 รุ่น และบิ๊กไบค์ 2 รุ่น) พร้อมตัวกรองตามประเภท ยี่ห้อ งบประมาณ ปีรถ และเลขไมล์
- **Vehicle Dossier Modal (ข้อมูลเชิงลึกรายคัน)**
  - **ภาพรวม & รายงานตรวจสภาพ**: แกลเลอรีภาพ ประวัติผู้ครอบครอง ประวัติอุบัติเหตุ/น้ำท่วม คะแนนตรวจ 210 จุดแยกตามระบบย่อย และเงื่อนไขการรับประกัน
  - **คำนวณค่างวด (Finance Calculator)**: คำนวณค่างวดแบบลดต้นลดดอก (Effective / Reducing-Balance Rate) ปรับเงินดาวน์ ระยะเวลาผ่อน และดอกเบี้ยได้แบบเรียลไทม์
  - **นัดดูรถ / จองสิทธิ์ (Demo Booking)**: ฟอร์มจำลองการนัดหมายเข้าชมรถหรือจองสิทธิ์พร้อมออกรหัสอ้างอิง
- **Compare Drawer (เปรียบเทียบรถ)**
  เลือกเปรียบเทียบรถได้พร้อมกันสูงสุด 3 คัน เพื่อเทียบราคา สเปก เลขไมล์ คะแนนตรวจสภาพ และการรับประกัน
- **Warranty & Trust Ledger**
  แสดงมาตรฐานการตรวจสอบและเงื่อนไขการรับประกันหลังส่งมอบอย่างเป็นระบบ
- **Sell Your Vehicle (ฟอร์มฝากขายรถ 4 ขั้นตอน)**
  กรอกข้อมูลรถ ประวัติการดูแล อัปโหลดภาพประกอบพร้อมพรีวิวได้สูงสุด 6 ภาพ และข้อมูลติดต่อเพื่อประเมินราคา

---

## เทคโนโลยีที่ใช้ (Tech Stack)

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Language:** [TypeScript 5](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Animation:** [GSAP 3](https://gsap.com/) (`ScrollTrigger`)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Typography:** [`@fontsource/anuphan`](https://fontsource.org/fonts/anuphan) & [`@fontsource/ibm-plex-sans-thai`](https://fontsource.org/fonts/ibm-plex-sans-thai)
- **Audio:** Web Audio API (Procedural Engine Synthesizer)

---

## โครงสร้างโปรเจกต์ (Project Structure)

```text
next-mile-showroom/
├── public/
│   ├── images/                # ภาพรถตัวอย่าง ภาพรายละเอียด และภาพ X-Ray/Cutout สำหรับ Scroll Story
│   └── models/                # ไฟล์โมเดล 3D (.glb)
├── scripts/
│   └── generate-models.mjs    # สคริปต์สร้างไฟล์โมเดล .glb แบบ Procedural
└── src/
    ├── app/
    │   ├── globals.css        # สไตล์หลักและธีมสีของเว็บ
    │   ├── layout.tsx         # Root layout, ฟอนต์ภาษาไทย และ Metadata
    │   └── page.tsx           # หน้าแรกของโชว์รูม
    ├── components/
    │   ├── scene/             # HeroStorySection, EngineStartHud, storyBeats (Scroll Story 8 ช่วง)
    │   ├── showroom/          # ShowroomSection, VehicleDossierModal, CompareDrawer
    │   ├── trust/             # WarrantyLedger (มาตรฐานความเชื่อมั่นและการรับประกัน)
    │   ├── sell/              # SellVehicleSection (ฟอร์มฝากขายรถ 4 ขั้นตอน)
    │   ├── Navigation.tsx     # แถบนำทางหลักและปุ่มเปิดหน้าต่างเปรียบเทียบ
    │   ├── MagneticButton.tsx # ปุ่ม Interactive พร้อมเอฟเฟกต์แม่เหล็ก
    │   ├── Footer.tsx         # ส่วนท้ายเว็บไซต์
    │   └── NextMileExperience.tsx # คอมโพเนนต์หลักที่เชื่อมทุกส่วนเข้าด้วยกัน
    ├── data/
    │   └── sampleData.ts      # ข้อมูลตัวอย่างรถ 6 รุ่น ผลตรวจสภาพ และเงื่อนไขรับประกัน
    └── lib/
        ├── engineAudio.ts     # ตัวสังเคราะห์เสียงเครื่องยนต์ด้วย Web Audio API
        └── finance.ts         # ฟังก์ชันคำนวณค่างวดแบบลดต้นลดดอกและจัดรูปแบบตัวเลข
```

---

## การติดตั้งและรันโปรเจกต์ (Getting Started)

### สิ่งที่ต้องมี (Prerequisites)
- [Node.js](https://nodejs.org/) เวอร์ชัน 20 ขึ้นไป
- npm (ติดตั้งมาพร้อมกับ Node.js)

### ขั้นตอนการรันแบบ Local

1. **โคลนโปรเจกต์**
   ```bash
   git clone https://github.com/Tewan0/next-mile-showroom.git
   cd next-mile-showroom
   ```

2. **ติดตั้ง Dependencies**
   ```bash
   npm install
   ```

3. **รัน Development Server**
   ```bash
   npm run dev
   ```

4. เปิดเบราว์เซอร์ไปที่ [http://localhost:3000](http://localhost:3000)

---

## คำสั่งที่ใช้งานได้ (Available Scripts)

| คำสั่ง | คำอธิบาย |
| :--- | :--- |
| `npm run dev` | รันเซิร์ฟเวอร์สำหรับพัฒนา (Development Mode) |
| `npm run build` | บิลด์โปรเจกต์สำหรับใช้งานจริง (Production Build) |
| `npm run start` | รันเซิร์ฟเวอร์จากไฟล์ที่บิลด์แล้ว |
| `npm run lint` | ตรวจสอบคุณภาพโค้ดด้วย ESLint |

---

## รถตัวอย่างในระบบ (Sample Vehicles)

| ประเภท | รุ่นรถ | ปี |
| :--- | :--- | :--- |
| รถยนต์ | BMW M340i xDrive (LCI M Sport Pro) | 2022 |
| รถยนต์ | Porsche Taycan 4S (Performance Battery Plus) | 2023 |
| รถยนต์ | Mercedes-Benz C 350 e (AMG Dynamic W206) | 2023 |
| รถยนต์ | Audi A5 Coupé (45 TFSI quattro S line) | 2022 |
| บิ๊กไบค์ | Ducati Panigale V4 S (Öhlins Smart EC 2.0) | 2023 |
| บิ๊กไบค์ | BMW S 1000 RR (M Package Carbon) | 2022 |
