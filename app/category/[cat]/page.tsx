"use client";
import { useLoad } from "@/lib/useLoad";
import { t, title, setLang } from "@/lib/i18n";
import { useState } from "react";
import { useParams } from "next/navigation";
import Frame, { Grid, off, type Product } from "@/components/Shop";

export default function Category() {
  const { cat } = useParams<{ cat: string }>();
  const [sort, setSort] = useState("new");
  const [max, setMax] = useState("");
  const [sale, setSale] = useState(false);
  const { data: info } = useLoad(async db => (await db.from("categories").select("*")).data ?? []);
  const low = (p: Product) => Math.min(...p.variants.map(v => v.price));
  return (
    <Frame>{({ products, q, add }) => {
      const list = products
        .filter(p => p.category_id === cat && (p.name_bn + (p.name_en ?? "")).toLowerCase().includes(q.toLowerCase()) && (!max || low(p) <= Number(max)) && (!sale || p.variants.some(off)))
        .sort((a, b) => sort === "cheap" ? low(a) - low(b) : sort === "costly" ? low(b) - low(a) : sort === "popular" ? b.sold - a.sold : b.created_at.localeCompare(a.created_at));
      return (
        <>
          <h1 className="text-2xl font-extrabold text-forest mb-3">{info?.find(c => c.id === cat)?.name_bn}</h1>
          <div className="flex flex-wrap gap-3 mb-4">
            <select value={sort} onChange={e => setSort(e.target.value)} aria-label="সাজান" className="border rounded-lg p-2 bg-white">
              <option value="new">{t("নতুন আগে")}</option><option value="popular">{t("জনপ্রিয়")}</option><option value="cheap">{t("কম দাম আগে")}</option><option value="costly">{t("বেশি দাম আগে")}</option>
            </select>
            <input type="number" min="0" value={max} onChange={e => setMax(e.target.value)} placeholder={t("সর্বোচ্চ দাম ৳")} aria-label="সর্বোচ্চ দাম" className="border rounded-lg p-2 w-36" />
            <label className="flex items-center gap-2"><input type="checkbox" checked={sale} onChange={e => setSale(e.target.checked)} />{t("শুধু ছাড়ের পণ্য")}</label>
          </div>
          <Grid list={list} add={add} />
        </>
      );
    }}</Frame>
  );
}
