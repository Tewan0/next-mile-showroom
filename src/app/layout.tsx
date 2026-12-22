import type { Metadata, Viewport } from "next";
import "@fontsource/anuphan/300.css";
import "@fontsource/anuphan/400.css";
import "@fontsource/anuphan/500.css";
import "@fontsource/anuphan/600.css";
import "@fontsource/anuphan/700.css";
import "@fontsource/ibm-plex-sans-thai/300.css";
import "@fontsource/ibm-plex-sans-thai/400.css";
import "@fontsource/ibm-plex-sans-thai/500.css";
import "@fontsource/ibm-plex-sans-thai/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXT MILE — โชว์รูมรถยนต์และรถจักรยานยนต์มือสองคัดสภาพระดับพรีเมียม",
  description:
    "สัมผัสประสบการณ์ซื้อ-ขายรถมือสองและบิ๊กไบค์ที่โปร่งใสทุกชิ้นส่วน ตรวจละเอียด 210 จุด พร้อมประวัติแท้และการรับประกันที่คุณมั่นใจได้จริง",
};

export const viewport: Viewport = {
  themeColor: "#080808",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="dark">
      <body className="bg-[#080808] text-[#F3F1EC] antialiased selection:bg-[#D91E2A]/35 selection:text-[#F3F1EC]">
        {children}
      </body>
    </html>
  );
}
