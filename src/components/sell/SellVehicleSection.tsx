"use client";

import React, { useEffect, useState } from "react";
import {
  Car,
  Bike,
  Upload,
  X,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { SELL_BRANDS, VehicleCategory } from "@/data/sampleData";

interface UploadedPhoto {
  id: string;
  name: string;
  previewUrl: string;
}

interface SellFormState {
  vehicleType: VehicleCategory;
  brand: string;
  model: string;
  year: string;
  mileageKm: string;
  condition: "ดีเยี่ยม" | "ดี" | "ปานกลาง" | "ต้องเก็บงาน";
  accidentHistory: "ไม่เคยชนหนักหรือน้ำท่วม" | "เคยทำสีเล็กน้อย" | "เคยมีอุบัติเหตุ";
  serviceHistory: "เข้าศูนย์ครบทุกระยะ" | "ดูแลอู่เฉพาะทาง" | "ไม่แน่ใจ";
  notes: string;
  contactName: string;
  contactPhone: string;
  contactLine: string;
  preferredTime: string;
  consentAccepted: boolean;
}

const STEPS = [
  { num: 1, title: "ข้อมูลรถ", subtitle: "ประเภท ยี่ห้อ รุ่น ปี และเลขไมล์" },
  { num: 2, title: "สภาพและประวัติ", subtitle: "สภาพตัวถังและการดูแลรักษา" },
  { num: 3, title: "รูปรถ", subtitle: "แนบภาพเพื่อให้ประเมินแม่นยำขึ้น" },
  { num: 4, title: "ข้อมูลติดต่อ", subtitle: "ช่องทางติดต่อและความยินยอมข้อมูล" },
] as const;

export function SellVehicleSection() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [form, setForm] = useState<SellFormState>({
    vehicleType: "car",
    brand: "BMW",
    model: "",
    year: "2022",
    mileageKm: "",
    condition: "ดีเยี่ยม",
    accidentHistory: "ไม่เคยชนหนักหรือน้ำท่วม",
    serviceHistory: "เข้าศูนย์ครบทุกระยะ",
    notes: "",
    contactName: "",
    contactPhone: "",
    contactLine: "",
    preferredTime: "ช่วงบ่าย (13:00 – 17:00 น.)",
    consentAccepted: false,
  });

  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTypeChange = (nextType: VehicleCategory) => {
    setForm((prev) => ({
      ...prev,
      vehicleType: nextType,
      brand: SELL_BRANDS[nextType][0],
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remaining = Math.max(0, 6 - photos.length);
    const added: UploadedPhoto[] = Array.from(files)
      .slice(0, remaining)
      .map((file) => ({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        previewUrl: URL.createObjectURL(file),
      }));

    setPhotos((prev) => [...prev, ...added]);
    e.target.value = "";
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const validateAndNext = () => {
    setError(null);
    if (step === 1) {
      if (!form.brand.trim() || !form.model.trim()) {
        setError("กรุณาระบุยี่ห้อและรุ่นรถของคุณ");
        return;
      }
      if (!form.year || !form.mileageKm.trim()) {
        setError("กรุณาระบุปีรถและเลขไมล์โดยประมาณ");
        return;
      }
    }
    if (step < 4) {
      setStep((s) => (s + 1) as 1 | 2 | 3 | 4);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!form.contactName.trim() || !form.contactPhone.trim()) {
      setError("กรุณากรอกชื่อ-นามสกุล และเบอร์โทรศัพท์ติดต่อ");
      return;
    }
    if (!form.consentAccepted) {
      setError(
        "กรุณายืนยันความยินยอมในการใช้ข้อมูลเพื่อการประเมินราคาและติดต่อกลับ"
      );
      return;
    }

    const code = `NM-VAL-${Math.floor(10000 + Math.random() * 90000)}`;
    setSubmittedRef(code);
  };

  const handleReset = () => {
    photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPhotos([]);
    setSubmittedRef(null);
    setStep(1);
    setError(null);
    setForm((prev) => ({
      ...prev,
      model: "",
      mileageKm: "",
      notes: "",
      contactName: "",
      contactPhone: "",
      contactLine: "",
      consentAccepted: false,
    }));
  };

  const yearOptions = Array.from({ length: 16 }, (_, i) => String(2026 - i));

  return (
    <section
      id="sell"
      className="relative z-10 w-full border-t border-[#F3F1EC]/10 bg-[#080808] py-20 pb-28 md:py-28 md:pb-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 text-xs text-[#9EA3AD]">
              <span className="h-[1px] w-7 bg-[#D91E2A]" />
              <span>ขายรถให้เรา</span>
            </div>
            <h2 className="thai-display mt-3 text-3xl font-semibold text-[#F3F1EC] sm:text-4xl md:text-5xl">
              ประเมินราคารถคุณอย่างตรงไปตรงมา
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#9EA3AD] md:text-base">
              เราให้ราคาตามสภาพจริงและประวัติการดูแลของคุณ —
              ไม่กดราคาหน้างาน ไม่มีค่าธรรมเนียมแอบแฝง
              พร้อมนัดตรวจรถถึงบ้านหรือที่โชว์รูม
            </p>

            {/* Step Progress Rail */}
            <ol className="mt-10 space-y-5 border-l border-[#F3F1EC]/14 pl-5">
              {STEPS.map((st) => {
                const isActive = !submittedRef && step === st.num;
                const isDone = Boolean(submittedRef) || step > st.num;
                return (
                  <li key={st.num} className="relative">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[25px] top-1.5 h-2.5 w-2.5 border transition-colors ${
                        isActive
                          ? "border-[#D91E2A] bg-[#D91E2A]"
                          : isDone
                            ? "border-[#F3F1EC] bg-[#F3F1EC]"
                            : "border-[#F3F1EC]/30 bg-[#080808]"
                      }`}
                    />
                    <div className="flex items-baseline gap-2.5">
                      <span
                        className={`tabular-spec text-xs ${
                          isActive ? "text-[#D91E2A]" : "text-[#686D77]"
                        }`}
                      >
                        0{st.num}
                      </span>
                      <span
                        className={`text-sm font-medium ${
                          isActive || isDone
                            ? "text-[#F3F1EC]"
                            : "text-[#9EA3AD]"
                        }`}
                      >
                        {st.title}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#686D77]">
                      {st.subtitle}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right Interactive Multi-Step Valuation Panel */}
          <div className="lg:col-span-7">
            <div className="surface-metallic border border-[#F3F1EC]/12 bg-[#0B0C0F] p-6 sm:p-8 md:p-10">
              {submittedRef ? (
                /* CONFIRMATION RECEIPT */
                <div className="space-y-6 py-4">
                  <div className="flex items-start gap-3.5">
                    <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-[#D91E2A]" />
                    <div>
                      <div className="tabular-spec text-xs text-[#D91E2A]">
                        รหัสคำขอประเมินราคา {submittedRef}
                      </div>
                      <h3 className="thai-display mt-1 text-2xl font-semibold text-[#F3F1EC]">
                        ได้รับข้อมูลรถของคุณเรียบร้อยแล้ว
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#9EA3AD]">
                        เจ้าหน้าที่ผู้เชี่ยวชาญฝ่ายประเมินราคาของ NEXT MILE
                        จะตรวจสอบรายละเอียดและภาพถ่ายของคุณ
                        และติดต่อกลับพร้อมราคาประเมินเบื้องต้นภายใน 2 ชั่วโมงทำการ
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-2 gap-4 border-y border-[#F3F1EC]/10 py-5 text-sm">
                    <div>
                      <dt className="text-xs text-[#9EA3AD]">รถที่ส่งประเมิน</dt>
                      <dd className="mt-0.5 font-medium text-[#F3F1EC]">
                        {form.brand} {form.model} ({form.year})
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#9EA3AD]">เลขไมล์และสภาพ</dt>
                      <dd className="tabular-spec mt-0.5 text-[#F3F1EC]">
                        {Number(form.mileageKm || 0).toLocaleString("th-TH")}{" "}
                        กม. • {form.condition}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#9EA3AD]">รูปภาพที่แนบ</dt>
                      <dd className="tabular-spec mt-0.5 text-[#F3F1EC]">
                        {photos.length} รูป
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#9EA3AD]">ช่องทางติดต่อ</dt>
                      <dd className="tabular-spec mt-0.5 text-[#F3F1EC]">
                        {form.contactName} • {form.contactPhone}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href="#showroom"
                      className="bg-[#F3F1EC] px-6 py-3 text-sm font-medium text-[#080808] hover:bg-white"
                    >
                      เลือกชมรถในโชว์รูม
                    </a>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="border border-[#F3F1EC]/20 px-5 py-3 text-sm text-[#9EA3AD] hover:text-[#F3F1EC] cursor-pointer"
                    >
                      ส่งประเมินรถอีกคัน
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Step Header */}
                  <div className="flex items-center justify-between border-b border-[#F3F1EC]/10 pb-4">
                    <div>
                      <div className="tabular-spec text-xs text-[#D91E2A]">
                        ขั้นตอนที่ {step} จาก 4
                      </div>
                      <h3 className="mt-0.5 text-lg font-medium text-[#F3F1EC]">
                        {STEPS[step - 1].title}
                      </h3>
                    </div>
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4].map((n) => (
                        <span
                          key={n}
                          className={`h-1 w-6 ${
                            n <= step ? "bg-[#D91E2A]" : "bg-[#F3F1EC]/14"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* STEP 1: VEHICLE TYPE, BRAND, MODEL, YEAR, MILEAGE */}
                  {step === 1 && (
                    <div className="space-y-5">
                      <div>
                        <span className="text-xs text-[#9EA3AD]">
                          ประเภทรถ *
                        </span>
                        <div className="mt-2 grid grid-cols-2 gap-3">
                          {(
                            [
                              { id: "car", label: "รถยนต์", icon: Car },
                              {
                                id: "motorcycle",
                                label: "รถจักรยานยนต์",
                                icon: Bike,
                              },
                            ] as const
                          ).map((item) => {
                            const Icon = item.icon;
                            const active = form.vehicleType === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => handleTypeChange(item.id)}
                                className={`flex items-center justify-center gap-2.5 border py-3.5 text-sm font-medium transition-colors cursor-pointer ${
                                  active
                                    ? "border-[#D91E2A] bg-[#D91E2A]/14 text-[#F3F1EC]"
                                    : "border-[#F3F1EC]/14 bg-[#080808] text-[#9EA3AD] hover:border-[#F3F1EC]/35 hover:text-[#F3F1EC]"
                                }`}
                              >
                                <Icon className="h-4 w-4" />
                                <span>{item.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs text-[#9EA3AD]">
                            ยี่ห้อ *
                          </span>
                          <select
                            value={form.brand}
                            onChange={(e) =>
                              setForm((p) => ({ ...p, brand: e.target.value }))
                            }
                            className="border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-3 text-sm text-[#F3F1EC] focus:border-[#D91E2A] focus:outline-none"
                          >
                            {SELL_BRANDS[form.vehicleType].map((b) => (
                              <option key={b} value={b}>
                                {b}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs text-[#9EA3AD]">
                            รุ่น / รุ่นย่อย *
                          </span>
                          <input
                            type="text"
                            value={form.model}
                            onChange={(e) =>
                              setForm((p) => ({ ...p, model: e.target.value }))
                            }
                            placeholder={
                              form.vehicleType === "car"
                                ? "เช่น 330e M Sport หรือ Taycan 4S"
                                : "เช่น Panigale V4 หรือ S 1000 RR"
                            }
                            className="border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-3 text-sm text-[#F3F1EC] placeholder:text-[#686D77] focus:border-[#D91E2A] focus:outline-none"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs text-[#9EA3AD]">
                            ปีรถ (ค.ศ.) *
                          </span>
                          <select
                            value={form.year}
                            onChange={(e) =>
                              setForm((p) => ({ ...p, year: e.target.value }))
                            }
                            className="tabular-spec border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-3 text-sm text-[#F3F1EC] focus:border-[#D91E2A] focus:outline-none"
                          >
                            {yearOptions.map((y) => (
                              <option key={y} value={y}>
                                {y}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs text-[#9EA3AD]">
                            เลขไมล์ปัจจุบัน (กม.) *
                          </span>
                          <input
                            type="number"
                            min={0}
                            step={500}
                            value={form.mileageKm}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                mileageKm: e.target.value,
                              }))
                            }
                            placeholder="เช่น 25000"
                            className="tabular-spec border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-3 text-sm text-[#F3F1EC] placeholder:text-[#686D77] focus:border-[#D91E2A] focus:outline-none"
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  {/* STEP 2: CONDITION & HISTORY */}
                  {step === 2 && (
                    <div className="space-y-5">
                      <div>
                        <span className="text-xs text-[#9EA3AD]">
                          สภาพรถโดยรวม *
                        </span>
                        <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                          {(
                            [
                              "ดีเยี่ยม",
                              "ดี",
                              "ปานกลาง",
                              "ต้องเก็บงาน",
                            ] as const
                          ).map((cond) => (
                            <button
                              key={cond}
                              type="button"
                              onClick={() =>
                                setForm((p) => ({ ...p, condition: cond }))
                              }
                              className={`border py-3 text-sm transition-colors cursor-pointer ${
                                form.condition === cond
                                  ? "border-[#D91E2A] bg-[#D91E2A]/16 font-medium text-[#F3F1EC]"
                                  : "border-[#F3F1EC]/14 bg-[#080808] text-[#9EA3AD] hover:text-[#F3F1EC]"
                              }`}
                            >
                              {cond}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs text-[#9EA3AD]">
                            ประวัติตัวถังและอุบัติเหตุ
                          </span>
                          <select
                            value={form.accidentHistory}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                accidentHistory: e.target
                                  .value as SellFormState["accidentHistory"],
                              }))
                            }
                            className="border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-3 text-sm text-[#F3F1EC] focus:border-[#D91E2A] focus:outline-none"
                          >
                            <option value="ไม่เคยชนหนักหรือน้ำท่วม">
                              ไม่เคยชนหนักหรือน้ำท่วม
                            </option>
                            <option value="เคยทำสีเล็กน้อย">
                              เคยทำสีเก็บงานเล็กน้อย
                            </option>
                            <option value="เคยมีอุบัติเหตุ">
                              เคยมีอุบัติเหตุ (แจ้งรายละเอียดได้)
                            </option>
                          </select>
                        </label>

                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs text-[#9EA3AD]">
                            ประวัติการเข้าศูนย์บริการ
                          </span>
                          <select
                            value={form.serviceHistory}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                serviceHistory: e.target
                                  .value as SellFormState["serviceHistory"],
                              }))
                            }
                            className="border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-3 text-sm text-[#F3F1EC] focus:border-[#D91E2A] focus:outline-none"
                          >
                            <option value="เข้าศูนย์ครบทุกระยะ">
                              เข้าศูนย์บริการครบทุกระยะ
                            </option>
                            <option value="ดูแลอู่เฉพาะทาง">
                              ดูแลรักษาที่อู่เฉพาะทาง
                            </option>
                            <option value="ไม่แน่ใจ">ไม่มีบันทึก / ไม่แน่ใจ</option>
                          </select>
                        </label>
                      </div>

                      <label className="flex flex-col gap-1.5">
                        <span className="text-xs text-[#9EA3AD]">
                          รายละเอียดเพิ่มเติม / ของแต่ง / ภาระไฟแนนซ์ (ไม่บังคับ)
                        </span>
                        <textarea
                          rows={3}
                          value={form.notes}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, notes: e.target.value }))
                          }
                          placeholder="เช่น ติดฟิล์มใสกันรอย PPF เต็มคัน เหลือประกันศูนย์ 1 ปี หรือติดไฟแนนซ์อยู่"
                          className="border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-3 text-sm text-[#F3F1EC] placeholder:text-[#686D77] focus:border-[#D91E2A] focus:outline-none"
                        />
                      </label>
                    </div>
                  )}

                  {/* STEP 3: PHOTOS */}
                  {step === 3 && (
                    <div className="space-y-5">
                      <p className="text-xs leading-relaxed text-[#9EA3AD]">
                        แนบภาพถ่ายรถสูงสุด 6 รูป (มุมหน้าเฉียง ด้านข้าง ด้านหลัง
                        ห้องโดยสาร และหน้าปัดเลขไมล์)
                        เพื่อให้ทีมประเมินราคาได้แม่นยำยิ่งขึ้น (ไม่บังคับ)
                      </p>

                      <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-[#F3F1EC]/24 bg-[#080808] px-6 py-9 text-center transition-colors hover:border-[#D91E2A]">
                        <Upload className="h-6 w-6 text-[#D91E2A]" />
                        <span className="mt-3 text-sm font-medium text-[#F3F1EC]">
                          เลือกไฟล์ภาพจากเครื่องหรือมือถือ
                        </span>
                        <span className="mt-1 text-xs text-[#686D77]">
                          รองรับ JPG, PNG, WebP (แนบแล้ว {photos.length}/6 รูป)
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handlePhotoUpload}
                          className="sr-only"
                        />
                      </label>

                      {photos.length > 0 && (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                          {photos.map((photo) => (
                            <div
                              key={photo.id}
                              className="relative aspect-[16/10] overflow-hidden border border-[#F3F1EC]/14 bg-[#080808]"
                            >
                              <img
                                src={photo.previewUrl}
                                alt={photo.name}
                                className="h-full w-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => removePhoto(photo.id)}
                                aria-label={`ลบรูป ${photo.name}`}
                                className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center bg-[#080808]/85 text-[#F3F1EC] hover:bg-[#D91E2A] cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* STEP 4: CONTACT DETAILS & DATA-CONSENT CHECKBOX */}
                  {step === 4 && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs text-[#9EA3AD]">
                            ชื่อ-นามสกุล *
                          </span>
                          <input
                            type="text"
                            required
                            value={form.contactName}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                contactName: e.target.value,
                              }))
                            }
                            placeholder="ชื่อของคุณ"
                            className="border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-3 text-sm text-[#F3F1EC] placeholder:text-[#686D77] focus:border-[#D91E2A] focus:outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs text-[#9EA3AD]">
                            เบอร์โทรศัพท์ติดต่อ *
                          </span>
                          <input
                            type="tel"
                            required
                            value={form.contactPhone}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                contactPhone: e.target.value,
                              }))
                            }
                            placeholder="08X-XXX-XXXX"
                            className="tabular-spec border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-3 text-sm text-[#F3F1EC] placeholder:text-[#686D77] focus:border-[#D91E2A] focus:outline-none"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs text-[#9EA3AD]">
                            Line ID หรืออีเมล (ไม่บังคับ)
                          </span>
                          <input
                            type="text"
                            value={form.contactLine}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                contactLine: e.target.value,
                              }))
                            }
                            placeholder="@lineid หรือ name@email.com"
                            className="border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-3 text-sm text-[#F3F1EC] placeholder:text-[#686D77] focus:border-[#D91E2A] focus:outline-none"
                          />
                        </label>

                        <label className="flex flex-col gap-1.5">
                          <span className="text-xs text-[#9EA3AD]">
                            ช่วงเวลาที่สะดวกให้เจ้าหน้าที่ติดต่อกลับ
                          </span>
                          <select
                            value={form.preferredTime}
                            onChange={(e) =>
                              setForm((p) => ({
                                ...p,
                                preferredTime: e.target.value,
                              }))
                            }
                            className="border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-3 text-sm text-[#F3F1EC] focus:border-[#D91E2A] focus:outline-none"
                          >
                            <option value="ช่วงเช้า (09:30 – 12:00 น.)">
                              ช่วงเช้า (09:30 – 12:00 น.)
                            </option>
                            <option value="ช่วงบ่าย (13:00 – 17:00 น.)">
                              ช่วงบ่าย (13:00 – 17:00 น.)
                            </option>
                            <option value="ช่วงเย็น (17:00 – 20:00 น.)">
                              ช่วงเย็น (17:00 – 20:00 น.)
                            </option>
                          </select>
                        </label>
                      </div>

                      {/* Required Data-Consent Checkbox (PDPA) */}
                      <label className="flex cursor-pointer items-start gap-3 border border-[#F3F1EC]/14 bg-[#080808] p-4">
                        <input
                          type="checkbox"
                          checked={form.consentAccepted}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              consentAccepted: e.target.checked,
                            }))
                          }
                          className="mt-1 h-4 w-4 shrink-0 accent-[#D91E2A]"
                        />
                        <span className="text-xs leading-relaxed text-[#9EA3AD]">
                          ข้าพเจ้ายินยอมให้ NEXT MILE
                          เก็บรวบรวมและใช้ข้อมูลส่วนบุคคล รายละเอียดรถ
                          และภาพถ่ายที่ส่งมานี้ เพื่อวัตถุประสงค์ในการประเมินราคา
                          และให้เจ้าหน้าที่ติดต่อกลับแจ้งผลประเมินเท่านั้น
                          ตามนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA)
                        </span>
                      </label>
                    </div>
                  )}

                  {error && (
                    <p
                      role="alert"
                      className="border-l-2 border-[#D91E2A] bg-[#D91E2A]/10 px-3.5 py-2.5 text-xs text-[#F3F1EC]"
                    >
                      {error}
                    </p>
                  )}

                  {/* Step Navigation Controls */}
                  <div className="flex items-center justify-between gap-3 border-t border-[#F3F1EC]/10 pt-5">
                    {step > 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setStep((s) => (s - 1) as 1 | 2 | 3 | 4);
                        }}
                        className="inline-flex items-center gap-2 border border-[#F3F1EC]/18 px-4 py-3 text-sm text-[#9EA3AD] hover:border-[#F3F1EC]/45 hover:text-[#F3F1EC] cursor-pointer"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>ย้อนกลับ</span>
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 text-xs text-[#686D77]">
                        <ShieldCheck className="h-4 w-4 text-[#D91E2A]" />
                        <span>ข้อมูลของคุณเป็นความลับ</span>
                      </div>
                    )}

                    {step < 4 ? (
                      <button
                        type="button"
                        onClick={validateAndNext}
                        className="inline-flex items-center gap-2 bg-[#F3F1EC] px-6 py-3 text-sm font-medium text-[#080808] transition-colors hover:bg-white cursor-pointer"
                      >
                        <span>ถัดไป</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 bg-[#D91E2A] px-7 py-3 text-sm font-medium text-[#F3F1EC] transition-colors hover:bg-[#E72633] cursor-pointer"
                      >
                        <span>ส่งข้อมูลขอประเมินราคา</span>
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
