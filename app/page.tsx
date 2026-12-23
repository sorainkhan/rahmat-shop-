"use client";
import { HomeExtras } from "@/components/Extras";
import { t, title, setLang } from "@/lib/i18n";
import Link from "next/link";
import Frame, { Grid, off, type Product } from "@/components/Shop";

export default function Home() {
  return (
    <Frame>{({ products, q, add }) => {
      if (q) return <Grid list={products.filter(p => (p.name_bn + (p.name_en ?? "")).toLowerCase().includes(q.toLowerCase()))} add={add} />;
      const sections: [string, Product[]][] = [
        [t("বেশি বিক্রি হওয়া পণ্য"), products.filter(p => p.sold).sort((a, b) => b.sold - a.sold)],
        [t("নতুন পণ্য"), [...products].sort((a, b) => b.created_at.localeCompare(a.created_at))],
        [t("বিশেষ ছাড়"), products.filter(p => p.variants.some(off))],
        [t("খাদ্য ও মুদি"), products.filter(p => p.category_id === "food")],
        [t("পোশাক ও লাইফস্টাইল"), products.filter(p => p.category_id === "clothing")],
      ];
      return (
        <>
          <div className="arch bg-forest text-white text-center border-2 border-gold max-w-xl mx-auto px-6 pt-20 pb-10">
            <p className="text-gold text-4xl" lang="ar">رحمت</p>
            <h1 className="text-3xl font-extrabold leading-snug my-4">{t("বিশ্বস্ত কেনাকাটা, সেরা পণ্যের নিশ্চয়তা।")}</h1>
            <Link href="/category/food" className="inline-block bg-gold text-forest font-bold rounded-lg px-6 py-3">{t("কেনাকাটা শুরু করুন")}</Link>
          </div>
          <HomeExtras />
          {sections.map(([title, list]) => list.length > 0 && (
            <section key={title} className="py-6"><h2 className="text-2xl font-extrabold text-forest mb-4">{title}</h2><Grid list={list.slice(0, 4)} add={add} /></section>
          ))}
        </>
      );
    }}</Frame>
  );
}
