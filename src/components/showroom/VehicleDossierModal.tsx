"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  X,
  ShieldCheck,
  Calculator,
  CalendarCheck,
  CheckCircle2,
  FileCheck2,
  AlertCircle,
} from "lucide-react";
import { SAMPLE_DATA_NOTICE, VehicleRecord } from "@/data/sampleData";
import {
  calculateReducingBalanceFinance,
  formatKm,
  formatThb,
} from "@/lib/finance";

interface VehicleDossierModalProps {
  vehicle: VehicleRecord | null;
  initialTab: "overview" | "finance" | "book";
  onClose: () => void;
}

export function VehicleDossierModal({
  vehicle,
  initialTab,
  onClose,
}: VehicleDossierModalProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "finance" | "book">(
    initialTab
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Finance Calculator state (Effective Reducing-Balance Annual Rate)
  const [downPercent, setDownPercent] = useState(20);
  const [termMonths, setTermMonths] = useState(48);
  const [effectiveRate, setEffectiveRate] = useState(5.75);

  // Demo Reservation / Test-Drive Booking state
  const [bookingMode, setBookingMode] = useState<"viewing" | "reserve">(
    "viewing"
  );
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("2026-12-26");
  const [preferredSlot, setPreferredSlot] = useState("13:00 – 15:00 น.");
  const [bookingNote, setBookingNote] = useState("");
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingReceipt, setBookingReceipt] = useState<{
    refCode: string;
    mode: "viewing" | "reserve";
    name: string;
    phone: string;
    date: string;
    slot: string;
  } | null>(null);

  // Reset modal internal state when vehicle or initialTab changes
  useEffect(() => {
    if (!vehicle) return;
    setActiveTab(initialTab);
    setActiveImageIdx(0);
    setDownPercent(20);
    setTermMonths(vehicle.category === "car" ? 48 : 36);
    setEffectiveRate(vehicle.category === "car" ? 5.75 : 6.5);
    setBookingReceipt(null);
    setBookingError(null);
  }, [vehicle, initialTab]);

  // Escape key & scroll lock
  useEffect(() => {
    if (!vehicle) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [vehicle, onClose]);

  const financeEstimate = useMemo(() => {
    if (!vehicle) return null;
    return calculateReducingBalanceFinance({
      vehiclePrice: vehicle.priceThb,
      downPaymentPercent: downPercent,
      termMonths,
      effectiveAnnualRate: effectiveRate,
    });
  }, [vehicle, downPercent, termMonths, effectiveRate]);

  if (!vehicle || !financeEstimate) return null;

  const termOptions =
    vehicle.category === "car" ? [24, 36, 48, 60, 72] : [12, 24, 36, 48];

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setBookingError("กรุณากรอกชื่อ-นามสกุล และเบอร์โทรศัพท์ติดต่อ");
      return;
    }
    setBookingError(null);
    const code = `NM-DEMO-${Math.floor(1000 + Math.random() * 9000)}`;
    setBookingReceipt({
      refCode: code,
      mode: bookingMode,
      name: customerName.trim(),
      phone: customerPhone.trim(),
      date: preferredDate,
      slot: preferredSlot,
    });
  };

  const activePhoto = vehicle.gallery[activeImageIdx] ?? vehicle.gallery[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`รายละเอียด ${vehicle.brand} ${vehicle.model}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040405]/86 p-0 sm:p-5 md:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex h-[100dvh] w-full max-w-5xl flex-col overflow-hidden border-0 bg-[#0B0C0E] sm:h-auto sm:max-h-[90dvh] sm:border sm:border-[#F3F1EC]/14">
        {/* Sticky Dossier Top Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-[#F3F1EC]/10 bg-[#080808] px-5 py-4 md:px-7">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#9EA3AD]">
              <span>{vehicle.brand}</span>
              <span>•</span>
              <span className="tabular-spec">ปี {vehicle.year}</span>
              <span>•</span>
              <span className="border border-[#D91E2A]/45 px-1.5 py-0.5 text-[10px] text-[#F3F1EC]">
                {SAMPLE_DATA_NOTICE.badge}
              </span>
            </div>
            <h3 className="truncate text-lg font-semibold text-[#F3F1EC] sm:text-xl">
              {vehicle.brand} {vehicle.model}{" "}
              <span className="font-normal text-[#9EA3AD]">{vehicle.trim}</span>
            </h3>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <div className="text-[11px] text-[#9EA3AD]">ราคาเสนอขาย</div>
              <div className="tabular-spec text-lg font-semibold text-[#F3F1EC]">
                {formatThb(vehicle.priceThb)}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง"
              className="flex h-10 w-10 items-center justify-center border border-[#F3F1EC]/16 text-[#9EA3AD] transition-colors hover:border-[#F3F1EC]/50 hover:text-[#F3F1EC] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          className="grid grid-cols-3 border-b border-[#F3F1EC]/10 bg-[#0A0B0D] text-xs sm:text-sm"
        >
          {(
            [
              { id: "overview", label: "ข้อมูลและผลตรวจ", icon: FileCheck2 },
              { id: "finance", label: "คำนวณค่างวด", icon: Calculator },
              { id: "book", label: "จองสิทธิ์ / นัดชมรถ", icon: CalendarCheck },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center justify-center gap-2 border-b-2 px-3 py-3.5 transition-colors cursor-pointer ${
                  active
                    ? "border-[#D91E2A] bg-[#111216] font-medium text-[#F3F1EC]"
                    : "border-transparent text-[#9EA3AD] hover:text-[#F3F1EC]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 md:px-7 md:py-7">
          {/* TAB 1: OVERVIEW, GALLERY, TRANSPARENCY & INSPECTION */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              {/* Photo Gallery */}
              <div>
                <div className="relative aspect-[16/9] w-full overflow-hidden border border-[#F3F1EC]/10 bg-[#080808]">
                  <img
                    src={activePhoto.src}
                    alt={activePhoto.alt}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#080808]/90 via-[#080808]/45 to-transparent px-4 py-3 text-xs text-[#F3F1EC]/90 sm:text-sm">
                    {activePhoto.caption}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2.5">
                  {vehicle.gallery.map((img, idx) => (
                    <button
                      key={`${img.src}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`relative aspect-[16/9] overflow-hidden border transition-all cursor-pointer ${
                        idx === activeImageIdx
                          ? "border-[#D91E2A] opacity-100"
                          : "border-[#F3F1EC]/12 opacity-60 hover:opacity-95"
                      }`}
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Price Banner */}
              <div className="flex items-baseline justify-between border-y border-[#F3F1EC]/10 py-4 sm:hidden">
                <span className="text-xs text-[#9EA3AD]">ราคาเสนอขาย</span>
                <span className="tabular-spec text-2xl font-semibold text-[#F3F1EC]">
                  {formatThb(vehicle.priceThb)}
                </span>
              </div>

              {/* Key Vehicle Specs Ledger */}
              <div>
                <h4 className="text-sm font-medium text-[#F3F1EC]">
                  ข้อมูลทางเทคนิคหลัก
                </h4>
                <dl className="mt-3 grid grid-cols-2 gap-px bg-[#F3F1EC]/10 sm:grid-cols-4">
                  {[
                    { k: "ปีรถ", v: `${vehicle.year}` },
                    { k: "เลขไมล์แท้", v: formatKm(vehicle.mileageKm) },
                    { k: "ขุมพลัง", v: vehicle.engineSpec },
                    { k: "พละกำลัง", v: vehicle.powerHp },
                    { k: "ระบบเกียร์", v: vehicle.transmission },
                    { k: "เชื้อเพลิง", v: vehicle.fuelType },
                    { k: "สีภายนอก", v: vehicle.exteriorColor },
                    { k: "สาขาที่จอด", v: vehicle.location },
                  ].map((item) => (
                    <div key={item.k} className="bg-[#0E0F12] p-3.5">
                      <dt className="text-[11px] text-[#9EA3AD]">{item.k}</dt>
                      <dd className="tabular-spec mt-1 text-xs font-medium text-[#F3F1EC] sm:text-sm">
                        {item.v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Ownership + Accident & Flood History */}
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="border border-[#F3F1EC]/10 bg-[#0E0F12] p-5">
                  <h4 className="text-sm font-medium text-[#F3F1EC]">
                    ประวัติการครอบครองและเอกสาร
                  </h4>
                  <dl className="mt-4 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4 border-b border-[#F3F1EC]/[0.07] pb-2">
                      <dt className="text-[#9EA3AD]">จำนวนมือ</dt>
                      <dd className="text-right text-[#F3F1EC]">
                        {vehicle.ownershipHistory.ownerType}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-[#F3F1EC]/[0.07] pb-2">
                      <dt className="text-[#9EA3AD]">จังหวัดจดทะเบียน</dt>
                      <dd className="text-right text-[#F3F1EC]">
                        {vehicle.ownershipHistory.registrationProvince}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-[#F3F1EC]/[0.07] pb-2">
                      <dt className="text-[#9EA3AD]">ประวัติเข้าศูนย์</dt>
                      <dd className="text-right text-[#F3F1EC]">
                        {vehicle.ownershipHistory.serviceBook}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#9EA3AD]">กุญแจสำรอง</dt>
                      <dd className="tabular-spec text-right text-[#F3F1EC]">
                        ครบ {vehicle.ownershipHistory.keysCount} ดอก
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs text-[#9EA3AD]">
                    {vehicle.ownershipHistory.notes}
                  </p>
                </div>

                <div className="border border-[#F3F1EC]/10 bg-[#0E0F12] p-5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-[#F3F1EC]">
                      ประวัติอุบัติเหตุและน้ำท่วม
                    </h4>
                    <span className="inline-flex items-center gap-1 text-xs text-[#D91E2A]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span>ยืนยันแล้ว</span>
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                    {[
                      {
                        label: "ชนหนักโครงสร้าง",
                        value: vehicle.accidentFloodHistory.structuralAccident
                          ? "พบประวัติ"
                          : "ไม่พบประวัติ (0%)",
                      },
                      {
                        label: "ประวัติจมน้ำ / น้ำท่วม",
                        value: vehicle.accidentFloodHistory.floodDamage
                          ? "พบประวัติ"
                          : "ปลอดน้ำท่วม 100%",
                      },
                      {
                        label: "ความแท้เลขไมล์",
                        value: vehicle.accidentFloodHistory.odometerVerified
                          ? "ไมล์แท้ยืนยันจาก ECU"
                          : "รอตรวจสอบ",
                      },
                      {
                        label: "ความหนาชั้นสี",
                        value: vehicle.accidentFloodHistory.paintMicronRange,
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="border border-[#F3F1EC]/[0.08] bg-[#080808] p-3"
                      >
                        <div className="text-[#9EA3AD]">{row.label}</div>
                        <div className="mt-1 font-medium text-[#F3F1EC]">
                          {row.value}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#9EA3AD]">
                    {vehicle.accidentFloodHistory.summary}
                  </p>
                </div>
              </div>

              {/* 210-Point / 120-Point Inspection Summary */}
              <div className="border border-[#F3F1EC]/10 bg-[#0E0F12] p-5">
                <div className="flex flex-col justify-between gap-2 border-b border-[#F3F1EC]/10 pb-4 sm:flex-row sm:items-end">
                  <div>
                    <div className="text-xs text-[#9EA3AD]">
                      สรุปรายงานการตรวจสภาพ {vehicle.inspection.totalPoints} จุด
                      • รหัสผู้ตรวจ {vehicle.inspection.inspectorCode}
                    </div>
                    <h4 className="mt-1 text-base font-medium text-[#F3F1EC]">
                      {vehicle.inspection.verdict}
                    </h4>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="tabular-spec text-2xl font-semibold text-[#F3F1EC]">
                      {vehicle.inspection.overallScore}
                    </span>
                    <span className="tabular-spec text-sm text-[#9EA3AD]">
                      /100 คะแนน ({vehicle.inspection.passedPoints}/
                      {vehicle.inspection.totalPoints} จุดผ่านเกณฑ์)
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-4">
                  {vehicle.inspection.subsystems.map((sub) => (
                    <div key={sub.id}>
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-medium text-[#F3F1EC]">
                          {sub.label}
                        </span>
                        <span className="tabular-spec text-[#F3F1EC]">
                          {sub.score}/100{" "}
                          <span className="text-xs text-[#D91E2A]">
                            • {sub.status}
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-[2px] w-full bg-[#F3F1EC]/12">
                        <div
                          style={{ width: `${sub.score}%` }}
                          className="h-full bg-[#D91E2A]"
                        />
                      </div>
                      <p className="mt-1 text-xs text-[#9EA3AD]">{sub.note}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Warranty Terms (Sample) */}
              <div className="border-l-2 border-[#D91E2A] bg-[#0F1013] p-5">
                <div className="text-xs text-[#D91E2A]">
                  เงื่อนไขการรับประกัน ({SAMPLE_DATA_NOTICE.badge})
                </div>
                <div className="mt-1 text-sm font-medium text-[#F3F1EC]">
                  {vehicle.warranty.summary}
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-[#9EA3AD]">
                  {vehicle.warranty.includes.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#D91E2A]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 2: REDUCING-BALANCE FINANCE CALCULATOR */}
          {activeTab === "finance" && (
            <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <div>
                  <h4 className="text-lg font-medium text-[#F3F1EC]">
                    คำนวณค่างวดเบื้องต้น (อัตราดอกเบี้ยลดต้นลดดอกต่อปี)
                  </h4>
                  <p className="mt-1 text-xs text-[#9EA3AD]">
                    ปรับเงินดาวน์ ระยะเวลาผ่อน และอัตราดอกเบี้ยแบบลดต้นลดดอก
                    (Effective Annual Rate) เพื่อดูประมาณการรายเดือน
                  </p>
                </div>

                {/* Down Payment Slider */}
                <div className="border border-[#F3F1EC]/10 bg-[#0E0F12] p-5">
                  <div className="flex items-baseline justify-between">
                    <label
                      htmlFor="down-slider"
                      className="text-sm text-[#9EA3AD]"
                    >
                      เงินดาวน์ ({downPercent}%)
                    </label>
                    <span className="tabular-spec text-lg font-semibold text-[#F3F1EC]">
                      {formatThb(financeEstimate.downPaymentAmount)}
                    </span>
                  </div>
                  <input
                    id="down-slider"
                    type="range"
                    min={10}
                    max={50}
                    step={5}
                    value={downPercent}
                    onChange={(e) => setDownPercent(Number(e.target.value))}
                    className="nm-slider mt-4"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[15, 20, 25, 30, 40].map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setDownPercent(pct)}
                        className={`tabular-spec border px-3 py-1 text-xs transition-colors cursor-pointer ${
                          downPercent === pct
                            ? "border-[#D91E2A] bg-[#D91E2A]/16 text-[#F3F1EC]"
                            : "border-[#F3F1EC]/14 text-[#9EA3AD] hover:text-[#F3F1EC]"
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>

                {/* Term Selector */}
                <div className="border border-[#F3F1EC]/10 bg-[#0E0F12] p-5">
                  <div className="text-sm text-[#9EA3AD]">ระยะเวลาผ่อนชำระ</div>
                  <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
                    {termOptions.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setTermMonths(m)}
                        className={`tabular-spec border py-2.5 text-sm transition-colors cursor-pointer ${
                          termMonths === m
                            ? "border-[#D91E2A] bg-[#D91E2A] font-medium text-[#F3F1EC]"
                            : "border-[#F3F1EC]/14 bg-[#080808] text-[#9EA3AD] hover:border-[#F3F1EC]/40 hover:text-[#F3F1EC]"
                        }`}
                      >
                        {m} งวด
                      </button>
                    ))}
                  </div>
                </div>

                {/* Effective (Reducing-Balance) Annual Interest Rate */}
                <div className="border border-[#F3F1EC]/10 bg-[#0E0F12] p-5">
                  <div className="flex items-baseline justify-between">
                    <label
                      htmlFor="rate-slider"
                      className="text-sm text-[#9EA3AD]"
                    >
                      อัตราดอกเบี้ยลดต้นลดดอกต่อปี (Effective Rate)
                    </label>
                    <span className="tabular-spec text-lg font-semibold text-[#F3F1EC]">
                      {effectiveRate.toFixed(2)}% / ปี
                    </span>
                  </div>
                  <input
                    id="rate-slider"
                    type="range"
                    min={3.5}
                    max={10.5}
                    step={0.25}
                    value={effectiveRate}
                    onChange={(e) => setEffectiveRate(Number(e.target.value))}
                    className="nm-slider mt-4"
                  />
                  <div className="tabular-spec mt-2 flex justify-between text-[11px] text-[#686D77]">
                    <span>3.50%</span>
                    <span>6.50%</span>
                    <span>10.50%</span>
                  </div>
                </div>
              </div>

              {/* Calculation Summary Output */}
              <div className="flex flex-col justify-between border border-[#F3F1EC]/14 bg-[#080808] p-6 lg:col-span-5">
                <div>
                  <div className="text-xs text-[#9EA3AD]">
                    ค่างวดประมาณการต่อเดือน
                  </div>
                  <div className="tabular-spec mt-2 text-3xl font-semibold text-[#F3F1EC] sm:text-4xl">
                    {formatThb(financeEstimate.monthlyPayment)}
                    <span className="ml-1.5 text-sm font-normal text-[#9EA3AD]">
                      / เดือน
                    </span>
                  </div>

                  <dl className="mt-6 space-y-3 border-t border-[#F3F1EC]/10 pt-5 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-[#9EA3AD]">ราคารถ</dt>
                      <dd className="tabular-spec text-[#F3F1EC]">
                        {formatThb(vehicle.priceThb)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#9EA3AD]">
                        เงินดาวน์ ({downPercent}%)
                      </dt>
                      <dd className="tabular-spec text-[#F3F1EC]">
                        {formatThb(financeEstimate.downPaymentAmount)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#9EA3AD]">ยอดจัดไฟแนนซ์</dt>
                      <dd className="tabular-spec font-medium text-[#F3F1EC]">
                        {formatThb(financeEstimate.financedPrincipal)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#9EA3AD]">
                        ดอกเบี้ยรวมโดยประมาณ ({termMonths} งวด)
                      </dt>
                      <dd className="tabular-spec text-[#9EA3AD]">
                        {formatThb(financeEstimate.totalInterest)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex items-start gap-2.5 border-l-2 border-[#D91E2A] bg-[#111216] p-3.5 text-xs leading-relaxed text-[#9EA3AD]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D91E2A]" />
                    <span>
                      ตัวเลขนี้เป็นการคำนวณประมาณการเบื้องต้นด้วยวิธีลดต้นลดดอก
                      (Effective Interest Rate)
                      เงื่อนไขและอัตราดอกเบี้ยจริงขึ้นอยู่กับการพิจารณาสินเชื่อและอนุมัติจากสถาบันการเงิน
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab("book")}
                    className="w-full bg-[#D91E2A] py-3.5 text-sm font-medium text-[#F3F1EC] transition-colors hover:bg-[#E72633] cursor-pointer"
                  >
                    นัดชมรถและปรึกษาไฟแนนซ์
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DEMO RESERVATION & VIEWING / TEST-DRIVE BOOKING */}
          {activeTab === "book" && (
            <div className="mx-auto max-w-2xl">
              {bookingReceipt ? (
                <div className="border border-[#F3F1EC]/14 bg-[#080808] p-6 sm:p-8">
                  <div className="flex items-center gap-3 text-[#F3F1EC]">
                    <CheckCircle2 className="h-6 w-6 text-[#D91E2A]" />
                    <h4 className="text-xl font-semibold">
                      {bookingReceipt.mode === "reserve"
                        ? "บันทึกรายการจองสิทธิ์ (เดโม) เรียบร้อยแล้ว"
                        : "ยืนยันนัดชมรถและทดลองขับเรียบร้อยแล้ว"}
                    </h4>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#9EA3AD]">
                    นี่คือระบบสาธิตของ NEXT MILE — ไม่มีการชำระเงินหรือตัดบัตรจริง
                    ในระบบใช้งานจริง
                    ที่ปรึกษาการขายจะติดต่อยืนยันสิทธิ์และเตรียมรถไว้รอคุณตามเวลานัดหมาย
                  </p>

                  <dl className="mt-6 space-y-2.5 border-y border-[#F3F1EC]/10 py-4 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-[#9EA3AD]">รหัสอ้างอิง (เดโม)</dt>
                      <dd className="tabular-spec font-semibold text-[#D91E2A]">
                        {bookingReceipt.refCode}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#9EA3AD]">รถที่เลือก</dt>
                      <dd className="text-[#F3F1EC]">
                        {vehicle.brand} {vehicle.model} ({vehicle.year})
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#9EA3AD]">ผู้ติดต่อ</dt>
                      <dd className="text-[#F3F1EC]">
                        {bookingReceipt.name} • {bookingReceipt.phone}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#9EA3AD]">วันและเวลาที่เลือก</dt>
                      <dd className="tabular-spec text-[#F3F1EC]">
                        {bookingReceipt.date} ({bookingReceipt.slot})
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className="bg-[#F3F1EC] px-6 py-3 text-sm font-medium text-[#080808] cursor-pointer"
                    >
                      กลับสู่โชว์รูม
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookingReceipt(null)}
                      className="border border-[#F3F1EC]/20 px-5 py-3 text-sm text-[#9EA3AD] hover:text-[#F3F1EC] cursor-pointer"
                    >
                      แก้ไขข้อมูลนัดหมาย
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="space-y-6">
                  <div className="border-l-2 border-[#D91E2A] bg-[#101115] px-4 py-3 text-xs text-[#9EA3AD]">
                    <span className="font-medium text-[#F3F1EC]">
                      ระบบจองและนัดหมายเพื่อการสาธิต
                    </span>{" "}
                    — ไม่มีการตัดบัตรเครดิต โอนเงิน หรือเรียกเก็บค่ามัดจำจริง
                  </div>

                  {/* Mode Switch */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setBookingMode("viewing")}
                      className={`border p-4 text-left transition-colors cursor-pointer ${
                        bookingMode === "viewing"
                          ? "border-[#D91E2A] bg-[#D91E2A]/12 text-[#F3F1EC]"
                          : "border-[#F3F1EC]/14 bg-[#0E0F12] text-[#9EA3AD]"
                      }`}
                    >
                      <div className="text-sm font-medium text-[#F3F1EC]">
                        นัดชมรถและทดลองขับ
                      </div>
                      <div className="mt-1 text-xs text-[#9EA3AD]">
                        นัดดูรถจริงที่โชว์รูมพร้อมดูเล่มรายงานตรวจสภาพ
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBookingMode("reserve")}
                      className={`border p-4 text-left transition-colors cursor-pointer ${
                        bookingMode === "reserve"
                          ? "border-[#D91E2A] bg-[#D91E2A]/12 text-[#F3F1EC]"
                          : "border-[#F3F1EC]/14 bg-[#0E0F12] text-[#9EA3AD]"
                      }`}
                    >
                      <div className="text-sm font-medium text-[#F3F1EC]">
                        จองสิทธิ์ล็อกรถ 48 ชม. (เดโม)
                      </div>
                      <div className="mt-1 text-xs text-[#9EA3AD]">
                        จำลองการล็อกคิวรถคันนี้ไว้ให้คุณ — ไม่มีการชำระเงินจริง
                      </div>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs text-[#9EA3AD]">
                        ชื่อ-นามสกุล *
                      </span>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="เช่น ณัฐพล วรรณพงศ์"
                        className="border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-2.5 text-sm text-[#F3F1EC] placeholder:text-[#686D77] focus:border-[#D91E2A] focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs text-[#9EA3AD]">
                        เบอร์โทรศัพท์ติดต่อ *
                      </span>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="08X-XXX-XXXX"
                        className="tabular-spec border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-2.5 text-sm text-[#F3F1EC] placeholder:text-[#686D77] focus:border-[#D91E2A] focus:outline-none"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs text-[#9EA3AD]">วันที่สะดวก</span>
                      <input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="tabular-spec border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-2.5 text-sm text-[#F3F1EC] focus:border-[#D91E2A] focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs text-[#9EA3AD]">ช่วงเวลา</span>
                      <select
                        value={preferredSlot}
                        onChange={(e) => setPreferredSlot(e.target.value)}
                        className="border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-2.5 text-sm text-[#F3F1EC] focus:border-[#D91E2A] focus:outline-none"
                      >
                        <option value="10:00 – 12:00 น.">10:00 – 12:00 น.</option>
                        <option value="13:00 – 15:00 น.">13:00 – 15:00 น.</option>
                        <option value="15:30 – 18:00 น.">15:30 – 18:00 น.</option>
                        <option value="18:30 – 20:00 น. (รอบค่ำส่วนตัว)">
                          18:30 – 20:00 น. (รอบค่ำส่วนตัว)
                        </option>
                      </select>
                    </label>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs text-[#9EA3AD]">
                      ความต้องการเพิ่มเติม (ไม่บังคับ)
                    </span>
                    <textarea
                      rows={3}
                      value={bookingNote}
                      onChange={(e) => setBookingNote(e.target.value)}
                      placeholder="เช่น ต้องการให้เตรียมรายงานสแกน ECU หรือนำรถคันเดิมมาเทิร์นด้วย"
                      className="border border-[#F3F1EC]/16 bg-[#080808] px-3.5 py-2.5 text-sm text-[#F3F1EC] placeholder:text-[#686D77] focus:border-[#D91E2A] focus:outline-none"
                    />
                  </label>

                  {bookingError && (
                    <p className="text-xs text-[#D91E2A]">{bookingError}</p>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-[#D91E2A] py-3.5 text-sm font-medium text-[#F3F1EC] transition-colors hover:bg-[#E72633] cursor-pointer"
                  >
                    {bookingMode === "reserve"
                      ? "ยืนยันการจองสิทธิ์ (เดโม — ไม่มีชำระเงิน)"
                      : "ยืนยันนัดชมรถและทดลองขับ"}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
