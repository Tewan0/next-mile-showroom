import React from "react";
import { SAMPLE_DATA_NOTICE } from "@/data/sampleData";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[#F3F1EC]/10 bg-[#050506] pb-24 pt-14 md:pb-14">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-10 pb-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="h-4 w-[2px] bg-[#D91E2A]" />
              <span className="text-sm font-semibold tracking-[0.22em] text-[#F3F1EC]">
                NEXT MILE
              </span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#9EA3AD]">
              โชว์รูมรถยนต์และรถจักรยานยนต์มือสองคัดสภาพระดับพรีเมียมในประเทศไทย
              ที่ยึดมั่นความโปร่งใสทุกชิ้นส่วนก่อนส่งมอบไมล์ต่อไปให้คุณ
            </p>
          </div>

          <div className="md:col-span-3">
            <div className="text-xs text-[#9EA3AD]">ทางลัด</div>
            <ul className="mt-3 space-y-2 text-sm text-[#F3F1EC]/85">
              <li>
                <a href="#story" className="hover:text-[#F3F1EC]">
                  ขั้นตอนตรวจสภาพ 210 จุด
                </a>
              </li>
              <li>
                <a href="#showroom" className="hover:text-[#F3F1EC]">
                  ซื้อรถในโชว์รูม
                </a>
              </li>
              <li>
                <a href="#sell" className="hover:text-[#F3F1EC]">
                  ขายรถให้เรา / ประเมินราคา
                </a>
              </li>
              <li>
                <a href="#warranty" className="hover:text-[#F3F1EC]">
                  เงื่อนไขการรับประกัน
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="text-xs text-[#9EA3AD]">โชว์รูมสมมติเพื่อการสาธิต</div>
            <p className="mt-3 text-sm leading-relaxed text-[#9EA3AD]">
              สาขารามอินทรา-เอกมัย และสาขาสาทร-พระราม 3 กรุงเทพมหานคร
              เปิดบริการทุกวัน 10:00 – 20:00 น. (นัดหมายรอบค่ำส่วนตัวได้)
            </p>
          </div>
        </div>

        <div className="border-t border-[#F3F1EC]/10 pt-6">
          <p className="text-xs leading-relaxed text-[#686D77]">
            <span className="text-[#9EA3AD]">
              [{SAMPLE_DATA_NOTICE.badge}]
            </span>{" "}
            {SAMPLE_DATA_NOTICE.detailed}
          </p>
          <p className="mt-2 text-xs text-[#686D77]">
            © 2026 NEXT MILE Showroom (Fictional Demo Project)
          </p>
        </div>
      </div>
    </footer>
  );
}
