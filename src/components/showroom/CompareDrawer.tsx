"use client";

import React, { useEffect } from "react";
import { X, Trash2, Scale, ShieldCheck } from "lucide-react";
import { VehicleRecord } from "@/data/sampleData";
import { formatKm, formatThb } from "@/lib/finance";

interface CompareDrawerProps {
  vehicles: VehicleRecord[];
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
  onInspect: (v: VehicleRecord) => void;
}

export function CompareDrawer({
  vehicles,
  isOpen,
  onOpen,
  onClose,
  onRemove,
  onClearAll,
  onInspect,
}: CompareDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (vehicles.length === 0) return null;

  return (
    <>
      {/* Minimal Floating Comparison Tray */}
      {!isOpen && (
        <div className="fixed right-4 bottom-20 z-30 border border-[#F3F1EC]/18 bg-[#0B0C0F]/95 px-4 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.75)] backdrop-blur-md md:right-8 md:bottom-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <Scale className="h-4 w-4 text-[#D91E2A]" />
              <div className="text-xs">
                <div className="font-medium text-[#F3F1EC]">
                  เปรียบเทียบรถ ({vehicles.length}/3 คัน)
                </div>
                <div className="text-[#9EA3AD]">
                  {vehicles.map((v) => v.model).join(" • ")}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpen}
              className="bg-[#D91E2A] px-3.5 py-2 text-xs font-medium text-[#F3F1EC] hover:bg-[#E72633] cursor-pointer"
            >
              เปิดตารางเทียบ
            </button>
          </div>
        </div>
      )}

      {/* Full Side-by-Side Comparison Sheet (Up to 3 Vehicles) */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="เปรียบเทียบรถสูงสุด 3 คัน"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040405]/88 p-0 sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div className="flex h-[100dvh] w-full max-w-6xl flex-col overflow-hidden bg-[#0B0C0E] sm:h-auto sm:max-h-[90dvh] sm:border sm:border-[#F3F1EC]/14">
            <div className="flex items-center justify-between border-b border-[#F3F1EC]/10 bg-[#080808] px-5 py-4 md:px-7">
              <div>
                <h3 className="text-lg font-semibold text-[#F3F1EC]">
                  เปรียบเทียบสเปกและผลตรวจ ({vehicles.length}/3 คัน)
                </h3>
                <p className="text-xs text-[#9EA3AD]">
                  เทียบราคา ประวัติรถ ผลตรวจสภาพ และเงื่อนไขการรับประกันเคียงข้างกัน
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClearAll}
                  className="text-xs text-[#9EA3AD] hover:text-[#D91E2A] cursor-pointer"
                >
                  ล้างทั้งหมด
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="ปิดหน้าต่างเปรียบเทียบ"
                  className="flex h-9 w-9 items-center justify-center border border-[#F3F1EC]/16 text-[#9EA3AD] hover:text-[#F3F1EC] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-5 md:p-7">
              <div className="min-w-[640px]">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#F3F1EC]/12 align-top">
                      <th className="w-44 pb-5 pr-4 text-xs font-normal text-[#9EA3AD]">
                        หัวข้อเปรียบเทียบ
                      </th>
                      {vehicles.map((v) => (
                        <th key={v.id} className="w-1/3 pb-5 px-3 font-normal">
                          <div className="relative aspect-[16/10] w-full overflow-hidden border border-[#F3F1EC]/12">
                            <img
                              src={v.gallery[0].src}
                              alt={v.gallery[0].alt}
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => onRemove(v.id)}
                              aria-label={`นำ ${v.model} ออกจากการเปรียบเทียบ`}
                              className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center bg-[#080808]/85 text-[#9EA3AD] hover:text-[#D91E2A] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mt-3 text-base font-semibold text-[#F3F1EC]">
                            {v.brand} {v.model}
                          </div>
                          <div className="text-xs text-[#9EA3AD]">{v.trim}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3F1EC]/[0.08]">
                    {[
                      {
                        label: "ราคาเสนอขาย",
                        render: (v: VehicleRecord) => (
                          <span className="tabular-spec text-base font-semibold text-[#F3F1EC]">
                            {formatThb(v.priceThb)}
                          </span>
                        ),
                      },
                      {
                        label: "ประเภท",
                        render: (v: VehicleRecord) =>
                          v.category === "car" ? "รถยนต์" : "รถจักรยานยนต์",
                      },
                      {
                        label: "ปีรถ / เลขไมล์",
                        render: (v: VehicleRecord) => (
                          <span className="tabular-spec">
                            ปี {v.year} • {formatKm(v.mileageKm)}
                          </span>
                        ),
                      },
                      {
                        label: "ขุมพลังและแรงม้า",
                        render: (v: VehicleRecord) =>
                          `${v.engineSpec} (${v.powerHp})`,
                      },
                      {
                        label: "ประวัติการครอบครอง",
                        render: (v: VehicleRecord) =>
                          v.ownershipHistory.ownerType,
                      },
                      {
                        label: "ชนหนักและน้ำท่วม",
                        render: () => (
                          <span className="inline-flex items-center gap-1.5 text-[#F3F1EC]">
                            <ShieldCheck className="h-3.5 w-3.5 text-[#D91E2A]" />
                            ปลอดชนหนัก • ปลอดน้ำท่วม
                          </span>
                        ),
                      },
                      {
                        label: "คะแนนตรวจสภาพ",
                        render: (v: VehicleRecord) => (
                          <span className="tabular-spec font-medium text-[#F3F1EC]">
                            {v.inspection.overallScore}/100 (
                            {v.inspection.passedPoints}/
                            {v.inspection.totalPoints} จุด)
                          </span>
                        ),
                      },
                      {
                        label: "การรับประกัน (ตัวอย่าง)",
                        render: (v: VehicleRecord) => (
                          <span className="tabular-spec text-xs text-[#9EA3AD]">
                            {v.warranty.coverageMonths} เดือน หรือ{" "}
                            {v.warranty.coverageKm.toLocaleString("th-TH")} กม.
                          </span>
                        ),
                      },
                    ].map((row) => (
                      <tr key={row.label}>
                        <td className="py-3.5 pr-4 text-xs text-[#9EA3AD]">
                          {row.label}
                        </td>
                        {vehicles.map((v) => (
                          <td
                            key={v.id}
                            className="py-3.5 px-3 text-sm text-[#F3F1EC]/90"
                          >
                            {row.render(v)}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <td className="pt-5 pr-4 text-xs text-[#9EA3AD]">
                        ดำเนินการต่อ
                      </td>
                      {vehicles.map((v) => (
                        <td key={v.id} className="pt-5 px-3">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onInspect(v);
                            }}
                            className="w-full bg-[#D91E2A] py-2.5 text-xs font-medium text-[#F3F1EC] hover:bg-[#E72633] cursor-pointer"
                          >
                            ดูรายงานและนัดชมคันนี้
                          </button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
