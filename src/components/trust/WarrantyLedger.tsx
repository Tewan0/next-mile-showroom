import React from "react";
import { SAMPLE_DATA_NOTICE, WARRANTY_TERMS_SAMPLE } from "@/data/sampleData";

export function WarrantyLedger() {
  return (
    <section
      id="warranty"
      className="relative z-10 w-full border-t border-[#F3F1EC]/10 bg-[#080808] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3 text-xs text-[#9EA3AD]">
              <span className="h-[1px] w-7 bg-[#D91E2A]" />
              <span>มาตรฐานความเชื่อมั่น</span>
            </div>
            <h2 className="thai-display mt-3 text-3xl font-semibold text-[#F3F1EC] md:text-4xl">
              ความโปร่งใสที่ระบุเป็นลายลักษณ์อักษร
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#9EA3AD]">
              เพราะรถมือสองระดับพรีเมียมไม่ได้วัดกันแค่ความเงางามภายนอก
              แต่วัดกันที่หลักฐานการตรวจวัดจริงและความรับผิดชอบหลังส่งมอบ
            </p>
            <p className="mt-4 inline-block border border-[#F3F1EC]/12 bg-[#0D0E10] px-3 py-1.5 text-xs text-[#9EA3AD]">
              {SAMPLE_DATA_NOTICE.badge} • {SAMPLE_DATA_NOTICE.updatedLabel}
            </p>
          </div>

          <div className="divide-y divide-[#F3F1EC]/12 border-t border-[#F3F1EC]/12 lg:col-span-8 lg:border-t-0">
            {WARRANTY_TERMS_SAMPLE.map((term) => (
              <div
                key={term.code}
                className="grid grid-cols-1 gap-4 py-7 sm:grid-cols-12 sm:items-start md:py-8"
              >
                <div className="tabular-spec text-xs text-[#D91E2A] sm:col-span-2">
                  มาตรฐาน {term.code}
                </div>
                <div className="sm:col-span-10">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                    <h3 className="text-lg font-medium text-[#F3F1EC] md:text-xl">
                      {term.title}
                    </h3>
                    <span className="tabular-spec shrink-0 text-xs text-[#F3F1EC]/80">
                      {term.duration}
                    </span>
                  </div>
                  <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#9EA3AD]">
                    {term.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
