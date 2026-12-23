"use client";
import { Reviews } from "@/components/Extras";
import { t, title, setLang } from "@/lib/i18n";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Frame, { Grid, off, taka } from "@/components/Shop";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [pick, setPick] = useState("");
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  return (
    <Frame>{({ products, add }) => {
      const p = products.find(x => x.id === id);
      const v = p?.variants.find(x => x.id === pick) ?? p?.variants[0];
      if (!p || !v) return <p>{t("পণ্যটি পাওয়া যায়নি।")}</p>;
      return (
        <>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <div className="arch aspect-square bg-forest/5 overflow-hidden grid place-items-center">
                {p.images[img] ? <img src={p.images[img]} alt={title(p)} className="h-full w-full object-cover" /> : <span className="brand text-forest text-4xl">রহমত</span>}
              </div>
              <div className="flex gap-2 mt-2">{p.images.map((s, i) => <button key={s} onClick={() => setImg(i)} aria-label={`ছবি ${i + 1}`}><img src={s} alt="" className="h-16 w-16 object-cover rounded" /></button>)}</div>
            </div>
            <div className="space-y-4">
              <h1 className="text-3xl font-extrabold text-forest">{title(p)}</h1>
              <p className="text-2xl"><b>{taka(v.price)}</b> {off(v) > 0 && <><s className="opacity-50 text-lg">{taka(v.old_price!)}</s> <span className="text-red-700 text-base">{off(v).toLocaleString("bn-BD")}% {t("ছাড়")}</span></>}</p>
              <p>{p.description}</p>
              <div className="flex flex-wrap gap-2">{p.variants.map(x => <button key={x.id} aria-pressed={x.id === v.id} onClick={() => { setPick(x.id); setQty(1); }} className={`border rounded-lg px-3 py-2 ${x.id === v.id ? "bg-forest text-white" : "bg-white"}`}>{x.label}</button>)}</div>
              <p>{v.stock ? `স্টকে আছে ${v.stock.toLocaleString("bn-BD")}টি` : t("স্টক শেষ")}</p>
              <label className="block">{t("পরিমাণ")} <input type="number" min={1} max={Math.min(v.stock, 50)} value={qty} onChange={e => setQty(Math.max(1, Math.floor(Number(e.target.value)) || 1))} className="border rounded-lg p-2 w-20 ml-2" /></label>
              <button disabled={!v.stock} onClick={() => add(p, v, qty)} className="w-full bg-forest text-white rounded-lg py-3 disabled:opacity-40">{t("কার্টে যোগ করুন")}</button>
              <button disabled={!v.stock} onClick={() => { add(p, v, qty); router.push("/checkout"); }} className="w-full bg-gold text-forest font-bold rounded-lg py-3 disabled:opacity-40">{t("এখনই কিনুন")}</button>
              <button onClick={async () => { const { error } = await supabase().from("wishlist").upsert({ product_id: p.id }, { ignoreDuplicates: true }); alert(error ? "আগে লগইন করুন।" : "উইশলিস্টে রাখা হয়েছে।"); }} className="w-full border border-forest rounded-lg py-3">{t("উইশলিস্টে রাখুন")}</button>
            </div>
          </div>
          <Reviews key={p.id} id={p.id} />
          <h2 className="text-2xl font-extrabold text-forest mt-10 mb-4">{t("এ ধরনের আরও পণ্য")}</h2>
          <Grid list={products.filter(x => x.category_id === p.category_id && x.id !== p.id).slice(0, 4)} add={add} />
        </>
      );
    }}</Frame>
  );
}
