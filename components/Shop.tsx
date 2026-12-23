"use client";
import { Newsletter } from "./Extras";
import { t, title, setLang } from "@/lib/i18n";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Logo from "./Logo";
import { supabase } from "@/lib/supabase";

export type Variant = { id: string; label: string; price: number; old_price: number | null; stock: number };
export type Product = { id: string; category_id: string; name_bn: string; name_en: string | null; description: string | null; images: string[]; created_at: string; sold: number; variants: Variant[] };
type Line = { id: string; name: string; price: number; qty: number; stock: number };
export type Shop = { products: Product[]; q: string; add: (p: Product, v: Variant, qty?: number) => void; cart: Line[]; clear: () => void };

export const taka = (n: number) => "৳" + n.toLocaleString("bn-BD");
export const off = (v: Variant) => v.old_price && v.old_price > v.price ? Math.round((1 - v.price / v.old_price) * 100) : 0;

export function Card({ p, add }: { p: Product; add: Shop["add"] }) {
  const v = [...p.variants].sort((a, b) => a.price - b.price).find(x => x.stock > 0) ?? p.variants[0];
  if (!v) return null;
  return (
    <article className="bg-white border border-forest/10 arch p-3 text-center flex flex-col">
      <Link href={`/product/${p.id}`}>
        <div className="arch aspect-[4/5] bg-forest/5 grid place-items-center overflow-hidden">
          {p.images[0] ? <img src={p.images[0]} alt={title(p)} loading="lazy" className="h-full w-full object-cover" /> : <span className="brand text-forest text-2xl">রহমত</span>}
        </div>
        <h3 className="mt-3 font-bold">{title(p)}</h3>
      </Link>
      <p className="my-2"><b className="text-forest">{taka(v.price)}</b> <small>{v.label}</small>
        {off(v) > 0 && <span className="block text-xs text-red-700">{off(v).toLocaleString("bn-BD")}% {t("ছাড়")}</span>}</p>
      <button disabled={!v.stock} onClick={() => add(p, v)} className="mt-auto rounded-lg bg-forest text-white py-2 disabled:opacity-40">{v.stock ? t("কার্টে যোগ করুন") : t("স্টক শেষ")}</button>
    </article>
  );
}

export const Grid = ({ list, add }: { list: Product[]; add: Shop["add"] }) =>
  list.length ? <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{list.map(p => <Card key={p.id} p={p} add={add} />)}</div>
    : <p className="py-8">{t("কোনো পণ্য পাওয়া যায়নি।")}</p>;

export default function Frame({ children }: { children: (s: Shop) => ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState("পণ্য লোড হচ্ছে…");
  const [lang, setL] = useState("bn");
  setLang(lang);
  useEffect(() => { setL(localStorage.getItem("lang") || "bn"); }, []);
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { setCart(JSON.parse(localStorage.getItem("cart2") || "[]")); } catch {}
    (async () => {
      try {
        const db = supabase();
        const [a, b] = await Promise.all([db.from("products").select("*, variants(*)").eq("active", true), db.rpc("best_sellers")]);
        if (a.error) throw a.error;
        const sold = new Map((b.data ?? []).map((r: { product_id: string; sold: number }) => [r.product_id, r.sold]));
        setProducts((a.data as Product[]).map(p => ({ ...p, sold: Number(sold.get(p.id) ?? 0) })));
        setStatus("");
      } catch { setStatus("পণ্য আনা যায়নি। .env.local এবং ডেটাবেস সেটআপ দেখে পেজটি রিফ্রেশ করুন।"); }
    })();
  }, []);

  const save = (next: Line[]) => { setCart(next); localStorage.setItem("cart2", JSON.stringify(next)); };
  const change = (line: Line, d: number) => {
    const have = cart.find(x => x.id === line.id)?.qty ?? 0;
    const qty = Math.min(have + d, line.stock, 50);
    if (qty <= 0) return save(cart.filter(x => x.id !== line.id));
    save(have ? cart.map(x => x.id === line.id ? { ...line, qty } : x) : [...cart, { ...line, qty }]);
  };
  const add: Shop["add"] = (p, v, qty = 1) => {
    change({ id: v.id, name: `${title(p)} (${v.label})`, price: v.price, stock: v.stock, qty: 0 }, qty);
    setOpen(true);
  };

  return (
    <>
      <p className="bg-forest text-gold text-center text-sm py-1.5">{t("সারা বাংলাদেশে ক্যাশ অন ডেলিভারি")}</p>
      <header className="sticky top-0 z-10 bg-white border-b border-gold/40 p-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <Logo />
          <button onClick={() => { const n = lang === "bn" ? "en" : "bn"; localStorage.setItem("lang", n); setL(n); }} className="border rounded-lg px-3 py-2">{lang === "bn" ? "English" : "বাংলা"}</button>
          <button onClick={() => setOpen(true)} className="border border-forest rounded-lg px-3 py-2">{t("কার্ট")} ({cart.reduce((s, x) => s + x.qty, 0).toLocaleString("bn-BD")})</button>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={t("পণ্য খুঁজুন")} aria-label={t("পণ্য খুঁজুন")} className="w-full border border-forest/30 rounded-lg px-3 py-2" />
          <nav className="flex gap-5 text-sm"><Link href="/">{t("হোম")}</Link><Link href="/category/food">{t("খাবার")}</Link><Link href="/category/clothing">{t("পোশাক")}</Link><Link href="/track">{t("অর্ডার ট্র্যাক")}</Link><Link href="/account">{t("অ্যাকাউন্ট")}</Link><Link href="/login">{t("লগইন")}</Link></nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto p-4 min-h-[60vh]">{status ? <p role="status">{t(status)}</p> : children({ products, q: q.trim(), add, cart, clear: () => save([]) })}</main>
      <footer className="bg-forest text-white p-8"><Logo light /><p className="mt-3 text-sm">{t("বিশ্বস্ত কেনাকাটা, সেরা পণ্যের নিশ্চয়তা।")}</p><Newsletter /><nav className="flex gap-4 text-sm"><Link href="/category/food">{t("খাবার")}</Link><Link href="/category/clothing">{t("পোশাক")}</Link><Link href="/track">{t("অর্ডার ট্র্যাক")}</Link></nav></footer>
      {open && (
        <div className="fixed inset-0 z-20 bg-black/40" onClick={() => setOpen(false)}>
          <aside onClick={e => e.stopPropagation()} className="ml-auto h-full w-full max-w-sm bg-white p-5 overflow-y-auto">
            <button onClick={() => setOpen(false)} className="float-right">{t("বন্ধ করুন")}</button>
            <h2 className="text-xl font-bold text-forest mb-4">{t("আপনার কার্ট")}</h2>
            {!cart.length && <p>{t("কার্ট খালি। পছন্দের পণ্য যোগ করুন।")}</p>}
            {cart.map(x => (
              <div key={x.id} className="flex justify-between gap-2 border-b py-3">
                <div>{x.name}<br /><b>{taka(x.price * x.qty)}</b></div>
                <div className="flex gap-3 items-center">
                  <button aria-label="কমান" onClick={() => change(x, -1)} className="border rounded px-3">−</button>{x.qty.toLocaleString("bn-BD")}
                  <button aria-label="বাড়ান" onClick={() => change(x, 1)} className="border rounded px-3">+</button>
                </div>
              </div>
            ))}
            <p className="mt-4 text-lg font-bold">{t("সাবটোটাল:")} {taka(cart.reduce((s, x) => s + x.price * x.qty, 0))}</p>
            {cart.length > 0 && <Link href="/checkout" onClick={() => setOpen(false)} className="block text-center bg-forest text-white rounded-lg py-3 mt-4">{t("অর্ডার করুন")}</Link>}
          </aside>
        </div>
      )}
    </>
  );
}
