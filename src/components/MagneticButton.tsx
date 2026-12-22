"use client";

import React, { useRef, useState } from "react";

interface MagneticButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  href?: string;
}

export function MagneticButton({
  variant = "primary",
  size = "md",
  children,
  className = "",
  href,
  onClick,
  ...rest
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (
      typeof window !== "undefined" &&
      (window.matchMedia("(pointer: coarse)").matches ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setOffset({ x: dx * 7, y: dy * 5 });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const sizeStyles = {
    sm: "px-4 py-2.5 text-sm leading-[1.5]",
    md: "px-6 py-3.5 text-sm md:text-base leading-[1.5]",
    lg: "px-8 py-4 text-base leading-[1.5]",
  }[size];

  const variantStyles = {
    primary:
      "bg-[#D91E2A] text-[#F3F1EC] border border-[#FF4450]/30 hover:bg-[#E72734] shadow-[0_0_28px_rgba(217,30,42,0.22)] hover:shadow-[0_0_38px_rgba(217,30,42,0.38)]",
    secondary:
      "bg-[#080808]/65 text-[#F3F1EC] border border-[#F3F1EC]/24 hover:border-[#F3F1EC]/60 hover:bg-[#141519]",
    ghost:
      "bg-transparent text-[#9EA3AD] hover:text-[#F3F1EC] border border-transparent hover:border-[#F3F1EC]/15",
  }[variant];

  const sharedClasses = `relative inline-flex items-center justify-center gap-2.5 font-medium transition-[background-color,border-color,color,box-shadow] duration-300 cursor-pointer select-none whitespace-nowrap ${sizeStyles} ${variantStyles} ${className}`;

  const transformStyle: React.CSSProperties = {
    transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
    transition:
      offset.x === 0 && offset.y === 0
        ? "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)"
        : "transform 0.12s ease-out",
  };

  if (href) {
    return (
      <a
        ref={ref as React.RefObject<HTMLAnchorElement>}
        href={href}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={transformStyle}
        className={sharedClasses}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement>}
      type={rest.type ?? "button"}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={transformStyle}
      className={sharedClasses}
      {...rest}
    >
      {children}
    </button>
  );
}
