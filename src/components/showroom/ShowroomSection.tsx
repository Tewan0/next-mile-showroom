"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  ArrowUpRight,
  RotateCcw,
} from "lucide-react";
import {
  SAMPLE_DATA_NOTICE,
  VEHICLES_SAMPLE,
  VehicleCategory,
  VehicleRecord,
} from "@/data/sampleData";
import { formatKm, formatThb } from "@/lib/finance";

interface ShowroomSectionProps {
  compareIds: string[];
  onToggleCompare: (vehicleId: string) => void;
  onSelectVehicle: (vehicle: VehicleRecord, initialTab?: "overview" | "finance" | "book") => void;
  compareLimitNotice: string | null;
}

type CategoryFilter = "all" | VehicleCategory;

export function ShowroomSection({
  compareIds,
  onToggleCompare,
  onSelectVehicle,
  compareLimitNotice,
}: ShowroomSectionProps) {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [brand, setBrand] = useState<string>("all");
  const [maxPrice, setMaxPrice] = useState<string>("all");
  const [minYear, setMinYear] = useState<string>("all");
  const [maxMileage, setMaxMileage] = useState<string>("all");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const availableBrands = useMemo(() => {
    const set = new Set<string>();
    for (const v of VEHICLES_SAMPLE) {
      if (category === "all" || v.category === category) {
        set.add(v.brand);
      }
    }
    return Array.from(set);
  }, [category]);

  const filteredVehicles = useMemo(() => {
    return VEHICLES_SAMPLE.filter((v) => {
      if (category !== "all" && v.category !== category) return false;
      if (brand !== "all" && v.brand !== brand) return false;
      if (maxPrice !== "all" && v.priceThb > Number(maxPrice)) return false;
      if (minYear !== "all" && v.year < Number(minYear)) return false;
      if (maxMileage !== "all" && v.mileageKm > Number(maxMileage)) return false;
      return true;
    });
  }, [category, brand, maxPrice, minYear, maxMileage]);

  const hasActiveFilters =
    brand !== "all" ||
    maxPrice !== "all" ||
    minYear !== "all" ||
    maxMileage !== "all";

  const resetFilters = () => {
    setBrand("all");
    setMaxPrice("all");
    setMinYear("all");
    setMaxMileage("all");
  };

  const handleCategoryChange = (next: CategoryFilter) => {
    setCategory(next);
    setBrand("all");
  };

  return (
    <section
      id="showroom"
      className="relative z-10 w-full border-t border-[#F3F1EC]/10 bg-[#080808] pt-20 pb-24 md:pt-28 md:pb-32"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Editorial Showroom Header */}
        <div className="flex flex-col justify-between gap-6 pb-10 md:flex-row md:items-end md:pb-14">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#9EA3AD]">
              <span className="h-[1px] w-7 bg-[#D91E2A]" />
              <span>โชว์รูมรถคัดพิเศษ</span>
              <span className="border border-[#D91E2A]/45 bg-[#D91E2A]/10 px-2 py-0.5 text-[11px] text-[#F3F1EC]">
                {SAMPLE_DATA_NOTICE.badge}
              </span>
            </div>
            <h2 className="thai-display mt-3 text-3xl font-semibold text-[#F3F1EC] sm:text-4xl md:text-5xl">
              รถทุกคันผ่านการพิสูจน์แล้ว
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#9EA3AD] md:text-base">
              {SAMPLE_DATA_NOTICE.short} — เลือกชมประวัติการครอบครอง
              รายงานการตรวจ 210 จุด คำนวณค่างวดลดต้นลดดอก
              และเปรียบเทียบได้สูงสุด 3 คัน
            </p>
          </div>

          {/* Primary Category Switch (Cars / Motorcycles) */}
          <div
            role="tablist"
            aria-label="เลือกประเภทรถ"
            className="inline-flex self-start border border-[#F3F1EC]/14 bg-[#0D0E10] p-1 md:self-auto"
          >
            {(
              [
                { id: "all", label: "ทั้งหมด", count: VEHICLES_SAMPLE.length },
                {
                  id: "car",
                  label: "รถยนต์",
                  count: VEHICLES_SAMPLE.filter((v) => v.category === "car")
                    .length,
                },
                {
                  id: "motorcycle",
                  label: "รถจักรยานยนต์",
                  count: VEHICLES_SAMPLE.filter(
                    (v) => v.category === "motorcycle"
                  ).length,
                },
              ] as const
            ).map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => handleCategoryChange(tab.id)}
                  className={`px-4 py-2 text-sm transition-colors cursor-pointer ${
                    active
                      ? "bg-[#F3F1EC] font-medium text-[#080808]"
                      : "text-[#9EA3AD] hover:text-[#F3F1EC]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-spec ml-1.5 text-xs ${
                      active ? "text-[#080808]/70" : "text-[#686D77]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Thin Architectural Filter Rail */}
        <div className="border-y border-[#F3F1EC]/12 py-4">
          <div className="flex items-center justify-between md:hidden">
            <button
              type="button"
              onClick={() => setShowMobileFilters((v) => !v)}
              className="inline-flex items-center gap-2 text-sm text-[#F3F1EC] cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#D91E2A]" />
              <span>ตัวกรองรถ ({filteredVehicles.length} คัน)</span>
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs text-[#9EA3AD] hover:text-[#F3F1EC] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                <span>ล้างตัวกรอง</span>
              </button>
            )}
          </div>

          <div
            className={`${
              showMobileFilters ? "mt-4 grid" : "hidden"
            } grid-cols-1 gap-3 sm:grid-cols-2 md:mt-0 md:grid md:grid-cols-5 md:items-end md:gap-6`}
          >
            {/* Brand */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-[#9EA3AD]">ยี่ห้อ</span>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="border border-[#F3F1EC]/14 bg-[#0D0E10] px-3 py-2.5 text-sm text-[#F3F1EC] focus:border-[#D91E2A] focus:outline-none"
              >
                <option value="all">ทุกยี่ห้อ</option>
                {availableBrands.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </label>

            {/* Price */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-[#9EA3AD]">งบประมาณสูงสุด</span>
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="tabular-spec border border-[#F3F1EC]/14 bg-[#0D0E10] px-3 py-2.5 text-sm text-[#F3F1EC] focus:border-[#D91E2A] focus:outline-none"
              >
                <option value="all">ไม่จำกัดราคา</option>
                <option value="1000000">ไม่เกิน ฿1,000,000</option>
                <option value="1500000">ไม่เกิน ฿1,500,000</option>
                <option value="2500000">ไม่เกิน ฿2,500,000</option>
                <option value="3000000">ไม่เกิน ฿3,000,000</option>
                <option value="5000000">ไม่เกิน ฿5,000,000</option>
              </select>
            </label>

            {/* Year */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-[#9EA3AD]">ปีรถตั้งแต่</span>
              <select
                value={minYear}
                onChange={(e) => setMinYear(e.target.value)}
                className="tabular-spec border border-[#F3F1EC]/14 bg-[#0D0E10] px-3 py-2.5 text-sm text-[#F3F1EC] focus:border-[#D91E2A] focus:outline-none"
              >
                <option value="all">ทุกปี</option>
                <option value="2023">ปี 2023 ขึ้นไป</option>
                <option value="2022">ปี 2022 ขึ้นไป</option>
              </select>
            </label>

            {/* Mileage */}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs text-[#9EA3AD]">เลขไมล์ไม่เกิน</span>
              <select
                value={maxMileage}
                onChange={(e) => setMaxMileage(e.target.value)}
                className="tabular-spec border border-[#F3F1EC]/14 bg-[#0D0E10] px-3 py-2.5 text-sm text-[#F3F1EC] focus:border-[#D91E2A] focus:outline-none"
              >
                <option value="all">ไม่จำกัดเลขไมล์</option>
                <option value="10000">ไม่เกิน 10,000 กม.</option>
                <option value="20000">ไม่เกิน 20,000 กม.</option>
                <option value="30000">ไม่เกิน 30,000 กม.</option>
              </select>
            </label>

            {/* Result Counter & Reset */}
            <div className="flex items-center justify-between py-2 md:flex-col md:items-end md:justify-end">
              <span className="tabular-spec text-xs text-[#9EA3AD]">
                แสดง {filteredVehicles.length} จาก {VEHICLES_SAMPLE.length} คัน
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#D91E2A] hover:text-[#F3F1EC] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>รีเซ็ตตัวกรอง</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Compare limit feedback toast inline */}
        {compareLimitNotice && (
          <div
            role="status"
            className="mt-4 border-l-2 border-[#D91E2A] bg-[#121317] px-4 py-3 text-sm text-[#F3F1EC]"
          >
            {compareLimitNotice}
          </div>
        )}

        {/* Full-Width Editorial Gallery Plates (NOT generic SaaS cards!) */}
        {filteredVehicles.length === 0 ? (
          <div className="my-16 border border-[#F3F1EC]/10 bg-[#0C0D0F] px-6 py-16 text-center">
            <p className="text-lg font-medium text-[#F3F1EC]">
              ไม่พบรถที่ตรงกับเงื่อนไขที่คุณเลือกในชุดข้อมูลตัวอย่าง
            </p>
            <p className="mt-2 text-sm text-[#9EA3AD]">
              ลองขยายช่วงราคา เลขไมล์ หรือรีเซ็ตตัวกรองเพื่อดูรถทุกคันในโชว์รูม
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 border border-[#F3F1EC]/25 px-5 py-2.5 text-sm text-[#F3F1EC] hover:border-[#D91E2A] cursor-pointer"
            >
              แสดงรถทั้งหมด
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#F3F1EC]/10">
            {filteredVehicles.map((vehicle, index) => {
              const isCompared = compareIds.includes(vehicle.id);
              const isEven = index % 2 === 0;

              return (
                <article
                  key={vehicle.id}
                  id={`vehicle-${vehicle.slug}`}
                  className="group scroll-mt-24 py-10 md:py-14"
                >
                  <div className="grid grid-cols-1 gap-7 lg:grid-cols-12 lg:items-center lg:gap-10">
                    {/* Large Editorial Studio Photograph */}
                    <div
                      className={`relative overflow-hidden border border-[#F3F1EC]/10 bg-[#0C0D10] lg:col-span-7 ${
                        isEven ? "lg:order-1" : "lg:order-2"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectVehicle(vehicle, "overview")}
                        className="block w-full overflow-hidden text-left cursor-pointer focus-visible:outline-none"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden">
                          <img
                            src={vehicle.gallery[0].src}
                            alt={vehicle.gallery[0].alt}
                            loading={index < 2 ? "eager" : "lazy"}
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/75 via-transparent to-transparent" />

                          {/* Subtle Editorial Tag & Gallery Count */}
                          <div className="absolute top-4 left-4 flex items-center gap-2">
                            <span className="border border-[#F3F1EC]/18 bg-[#080808]/80 px-2.5 py-1 text-xs text-[#F3F1EC]">
                              {vehicle.category === "car"
                                ? "รถยนต์"
                                : "รถจักรยานยนต์"}
                            </span>
                            <span className="border border-[#D91E2A]/45 bg-[#080808]/85 px-2.5 py-1 text-xs text-[#F3F1EC]">
                              {vehicle.highlightTag}
                            </span>
                          </div>

                          <div className="tabular-spec absolute right-4 bottom-4 border border-[#F3F1EC]/16 bg-[#080808]/82 px-2.5 py-1 text-xs text-[#9EA3AD]">
                            {vehicle.gallery.length} ภาพสตูดิโอ • ดูรายงานตรวจ
                          </div>
                        </div>
                      </button>
                    </div>

                    {/* Architectural Specification & Trust Column */}
                    <div
                      className={`flex flex-col justify-between lg:col-span-5 ${
                        isEven ? "lg:order-2" : "lg:order-1"
                      }`}
                    >
                      <div>
                        {vehicle.featuredInStory && (
                          <div className="mb-3 inline-flex items-center border-l-2 border-[#D91E2A] pl-2.5 text-xs leading-relaxed text-[#F3F1EC]/90">
                            <span>คันเดียวกับในเรื่องราวการตรวจด้านบน</span>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-4 text-xs text-[#9EA3AD]">
                          <span>{vehicle.brand}</span>
                          <span className="tabular-spec text-[#F3F1EC]">
                            คะแนนตรวจ {vehicle.inspection.overallScore}/100
                          </span>
                        </div>

                        <h3 className="thai-display mt-1.5 text-2xl font-semibold text-[#F3F1EC] sm:text-3xl">
                          {vehicle.brand} {vehicle.model}
                        </h3>
                        <p className="text-sm text-[#9EA3AD]">{vehicle.trim}</p>

                        {/* Price in Thai Baht */}
                        <div className="mt-5 flex items-baseline justify-between border-y border-[#F3F1EC]/10 py-4">
                          <div>
                            <div className="text-xs text-[#9EA3AD]">
                              ราคาเสนอขาย (ตัวอย่าง)
                            </div>
                            <div className="tabular-spec mt-0.5 text-2xl font-semibold text-[#F3F1EC] sm:text-3xl">
                              {formatThb(vehicle.priceThb)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectVehicle(vehicle, "finance")}
                            className="text-xs text-[#9EA3AD] underline decoration-[#F3F1EC]/25 underline-offset-4 transition-colors hover:text-[#F3F1EC] cursor-pointer"
                          >
                            คำนวณค่างวด
                          </button>
                        </div>

                        {/* Core Transparency Metrics */}
                        <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3.5 text-sm">
                          <div>
                            <dt className="text-xs text-[#9EA3AD]">ปีรถ</dt>
                            <dd className="tabular-spec mt-0.5 font-medium text-[#F3F1EC]">
                              {vehicle.year}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-[#9EA3AD]">เลขไมล์แท้</dt>
                            <dd className="tabular-spec mt-0.5 font-medium text-[#F3F1EC]">
                              {formatKm(vehicle.mileageKm)}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-[#9EA3AD]">
                              ประวัติการครอบครอง
                            </dt>
                            <dd className="mt-0.5 text-[#F3F1EC]">
                              {vehicle.ownershipHistory.ownerType}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-xs text-[#9EA3AD]">
                              ประวัติชนหนักและน้ำท่วม
                            </dt>
                            <dd className="mt-0.5 inline-flex items-center gap-1.5 text-[#F3F1EC]">
                              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#D91E2A]" />
                              <span>ปลอดชนหนัก • ปลอดน้ำท่วม</span>
                            </dd>
                          </div>
                        </dl>

                        <p className="mt-5 text-sm leading-relaxed text-[#9EA3AD]">
                          {vehicle.summary}
                        </p>
                      </div>

                      {/* Editorial Action Row */}
                      <div className="mt-7 flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectVehicle(vehicle, "overview")}
                          className="inline-flex flex-1 items-center justify-center gap-2 bg-[#F3F1EC] px-5 py-3 text-sm font-medium text-[#080808] transition-colors hover:bg-white sm:flex-none cursor-pointer"
                        >
                          <span>ดูรายละเอียดและผลตรวจ</span>
                          <ArrowUpRight className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectVehicle(vehicle, "book")}
                          className="inline-flex flex-1 items-center justify-center gap-2 bg-[#D91E2A] px-5 py-3 text-sm font-medium text-[#F3F1EC] transition-colors hover:bg-[#E72633] sm:flex-none cursor-pointer"
                        >
                          <span>จองรถ / นัดชม</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleCompare(vehicle.id)}
                          aria-pressed={isCompared}
                          className={`inline-flex items-center gap-2 border px-4 py-3 text-sm transition-colors cursor-pointer ${
                            isCompared
                              ? "border-[#D91E2A] bg-[#D91E2A]/14 text-[#F3F1EC]"
                              : "border-[#F3F1EC]/18 text-[#9EA3AD] hover:border-[#F3F1EC]/45 hover:text-[#F3F1EC]"
                          }`}
                        >
                          {isCompared ? (
                            <>
                              <Check className="h-4 w-4 text-[#D91E2A]" />
                              <span>เลือกเปรียบเทียบแล้ว</span>
                            </>
                          ) : (
                            <>
                              <Scale className="h-4 w-4" />
                              <span>เปรียบเทียบ</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
