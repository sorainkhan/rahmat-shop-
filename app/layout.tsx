import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "রহমত শপ | RAHMAT SHOP",
  description: "খাঁটি খাবার ও রুচিশীল পোশাক। বিশ্বস্ত কেনাকাটা, সেরা পণ্যের নিশ্চয়তা।",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;700&family=Noto+Serif+Bengali:wght@600;800&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
