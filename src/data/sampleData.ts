/**
 * NEXT MILE — ข้อมูลตัวอย่าง (SAMPLE DATA)
 * ------------------------------------------------------------
 * ไฟล์นี้รวบรวมข้อมูลรถ ราคา ประวัติรถ ผลตรวจสภาพ และเงื่อนไขรับประกันทั้งหมด
 * สำหรับการสาธิตแพลตฟอร์ม NEXT MILE เท่านั้น มิใช่รถที่มีจำหน่ายจริง
 */

export type VehicleCategory = "car" | "motorcycle";

export interface VehicleGalleryImage {
  src: string;
  alt: string;
  caption: string;
}

export interface InspectionSubsystem {
  id: string;
  label: string;
  score: number; // out of 100
  status: "ผ่านมาตรฐาน" | "ดีเยี่ยม";
  note: string;
}

export interface VehicleRecord {
  id: string;
  slug: string;
  category: VehicleCategory;
  brand: string;
  model: string;
  trim: string;
  year: number;
  mileageKm: number;
  priceThb: number;
  exteriorColor: string;
  interiorColor: string;
  transmission: string;
  fuelType: string;
  engineSpec: string;
  powerHp: string;
  location: string;
  highlightTag: string;
  /** Marks lead vehicles featured in the Hero & 8-beat Scroll Story */
  featuredInStory?: boolean;
  summary: string;
  gallery: VehicleGalleryImage[];
  ownershipHistory: {
    ownerCount: number;
    ownerType: string;
    registrationProvince: string;
    serviceBook: string;
    keysCount: number;
    notes: string;
  };
  accidentFloodHistory: {
    structuralAccident: boolean;
    floodDamage: boolean;
    fireDamage: boolean;
    odometerVerified: boolean;
    paintMicronRange: string;
    summary: string;
  };
  inspection: {
    overallScore: number;
    totalPoints: number;
    passedPoints: number;
    inspectedDate: string;
    inspectorCode: string;
    verdict: string;
    subsystems: InspectionSubsystem[];
  };
  warranty: {
    coverageMonths: number;
    coverageKm: number;
    summary: string;
    includes: string[];
  };
}

export interface StoryAnnotation {
  id: string;
  partKey: string;
  label: string;
  metric: string;
  status: string;
  detail: string;
  /** 2D anchor coordinates [x%, y%] within the 16:9 vehicle stage (0–100) */
  anchor2D: [number, number];
  /** Preferred side for 2D callout placement on desktop */
  align: "left" | "right";
}

export interface WarrantyTerm {
  code: string;
  title: string;
  duration: string;
  detail: string;
}

export const SAMPLE_DATA_NOTICE = {
  badge: "ข้อมูลตัวอย่าง",
  short:
    "ข้อมูลรถ ราคา ผลตรวจสภาพ และเงื่อนไขการรับประกันทั้งหมดในหน้านี้เป็นข้อมูลตัวอย่างเพื่อการสาธิต",
  detailed:
    "NEXT MILE เป็นโชว์รูมสมมติ — รายการรถทุกคัน ราคาซื้อขาย รายงานการตรวจ 210 จุด การคำนวณค่างวด และการจองสิทธิ์ในหน้านี้จัดทำขึ้นเพื่อการสาธิตประสบการณ์ใช้งานเท่านั้น ไม่มีการชำระเงินหรือผูกพันสัญญาจริง",
  updatedLabel: "ชุดข้อมูลตัวอย่างเวอร์ชัน 2026.1",
} as const;

export const VEHICLES_SAMPLE: VehicleRecord[] = [
  {
    id: "nm-car-02",
    slug: "bmw-m340i-xdrive-2022",
    category: "car",
    brand: "BMW",
    model: "M340i xDrive",
    trim: "LCI M Sport Pro",
    year: 2022,
    mileageKm: 22800,
    priceThb: 2690000,
    exteriorColor: "เทา Mineral Grey Metallic",
    interiorColor: "หนัง Vernasca สีดำเดินด้ายเทา",
    transmission: "อัตโนมัติ 8 จังหวะ Steptronic Sport",
    fuelType: "เบนซิน",
    engineSpec: "เบนซิน 6 สูบเรียง 3.0 ลิตร TwinPower Turbo",
    powerHp: "387 แรงม้า",
    location: "โชว์รูม NEXT MILE รามอินทรา-เอกมัย",
    highlightTag: "เครื่องยนต์ 6 สูบเดิมสนิท",
    featuredInStory: true,
    summary:
      "ไม่เคยรีแมพ ไม่เคยแต่งเครื่อง กำลังอัดครบทั้ง 6 สูบ ประวัติ BSI ศูนย์ไทยครบถ้วน",
    gallery: [
      {
        src: "/images/car-m340i.jpg",
        alt: "BMW M340i xDrive สีเทา Mineral Grey",
        caption: "เส้นสายตัวถังด้านหน้า — ไม่เคยเฉี่ยวชนโครงสร้าง",
      },
      {
        src: "/images/detail-engine.jpg",
        alt: "ห้องเครื่องยนต์ BMW 6 สูบเรียงเทอร์โบ",
        caption: "ห้องเครื่องยนต์สะอาดสมบูรณ์ ไม่มีคราบน้ำมันรั่วซึม",
      },
      {
        src: "/images/detail-interior.jpg",
        alt: "ห้องโดยสาร BMW M340i",
        caption: "เบาะหนัง Vernasca สภาพตึงแน่น ระบบปรับอากาศและหน้าจอปกติทุกฟังก์ชัน",
      },
    ],
    ownershipHistory: {
      ownerCount: 1,
      ownerType: "เจ้าของมือเดียว (บุคคลธรรมดา)",
      registrationProvince: "กรุงเทพมหานคร",
      serviceBook: "มีประวัติเข้าศูนย์ BMW Thailand ครบทุกระยะ",
      keysCount: 2,
      notes: "เจ้าของเดิมดูแลตามรอบทุก 10,000 กม. ใช้เชื้อเพลิงแก๊สโซฮอล์ 95 ตลอด",
    },
    accidentFloodHistory: {
      structuralAccident: false,
      floodDamage: false,
      fireDamage: false,
      odometerVerified: true,
      paintMicronRange: "112–124 ไมครอน (เดิมทั้งคัน)",
      summary:
        "ยืนยันเลขไมล์แท้จากกล่อง ECU และประวัติศูนย์ ปลอดอุบัติเหตุชนหนักและน้ำท่วม 100%",
    },
    inspection: {
      overallScore: 96,
      totalPoints: 210,
      passedPoints: 205,
      inspectedDate: "11 ธ.ค. 2569",
      inspectorCode: "NM-INS-018",
      verdict: "ผ่านเกณฑ์ NEXT MILE Certified",
      subsystems: [
        {
          id: "powertrain",
          label: "เครื่องยนต์และเกียร์",
          score: 98,
          status: "ดีเยี่ยม",
          note: "กำลังอัด 6 สูบสม่ำเสมอ รอบเดินเบานิ่ง 780 รอบ/นาที เกียร์เปลี่ยนนุ่ม",
        },
        {
          id: "body",
          label: "โครงสร้างตัวถังและสี",
          score: 96,
          status: "ดีเยี่ยม",
          note: "แชสซีตรงตามสเปกโรงงาน เก็บรอยสะเก็ดหินกันชนหน้าเพียงจุดเล็ก",
        },
        {
          id: "suspension",
          label: "ช่วงล่าง Adaptive M และเบรก",
          score: 95,
          status: "ผ่านมาตรฐาน",
          note: "โช้คอัพไม่มีซึม จานเบรก M Sport ไม่คด ผ้าเบรกเหลือ 80%",
        },
        {
          id: "interior",
          label: "ห้องโดยสารและระบบไฟฟ้า",
          score: 97,
          status: "ดีเยี่ยม",
          note: "ไร้กลิ่นอับและคราบความชื้น เซ็นเซอร์ช่วยขับขี่ทำงานแม่นยำ",
        },
        {
          id: "wheels",
          label: "ล้อและยาง",
          score: 94,
          status: "ผ่านมาตรฐาน",
          note: "ล้อเดิมไม่ดุ้งไม่ซ่อม ยาง Run-flat ดอกยางเหลือ 78%",
        },
      ],
    },
    warranty: {
      coverageMonths: 18,
      coverageKm: 30000,
      summary: "รับประกันเครื่องยนต์และเกียร์ 18 เดือน หรือ 30,000 กม. (ข้อมูลตัวอย่าง)",
      includes: [
        "รับประกันโครงสร้างปลอดชนหนัก-น้ำท่วมตลอดอายุสัญญาซื้อคืน",
        "คุ้มครองเครื่องยนต์ เทอร์โบ เกียร์อัตโนมัติ และระบบขับเคลื่อน xDrive",
        "ตรวจเช็กสภาพฟรีทุก 6 เดือนที่ศูนย์บริการ NEXT MILE",
      ],
    },
  },
  {
    id: "nm-moto-01",
    slug: "ducati-panigale-v4-s-2023",
    category: "motorcycle",
    brand: "Ducati",
    model: "Panigale V4 S",
    trim: "Öhlins Smart EC 2.0",
    year: 2023,
    mileageKm: 4800,
    priceThb: 1190000,
    exteriorColor: "ดำด้าน Stealth Obsidian / แถบแดง",
    interiorColor: "เบาะสปอร์ต Alcantara",
    transmission: "ธรรมดา 6 จังหวะ + Quickshifter ขึ้น-ลง",
    fuelType: "เบนซิน",
    engineSpec: "Desmosedici Stradale V4 1,103 ซีซี",
    powerHp: "215.5 แรงม้า",
    location: "โชว์รูม NEXT MILE รามอินทรา-เอกมัย",
    highlightTag: "ไมล์แท้ 4,800 กม. ไม่เคยล้มแปะ",
    featuredInStory: true,
    summary:
      "ซูเปอร์ไบค์ระดับเรือธง สภาพสะสมไม่เคยลงสนามแข่ง ช่วงล่างไฟฟ้า Öhlins สมบูรณ์ไร้รอยรั่วซึม",
    gallery: [
      {
        src: "/images/moto-panigale.jpg",
        alt: "Ducati Panigale V4 S สีดำด้านในสตูดิโอ",
        caption: "แฟริ่งและโครงสร้างด้านข้าง — ไร้รอยล้มแปะหรือรอยขูดขีด",
      },
      {
        src: "/images/detail-moto-cockpit.jpg",
        alt: "แผงคอและหน้าจอ TFT ซูเปอร์ไบค์",
        caption: "แผงคอ CNC แฮนด์จับโช้ค และหน้าจอ TFT ไร้โค้ดผิดปกติ",
      },
      {
        src: "/images/detail-wheel.jpg",
        alt: "ชุดเบรกและล้อฟอร์จสมรรถนะสูง",
        caption: "จานเบรกคู่ Brembo Stylema หนาเต็มและยาง Pirelli Diablo Supercorsa",
      },
    ],
    ownershipHistory: {
      ownerCount: 1,
      ownerType: "เจ้าของมือเดียว (นักสะสม)",
      registrationProvince: "กรุงเทพมหานคร",
      serviceBook: "เช็กระยะที่ Ducati Thailand ครบทั้ง 1,000 และ 4,000 กม.",
      keysCount: 2,
      notes: "ไม่เคยขี่ลุยฝน จอดบนสแตนด์ในห้องควบคุมความชื้น",
    },
    accidentFloodHistory: {
      structuralAccident: false,
      floodDamage: false,
      fireDamage: false,
      odometerVerified: true,
      paintMicronRange: "แฟริ่งสีเดิมโรงงาน 100%",
      summary:
        "วัดศูนย์เฟรมและแผงคอด้วยเลเซอร์ตรงเป๊ะ 0.0 มม. ไม่เคยล้ม ไม่เคยชน ไม่จมน้ำ",
    },
    inspection: {
      overallScore: 99,
      totalPoints: 120,
      passedPoints: 119,
      inspectedDate: "15 ธ.ค. 2569",
      inspectorCode: "NM-MOTO-005",
      verdict: "ผ่านเกณฑ์ NEXT MILE Superbike Certified",
      subsystems: [
        {
          id: "engine",
          label: "เครื่องยนต์ V4 และคลัตช์",
          score: 99,
          status: "ดีเยี่ยม",
          note: "เสียงวาล์ว Desmo ปกติสมบูรณ์ Quickshifter ทำงานเฉียบคม",
        },
        {
          id: "frame",
          label: "เฟรมหลักและแฟริ่ง",
          score: 100,
          status: "ดีเยี่ยม",
          note: "สเต็ปกันเลี้ยว (Steering Stop) เดิมโรงงานไร้ร่องรอยกระแทก",
        },
        {
          id: "suspension",
          label: "โช้คไฟฟ้า Öhlins และเบรก",
          score: 98,
          status: "ดีเยี่ยม",
          note: "ซีลโช้คหน้า-หลังแห้งสนิท ระบบปรับหนืดไฟฟ้าตอบสนองครบทุกโหมด",
        },
        {
          id: "wheels",
          label: "ล้อฟอร์จ โซ่-สเตอร์ และยาง",
          score: 98,
          status: "ดีเยี่ยม",
          note: "โซ่ไม่ตาย ฟันสเตอร์คมสวย ยางดอกเหลือ 85%",
        },
      ],
    },
    warranty: {
      coverageMonths: 12,
      coverageKm: 15000,
      summary: "รับประกันเครื่องยนต์และเกียร์ 12 เดือน หรือ 15,000 กม. (ข้อมูลตัวอย่าง)",
      includes: [
        "การันตีไม่เคยชนหนัก ไม่เคยสไลด์เฟรม และเลขไมล์แท้ 100%",
        "คุ้มครองเครื่องยนต์ ระบบหัวฉีด และกล่อง ECU หลัก",
        "บริการรถสไลด์รับ-ส่งฉุกเฉินสำหรับบิ๊กไบค์โดยเฉพาะ",
      ],
    },
  },
  {
    id: "nm-car-01",
    slug: "porsche-taycan-4s-2023",
    category: "car",
    brand: "Porsche",
    model: "Taycan 4S",
    trim: "Performance Battery Plus",
    year: 2023,
    mileageKm: 14200,
    priceThb: 4890000,
    exteriorColor: "ดำ Jet Black Metallic",
    interiorColor: "หนังแท้สีดำ Slate Black",
    transmission: "อัตโนมัติ 2 จังหวะ ขับเคลื่อน 4 ล้อ",
    fuelType: "ไฟฟ้า 100% (BEV)",
    engineSpec: "มอเตอร์ไฟฟ้าคู่ 93.4 kWh",
    powerHp: "571 แรงม้า",
    location: "โชว์รูม NEXT MILE รามอินทรา-เอกมัย",
    highlightTag: "คัดสภาพระดับโชว์รูม",
    summary:
      "สภาพสีเดิมโรงงานรอบคัน สุขภาพแบตเตอรี่แรงดันสูง 97.4% พร้อมประวัติเข้าศูนย์ AAS ครบทุกระยะ",
    gallery: [
      {
        src: "/images/car-taycan.jpg",
        alt: "Porsche Taycan 4S สีดำ Jet Black ในสตูดิโอ",
        caption: "มุมเฉียงด้านหน้า — สีเดิมโรงงานเคลือบปกป้อง PPF เต็มคัน",
      },
      {
        src: "/images/detail-interior.jpg",
        alt: "ห้องโดยสารหนังแท้โทนเข้ม Porsche Taycan 4S",
        caption: "ห้องโดยสารและคอนโซลกลาง — ไร้รอยขีดข่วน ระบบไฟฟ้าสมบูรณ์ 100%",
      },
      {
        src: "/images/detail-wheel.jpg",
        alt: "ล้ออัลลอยและคาลิปเปอร์เบรกสีแดง",
        caption: "ชุดล้อ Forged และจานเบรกสมรรถนะสูง ดอกยางคงเหลือ 88%",
      },
    ],
    ownershipHistory: {
      ownerCount: 1,
      ownerType: "เจ้าของมือเดียว (บุคคลธรรมดา)",
      registrationProvince: "กรุงเทพมหานคร",
      serviceBook: "เข้าศูนย์บริการอย่างเป็นทางการครบทุกระยะ",
      keysCount: 2,
      notes: "ใช้งานเฉพาะในเมือง จอดในโรงรถมีหลังคาตลอดอายุการใช้งาน",
    },
    accidentFloodHistory: {
      structuralAccident: false,
      floodDamage: false,
      fireDamage: false,
      odometerVerified: true,
      paintMicronRange: "118–126 ไมครอน (สีเดิมโรงงาน)",
      summary:
        "ตรวจโครงสร้างแชสซีด้วยเลเซอร์ไม่พบรอยตัดต่อ ไม่มีประวัติชนหนักและไม่เคยจมน้ำ",
    },
    inspection: {
      overallScore: 98,
      totalPoints: 210,
      passedPoints: 208,
      inspectedDate: "14 ธ.ค. 2569",
      inspectorCode: "NM-INS-041",
      verdict: "ผ่านเกณฑ์ NEXT MILE Certified ระดับสูงสุด",
      subsystems: [
        {
          id: "powertrain",
          label: "ระบบขับเคลื่อนและแบตเตอรี่",
          score: 99,
          status: "ดีเยี่ยม",
          note: "State of Health แบตเตอรี่ 97.4% ไม่มีโค้ดผิดปกติใน ECU",
        },
        {
          id: "body",
          label: "โครงสร้างตัวถังและสี",
          score: 98,
          status: "ดีเยี่ยม",
          note: "น็อตฝาโปรง ประตู และเสาโครงสร้างไม่เคยขยับ สีเดิมทุกชิ้น",
        },
        {
          id: "suspension",
          label: "ช่วงล่างถุงลมและเบรก",
          score: 97,
          status: "ดีเยี่ยม",
          note: "ช่วงล่าง PASM ทำงานนุ่มนวล ไม่มีเสียงดัง ผ้าเบรกเหลือ 86%",
        },
        {
          id: "interior",
          label: "ห้องโดยสารและระบบไฟฟ้า",
          score: 99,
          status: "ดีเยี่ยม",
          note: "ตรวจความชื้นใต้พรมและจุดเชื่อมสายไฟ 0% ไม่พบคราบน้ำ",
        },
        {
          id: "wheels",
          label: "ล้อและยาง",
          score: 96,
          status: "ผ่านมาตรฐาน",
          note: "ยาง Michelin Pilot Sport ปี 2024 ดอกยางลึก 6.5 มม.",
        },
      ],
    },
    warranty: {
      coverageMonths: 24,
      coverageKm: 40000,
      summary: "รับประกันระบบขับเคลื่อนและไฟฟ้า 24 เดือน หรือ 40,000 กม. (ข้อมูลตัวอย่าง)",
      includes: [
        "รับประกันซื้อคืนเต็มจำนวนหากตรวจพบชนหนัก พลิกคว่ำ หรือน้ำท่วม",
        "คุ้มครองมอเตอร์ อินเวอร์เตอร์ และอุปกรณ์อิเล็กทรอนิกส์หลัก",
        "บริการช่วยเหลือฉุกเฉิน 24 ชั่วโมงทั่วประเทศ",
      ],
    },
  },
  {
    id: "nm-car-03",
    slug: "mercedes-benz-c350e-amg-2023",
    category: "car",
    brand: "Mercedes-Benz",
    model: "C 350 e",
    trim: "AMG Dynamic (W206)",
    year: 2023,
    mileageKm: 19500,
    priceThb: 2390000,
    exteriorColor: "เทา Graphite Grey Metallic",
    interiorColor: "หนังสีดำ Artico สลับเมทัลลิก",
    transmission: "อัตโนมัติ 9 จังหวะ 9G-TRONIC",
    fuelType: "ปลั๊กอินไฮบริด (PHEV)",
    engineSpec: "เบนซิน 2.0 เทอร์โบ + มอเตอร์ไฟฟ้า",
    powerHp: "313 แรงม้า",
    location: "โชว์รูม NEXT MILE สาทร-พระราม 3",
    highlightTag: "วิ่งไฟฟ้าล้วนได้ 100 กม.",
    summary:
      "รถศูนย์ไทยมือเดียว เลขไมล์แท้ 19,500 กม. ระบบไฮบริดและแบตเตอรี่ตรวจละเอียดผ่านครบทุกจุด",
    gallery: [
      {
        src: "/images/car-c350e.jpg",
        alt: "Mercedes-Benz C 350 e AMG Dynamic สีเทา Graphite Grey",
        caption: "โปรไฟล์ด้านข้าง — ตัวถังไร้รอยบุบ เงางามสม่ำเสมอทุกแผง",
      },
      {
        src: "/images/detail-interior.jpg",
        alt: "ห้องโดยสาร Mercedes-Benz C 350 e",
        caption: "ห้องโดยสารสภาพเหมือนใหม่ อุปกรณ์และหน้าจอกลางทำงานครบ",
      },
      {
        src: "/images/detail-wheel.jpg",
        alt: "ชุดล้อและจานเบรก AMG",
        caption: "ล้ออัลลอย AMG 18 นิ้วไร้รอยเบียดขอบฟุตบาท",
      },
    ],
    ownershipHistory: {
      ownerCount: 1,
      ownerType: "เจ้าของมือเดียว (ผู้บริหาร)",
      registrationProvince: "กรุงเทพมหานคร",
      serviceBook: "เข้าศูนย์ Mercedes-Benz Thailand ครบทุกรอบ",
      keysCount: 2,
      notes: "ชาร์จไฟบ้าน AC สม่ำเสมอ ไม่เคยผ่านการชาร์จเร็วที่ทำให้แบตเสื่อม",
    },
    accidentFloodHistory: {
      structuralAccident: false,
      floodDamage: false,
      fireDamage: false,
      odometerVerified: true,
      paintMicronRange: "115–128 ไมครอน (สีเดิมโรงงาน)",
      summary:
        "ตรวจเช็กประวัติเคลมประกันและสแกนโครงสร้าง ปลอดชนหนักและปลอดน้ำท่วม 100%",
    },
    inspection: {
      overallScore: 97,
      totalPoints: 210,
      passedPoints: 206,
      inspectedDate: "16 ธ.ค. 2569",
      inspectorCode: "NM-INS-027",
      verdict: "ผ่านเกณฑ์ NEXT MILE Certified",
      subsystems: [
        {
          id: "powertrain",
          label: "เครื่องยนต์และระบบไฮบริด",
          score: 98,
          status: "ดีเยี่ยม",
          note: "การสลับโหมดไฟฟ้า-น้ำมันราบรื่น สุขภาพแบตเตอรี่ 96%",
        },
        {
          id: "body",
          label: "โครงสร้างตัวถังและสี",
          score: 97,
          status: "ดีเยี่ยม",
          note: "แนวรอยต่อประตูและฝาท้ายได้มาตรฐานทุกจุด",
        },
        {
          id: "suspension",
          label: "ช่วงล่างและระบบเบรก",
          score: 96,
          status: "ดีเยี่ยม",
          note: "ช่วงล่างแน่น ไม่มีเสียงจากลูกหมากหรือบูชปีกนก",
        },
        {
          id: "interior",
          label: "ห้องโดยสารและระบบไฟฟ้า",
          score: 98,
          status: "ดีเยี่ยม",
          note: "ไฟ Ambient Light และกล้อง 360 องศาคมชัดครบทุกมุม",
        },
        {
          id: "wheels",
          label: "ล้อและยาง",
          score: 95,
          status: "ผ่านมาตรฐาน",
          note: "ยางหน้า-หลังสึกเสมอกัน ศูนย์ล้อตรงเป๊ะ",
        },
      ],
    },
    warranty: {
      coverageMonths: 24,
      coverageKm: 40000,
      summary: "รับประกันระบบขับเคลื่อน 24 เดือน หรือ 40,000 กม. (ข้อมูลตัวอย่าง)",
      includes: [
        "การันตีไม่ชนหนัก ไม่จมน้ำ ไม่กรอไมล์ ระบุในสัญญาซื้อขาย",
        "คุ้มครองเครื่องยนต์ เกียร์ 9G-TRONIC และระบบปลั๊กอินไฮบริด",
        "บริการรถทดแทนระหว่างซ่อมตามเงื่อนไข",
      ],
    },
  },
  {
    id: "nm-car-04",
    slug: "audi-a5-coupe-45-tfsi-2022",
    category: "car",
    brand: "Audi",
    model: "A5 Coupé",
    trim: "45 TFSI quattro S line",
    year: 2022,
    mileageKm: 26400,
    priceThb: 2150000,
    exteriorColor: "ดำ Mythos Black Metallic",
    interiorColor: "หนังสีดำสลับ Alcantara",
    transmission: "อัตโนมัติ 7 จังหวะ S tronic ขับเคลื่อน 4 ล้อ",
    fuelType: "เบนซิน Mild-Hybrid",
    engineSpec: "เบนซิน 2.0 ลิตร เทอร์โบ quattro",
    powerHp: "249 แรงม้า",
    location: "โชว์รูม NEXT MILE สาทร-พระราม 3",
    highlightTag: "คูเป้ 2 ประตูขับสี่ quattro",
    summary:
      "ทรงคูเป้ไร้กรอบกระจกที่ดูแลอย่างประณีต ตัวถังดำเงาลึก พร้อมระบบขับเคลื่อน quattro มั่นใจทุกสภาพถนน",
    gallery: [
      {
        src: "/images/car-a5.jpg",
        alt: "Audi A5 Coupé 45 TFSI quattro สีดำ Mythos Black",
        caption: "ด้านข้างและหลังคา Fastback — เส้นสายคมชัดไร้ลักยิ้ม",
      },
      {
        src: "/images/detail-engine.jpg",
        alt: "ห้องเครื่องยนต์ Audi 2.0 TFSI",
        caption: "ห้องเครื่องเดิมโรงงาน ชิ้นส่วนพลาสติกและท่อยางอยู่ในสภาพดีเยี่ยม",
      },
      {
        src: "/images/detail-wheel.jpg",
        alt: "ชุดล้ออัลลอย Audi Sport",
        caption: "ล้อ Audi Sport และชุดเบรกตรวจเช็กความหนาจานเรียบร้อย",
      },
    ],
    ownershipHistory: {
      ownerCount: 2,
      ownerType: "บุคคลธรรมดา (โอนในครอบครัวเดียวกัน)",
      registrationProvince: "นนทบุรี",
      serviceBook: "ประวัติศูนย์ Audi Thailand ครบถ้วนทุกใบเสร็จ",
      keysCount: 2,
      notes: "เล่มทะเบียนพร้อมโอนทันที ไม่มีภาระผูกพัน",
    },
    accidentFloodHistory: {
      structuralAccident: false,
      floodDamage: false,
      fireDamage: false,
      odometerVerified: true,
      paintMicronRange: "114–130 ไมครอน",
      summary:
        "ตรวจโครงสร้างเสา A-B-C และพื้นตัวถังสมบูรณ์ ไม่พบประวัติอุบัติเหตุหนักหรือน้ำท่วม",
    },
    inspection: {
      overallScore: 95,
      totalPoints: 210,
      passedPoints: 202,
      inspectedDate: "09 ธ.ค. 2569",
      inspectorCode: "NM-INS-012",
      verdict: "ผ่านเกณฑ์ NEXT MILE Certified",
      subsystems: [
        {
          id: "powertrain",
          label: "เครื่องยนต์และเกียร์ S tronic",
          score: 96,
          status: "ดีเยี่ยม",
          note: "คลัตช์คู่จับไวไม่กระตุก ระบบขับเคลื่อน quattro ทำงานเต็มประสิทธิภาพ",
        },
        {
          id: "body",
          label: "โครงสร้างตัวถังและสี",
          score: 95,
          status: "ผ่านมาตรฐาน",
          note: "สีเดิมเกือบทั้งคัน มีทำสีกันชนหลังแบบเก็บงานรอยขูดเล็กน้อย",
        },
        {
          id: "suspension",
          label: "ช่วงล่างและระบบเบรก",
          score: 95,
          status: "ผ่านมาตรฐาน",
          note: "ตั้งศูนย์ถ่วงล้อเรียบร้อย ยางเบ้าโช้คแน่นสมบูรณ์",
        },
        {
          id: "interior",
          label: "ห้องโดยสารและระบบไฟฟ้า",
          score: 96,
          status: "ดีเยี่ยม",
          note: "กระจกไร้กรอบซีลแน่น ไม่มีเสียงลมรั่วที่ความเร็วสูง",
        },
        {
          id: "wheels",
          label: "ล้อและยาง",
          score: 94,
          status: "ผ่านมาตรฐาน",
          note: "ดอกยางคงเหลือ 75% พร้อมใช้งานได้อีกยาวนาน",
        },
      ],
    },
    warranty: {
      coverageMonths: 12,
      coverageKm: 25000,
      summary: "รับประกันเครื่องยนต์และเกียร์ 12 เดือน หรือ 25,000 กม. (ข้อมูลตัวอย่าง)",
      includes: [
        "การันตีโครงสร้างและเลขไมล์แท้ 100%",
        "คุ้มครองเครื่องยนต์ เกียร์ S tronic และระบบขับเคลื่อน quattro",
        "ช่วยเหลือฉุกเฉิน 24 ชั่วโมงตลอดระยะประกัน",
      ],
    },
  },
  {
    id: "nm-moto-02",
    slug: "bmw-s1000rr-m-package-2022",
    category: "motorcycle",
    brand: "BMW",
    model: "S 1000 RR",
    trim: "M Package Carbon",
    year: 2022,
    mileageKm: 6900,
    priceThb: 895000,
    exteriorColor: "ดำ Blackstorm Metallic / คาร์บอน",
    interiorColor: "เบาะสปอร์ต M",
    transmission: "ธรรมดา 6 จังหวะ + Shift Assistant Pro",
    fuelType: "เบนซิน",
    engineSpec: "4 สูบเรียง 999 ซีซี ShiftCam",
    powerHp: "207 แรงม้า",
    location: "โชว์รูม NEXT MILE รามอินทรา-เอกมัย",
    highlightTag: "ชุดแต่ง M Package แท้ศูนย์",
    summary:
      "บิ๊กไบค์ 4 สูบเรียงขุมพลัง ShiftCam ขี่ง่ายและแม่นยำ เลขไมล์แท้ 6,900 กม. พร้อมเอกสารครบโอน",
    gallery: [
      {
        src: "/images/moto-s1000rr.jpg",
        alt: "BMW S 1000 RR สีดำ Blackstorm Metallic",
        caption: "ด้านหน้าและแฟริ่งคาร์บอน — ไม่เคยล้มไม่เคยซ่อมสี",
      },
      {
        src: "/images/detail-moto-cockpit.jpg",
        alt: "หน้าปัดและแผงคอ BMW S 1000 RR",
        caption: "หน้าจอ TFT สีคมชัด ประกับสวิตช์และระบบช่วยขับขี่ทำงานปกติ 100%",
      },
      {
        src: "/images/detail-wheel.jpg",
        alt: "ล้อและระบบเบรกสมรรถนะสูง",
        caption: "จานเบรกคู่ไม่คด คาลิปเปอร์สะอาด ผ้าเบรกเหลือ 90%",
      },
    ],
    ownershipHistory: {
      ownerCount: 1,
      ownerType: "เจ้าของมือเดียว (บุคคลธรรมดา)",
      registrationProvince: "ชลบุรี",
      serviceBook: "เข้าศูนย์ BMW Motorrad ครบทุกระยะ",
      keysCount: 2,
      notes: "ใช้งานออกทริปวันหยุดอย่างเดียว ไม่เคยใช้แข่งขัน",
    },
    accidentFloodHistory: {
      structuralAccident: false,
      floodDamage: false,
      fireDamage: false,
      odometerVerified: true,
      paintMicronRange: "แฟริ่งเดิมโรงงาน 100%",
      summary:
        "ตรวจเช็กจุดยึดเฟรม แผงคอ และสวิงอาร์มสมบูรณ์ ปลอดล้มหนักและน้ำท่วม",
    },
    inspection: {
      overallScore: 97,
      totalPoints: 120,
      passedPoints: 117,
      inspectedDate: "12 ธ.ค. 2569",
      inspectorCode: "NM-MOTO-009",
      verdict: "ผ่านเกณฑ์ NEXT MILE Superbike Certified",
      subsystems: [
        {
          id: "engine",
          label: "เครื่องยนต์ ShiftCam และเกียร์",
          score: 98,
          status: "ดีเยี่ยม",
          note: "กำลังอัดครบ 4 สูบ ระบบวาล์วแปรผัน ShiftCam ทำงานแม่นยำ",
        },
        {
          id: "frame",
          label: "เฟรม Flex Frame และแฟริ่ง",
          score: 97,
          status: "ดีเยี่ยม",
          note: "เฟรมตรงสมบูรณ์ ไม่มีรอยบุบหรือรอยเชื่อมแก้ไข",
        },
        {
          id: "suspension",
          label: "ช่วงล่าง DDC และระบบเบรก",
          score: 96,
          status: "ดีเยี่ยม",
          note: "โช้คหัวกลับไม่มีรอยตามด จานเบรกเรียบเนียน",
        },
        {
          id: "wheels",
          label: "ล้อ ยาง และโซ่สเตอร์",
          score: 96,
          status: "ผ่านมาตรฐาน",
          note: "ล้อกลมศูนย์เป๊ะ ยางเหลือ 82%",
        },
      ],
    },
    warranty: {
      coverageMonths: 12,
      coverageKm: 15000,
      summary: "รับประกันเครื่องยนต์และเกียร์ 12 เดือน หรือ 15,000 กม. (ข้อมูลตัวอย่าง)",
      includes: [
        "การันตีเฟรมแท้ไม่คดงอและเลขไมล์จริงทุกคัน",
        "คุ้มครองเครื่องยนต์ เกียร์ และระบบอิเล็กทรอนิกส์ควบคุมการขับขี่",
        "ตรวจเช็กความปลอดภัยฟรีก่อนออกทริป 2 ครั้งต่อปี",
      ],
    },
  },
];

export const STORY_ANNOTATIONS_CAR: StoryAnnotation[] = [
  {
    id: "ann-body",
    partKey: "body_panels",
    label: "โครงสร้างตัวถังและสี",
    metric: "112–124 ไมครอน",
    status: "ผ่าน 100%",
    detail:
      "สแกนแชสซี BMW M340i ด้วยเลเซอร์ — ปลอดชนหนัก ปลอดตัดต่อ สีเดิมโรงงานรอบคัน",
    anchor2D: [62, 30],
    align: "right",
  },
  {
    id: "ann-engine",
    partKey: "engine",
    label: "เครื่องยนต์ 6 สูบ 3.0L เทอร์โบ",
    metric: "กำลังอัดครบ 6 สูบ • 387 แรงม้า",
    status: "เดิมสนิท",
    detail:
      "เครื่อง TwinPower Turbo ไม่เคยรีแมพ รอบเดินเบานิ่ง 780 รอบ/นาที ไร้โค้ด ECU",
    anchor2D: [42, 44],
    align: "left",
  },
  {
    id: "ann-interior",
    partKey: "interior",
    label: "ห้องโดยสารและระบบไฟฟ้า",
    metric: "ความชื้น 0%",
    status: "ปลอดน้ำท่วม",
    detail:
      "ตรวจใต้พรม โครงเบาะหนัง Vernasca และโมดูลไฟฟ้าครบทุกจุด ไม่มีคราบน้ำ",
    anchor2D: [67, 49],
    align: "right",
  },
  {
    id: "ann-suspension",
    partKey: "suspension",
    label: "ช่วงล่าง Adaptive M และเบรก",
    metric: "ผ้าเบรกเหลือ 80%",
    status: "สมบูรณ์",
    detail:
      "โช้ค Adaptive M ไม่มีซึม จานเบรก M Sport ไม่คด ระบบขับสี่ xDrive สมดุล",
    anchor2D: [57, 62],
    align: "left",
  },
  {
    id: "ann-wheels",
    partKey: "wheels",
    label: "ล้อ M Sport และยาง",
    metric: "ดอกยาง 78%",
    status: "ศูนย์ล้อตรง",
    detail:
      "ล้อเดิมโรงงานไม่ดุ้งไม่ซ่อม ยาง Run-flat ตรวจอายุและแรงดันลมครบทั้ง 4 เส้น",
    anchor2D: [77, 61],
    align: "right",
  },
];

export const STORY_ANNOTATIONS_MOTO: StoryAnnotation[] = [
  {
    id: "moto-frame",
    partKey: "frame",
    label: "เฟรม Front Frame และแผงคอ",
    metric: "ศูนย์ตรง 0.0 มม.",
    status: "ไม่เคยล้มหนัก",
    detail:
      "วัดศูนย์เฟรม Panigale V4 S ด้วยเลเซอร์ สเต็ปกันเลี้ยวเดิมโรงงานไร้รอยกระแทก",
    anchor2D: [52, 36],
    align: "left",
  },
  {
    id: "moto-engine",
    partKey: "engine",
    label: "เครื่องยนต์ V4 Desmosedici",
    metric: "1,103 ซีซี • 215.5 แรงม้า",
    status: "ผ่าน 120 จุด",
    detail:
      "เช็กกำลังอัดครบ 4 สูบ V4 เสียงวาล์ว Desmo ปกติ และ Quickshifter ขึ้น-ลงเฉียบคม",
    anchor2D: [48, 56],
    align: "left",
  },
  {
    id: "moto-suspension",
    partKey: "suspension",
    label: "โช้คไฟฟ้า Öhlins & Brembo",
    metric: "ซีลแห้ง 100%",
    status: "จานเบรกไม่คด",
    detail:
      "โช้คหัวกลับ Öhlins Smart EC 2.0 ตอบสนองครบโหมด คาลิปเปอร์ Brembo Stylema หนาเต็ม",
    anchor2D: [62, 59],
    align: "right",
  },
];

export const WARRANTY_TERMS_SAMPLE: WarrantyTerm[] = [
  {
    code: "01",
    title: "การันตีโครงสร้างและประวัติแท้ 100%",
    duration: "รับประกันซื้อคืนเต็มราคา",
    detail:
      "รถทุกคันระบุเงื่อนไขในสัญญาชัดเจน หากตรวจพบชนหนัก พลิกคว่ำ ตัดต่อตัวถัง น้ำท่วม หรือกรอไมล์ ยินดีรับซื้อคืนเต็มจำนวน (เงื่อนไขตัวอย่าง)",
  },
  {
    code: "02",
    title: "ตรวจละเอียด 210 จุดสำหรับรถยนต์ / 120 จุดสำหรับบิ๊กไบค์",
    duration: "พร้อมรายงานดิจิทัลทุกคัน",
    detail:
      "วัดความหนาสีทุกชิ้นด้วยเครื่องอัลตราโซนิก สแกนกล่อง ECU ทุกระบบ ทดสอบกำลังอัดเครื่องยนต์ และตรวจสอบประวัติการเข้าศูนย์ก่อนขึ้นโชว์รูม",
  },
  {
    code: "03",
    title: "คุ้มครองเครื่องยนต์ เกียร์ และระบบหลักหลังการขาย",
    duration: "สูงสุด 24 เดือน / 40,000 กม.",
    detail:
      "ครอบคลุมชิ้นส่วนสำคัญพร้อมบริการช่วยเหลือฉุกเฉิน 24 ชั่วโมงทั่วประเทศ และตรวจเช็กสภาพตามระยะฟรีที่ศูนย์มาตรฐาน NEXT MILE (เงื่อนไขตัวอย่าง)",
  },
];

export const SELL_BRANDS: Record<VehicleCategory, string[]> = {
  car: [
    "Porsche",
    "BMW",
    "Mercedes-Benz",
    "Audi",
    "Lexus",
    "Volvo",
    "MINI",
    "Toyota",
    "Honda",
    "Tesla",
    "ยี่ห้ออื่น ๆ",
  ],
  motorcycle: [
    "Ducati",
    "BMW Motorrad",
    "Triumph",
    "Kawasaki",
    "Yamaha",
    "Honda BigBike",
    "Harley-Davidson",
    "Aprilia",
    "ยี่ห้ออื่น ๆ",
  ],
};
