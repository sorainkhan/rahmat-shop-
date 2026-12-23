"use client";
import Link from "next/link";
import { useLoad, values } from "@/lib/useLoad";

const field = "border border-forest/30 rounded-lg px-3 py-2 bg-white text-black w-full";

export function HomeExtras() {
  const { data } = useLoad(async db => {
    const [b, c, r] = await Promise.all([
      db.from("banners").select("*").eq("active", true),
      db.from("categories").select("*"),
      db.from("reviews").select("*").eq("approved", true).limit(6),
    ]);
    return { banners: b.data ?? [], cats: c.data ?? [], reviews: r.data ?? [] };
  });
  return (
    <div className="space-y-6 py-6">
      {data?.banners.map(b => <a key={b.id} href={b.link || "#"} className="block rounded-xl overflow-hidden bg-forest text-white">{b.image && <img src={b.image} alt="" className="w-full" />}<p className="p-3">{b.title}</p></a>)}
      <div className="grid grid-cols-2 gap-3">{data?.cats.map(c => <Link key={c.id} href={`/category/${c.id}`} className="arch border-2 border-gold bg-white text-center pt-8 pb-4 px-2 font-bold transition hover:-translate-y-1">{c.name_bn}</Link>)}</div>
      {!!data?.reviews.length && <section><h2 className="text-2xl font-extrabold text-forest mb-3">কাস্টমার রিভিউ</h2>{data.reviews.map(r => <p key={r.id} className="bg-white border rounded-lg p-3 mb-2"><span className="text-gold">{"★".repeat(r.rating)}</span> {r.body}</p>)}</section>}
    </div>
  );
}

export function Reviews({ id }: { id: string }) {
  const { data, msg, run } = useLoad(async db => (await db.from("reviews").select("*").eq("product_id", id).eq("approved", true)).data ?? []);
  return (
    <section className="mt-8 space-y-2">
      <h2 className="text-xl font-bold">রিভিউ</h2>
      {data?.map(r => <p key={r.id}><span className="text-gold">{"★".repeat(r.rating)}</span> {r.body}</p>)}
      <form className="space-y-2 max-w-md" onSubmit={e => { const v = values(e); run(db => db.from("reviews").insert({ product_id: id, rating: +v.rating, body: v.body })); }}>
        <select name="rating" aria-label="রেটিং" className={field}>{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}</select>
        <textarea name="body" required maxLength={500} placeholder="আপনার মতামত" className={field} />
        <button className="bg-forest text-white rounded-lg px-4 py-2">রিভিউ পাঠান</button>
        <p role="status" className="text-sm">{msg && (msg.startsWith("হয়নি") ? "পাঠানো যায়নি। লগইন করুন; প্রতি পণ্যে একটি রিভিউ দেওয়া যায়।" : "পাঠানো হয়েছে, অনুমোদনের পর দেখা যাবে।")}</p>
      </form>
    </section>
  );
}

export function Newsletter() {
  const { msg, run } = useLoad(async () => null);
  return (
    <form className="max-w-sm my-4 space-y-2" onSubmit={e => { const v = values(e); run(db => db.from("subscribers").insert({ email: v.email })); }}>
      <p>অফারের খবর পেতে ইমেইল দিন</p>
      <input name="email" type="email" required placeholder="ইমেইল" className={field} />
      <button className="bg-gold text-forest font-bold rounded-lg px-4 py-2">সাবস্ক্রাইব করুন</button>
      <p role="status" className="text-sm">{msg && (msg.startsWith("হয়নি") ? "যোগ হয়নি। ইমেইলটি আগে থেকেই থাকতে পারে।" : "যোগ হয়েছে।")}</p>
    </form>
  );
}
