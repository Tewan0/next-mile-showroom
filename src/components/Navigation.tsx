"use client";

import React, { useEffect, useState } from "react";

interface NavigationProps {
  compareCount: number;
  onOpenCompare: () => void;
}

export function Navigation({ compareCount, onOpenCompare }: NavigationProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Almost-invisible top navigation bar */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
          scrolled
            ? "bg-[#080808]/82 backdrop-blur-md border-b border-[#F3F1EC]/[0.07]"
            : "bg-gradient-to-b from-[#080808]/75 via-[#080808]/25 to-transparent border-b border-transparent"
        }`}
      >
        <nav
          aria-label="เมนูหลัก"
          className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-10"
        >
          {/* Brand Wordmark */}
          <a
            href="#hero"
            className="group flex items-center gap-3 focus-visible:outline-none"
          >
            <span
              aria-hidden="true"
              className="h-4 w-[2px] bg-[#D91E2A] transition-all duration-300 group-hover:h-5"
            />
            <span className="flex flex-col leading-none">
              <span className="text-sm font-semibold tracking-[0.22em] text-[#F3F1EC]">
                NEXT MILE
              </span>
              <span className="mt-1 text-[11px] font-normal text-[#9EA3AD] leading-[1.3]">
                โชว์รูมรถคัดสภาพ
              </span>
            </span>
          </a>

          {/* Quiet Editorial Links (Desktop) */}
          <div className="hidden items-center gap-8 text-sm text-[#9EA3AD] lg:flex">
            <a
              href="#story"
              className="py-1 transition-colors hover:text-[#F3F1EC]"
            >
              มาตรฐานการตรวจ
            </a>
            <a
              href="#showroom"
              className="py-1 transition-colors hover:text-[#F3F1EC]"
            >
              โชว์รูมรถคัดพิเศษ
            </a>
            <a
              href="#warranty"
              className="py-1 transition-colors hover:text-[#F3F1EC]"
            >
              การรับประกัน
            </a>
            <a
              href="#sell"
              className="py-1 transition-colors hover:text-[#F3F1EC]"
            >
              ประเมินราคารถคุณ
            </a>
          </div>

          {/* Persistent Dual Goal Actions (Always Reachable) */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {compareCount > 0 && (
              <button
                type="button"
                onClick={onOpenCompare}
                className="hidden items-center gap-2 border border-[#F3F1EC]/20 bg-[#101013] px-3 py-1.5 text-xs text-[#F3F1EC] transition-colors hover:border-[#D91E2A] sm:inline-flex cursor-pointer"
              >
                <span className="h-1.5 w-1.5 bg-[#D91E2A]" />
                <span>เปรียบเทียบ ({compareCount}/3)</span>
              </button>
            )}

            <a
              href="#sell"
              className="hidden border border-[#F3F1EC]/18 px-4 py-2 text-xs font-medium text-[#F3F1EC]/90 transition-colors hover:border-[#F3F1EC]/50 hover:text-[#F3F1EC] md:inline-flex"
            >
              ขายรถให้เรา
            </a>
            <a
              href="#showroom"
              className="hidden items-center gap-2 bg-[#D91E2A] px-4 py-2 text-xs font-medium text-[#F3F1EC] transition-colors hover:bg-[#EA2734] md:inline-flex"
            >
              <span>ซื้อรถ</span>
            </a>

            {/* Compact status jump on mobile top right */}
            {compareCount > 0 ? (
              <button
                type="button"
                onClick={onOpenCompare}
                className="inline-flex items-center gap-1.5 border border-[#F3F1EC]/20 bg-[#101013] px-2.5 py-1.5 text-xs text-[#F3F1EC] md:hidden cursor-pointer"
              >
                <span className="h-1.5 w-1.5 bg-[#D91E2A]" />
                <span>เทียบ ({compareCount})</span>
              </button>
            ) : (
              <a
                href="#showroom"
                className="text-xs text-[#9EA3AD] transition-colors hover:text-[#F3F1EC] md:hidden"
              >
                ข้ามไปยังโชว์รูม
              </a>
            )}
          </div>
        </nav>
      </header>

      {/* Mobile Persistent Thumb-Zone Dual Action Bar — keeps "ซื้อรถ" & "ขายรถให้เรา" always reachable */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#F3F1EC]/12 bg-[#080808]/94 px-4 py-2.5 backdrop-blur-md md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
          <a
            href="#showroom"
            className="flex items-center justify-center bg-[#D91E2A] py-3 text-sm font-medium text-[#F3F1EC] active:bg-[#B81621]"
          >
            ซื้อรถ
          </a>
          <a
            href="#sell"
            className="flex items-center justify-center border border-[#F3F1EC]/24 bg-[#101013] py-3 text-sm font-medium text-[#F3F1EC] active:bg-[#191B20]"
          >
            ขายรถให้เรา
          </a>
        </div>
      </div>
    </>
  );
}
