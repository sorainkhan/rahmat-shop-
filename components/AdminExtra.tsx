"use client";
import { useLoad, values } from "@/lib/useLoad";

const field = "border rounded-lg px-2 py-1 bg-white";
const btn = "bg-forest text-white rounded-lg px-3 py-1";
const card = "bg-white border rounded-lg p-3 flex flex-wrap gap-2";

export default function AdminExtra() {
  const { data, msg, run } = useLoad(async db => {
    const [p, c, b] = await Promise.all([db.from("products").select("*"), db.from("categories").select("*"), db.from("banners").select("*")]);
    return { products: p.data ?? [], cats: c.data ?? [], banners: b.data ?? [] };
  });
  const upload = (file: File, apply: (url: string) => void) => run(async db => {
    const path = `${Date.now()}.${file.name.split(".").pop()}`;
    const r = await db.storage.from("products").upload(path, file);
    if (!r.error) apply(db.storage.from("products").getPublicUrl(path).data.publicUrl);
    return r;
  });
  return (
    <div className="space-y-3">
      <p role="status">{msg}</p>
      <form className={card} onSubmit={e => { const v = values(e); run(db => db.from("categories").upsert(v)); }}>
        <b className="w-full">ক্যাটাগরি যোগ বা নাম বদল ({data?.cats.map(c => c.id).join(", ")})</b>
        <input name="id" required pattern="[a-z0-9\-]+" placeholder="id (ইংরেজি)" className={field} /><input name="name_bn" required placeholder="বাংলা নাম" className={field} /><input name="name_en" placeholder="English name" className={field} /><button className={btn}>সেভ</button>
      </form>
      <form className={card} onSubmit={e => { const v = values(e); run(db => db.from("banners").insert(v)); }}>
        <b className="w-full">ব্যানার</b><input name="title" required placeholder="লেখা" className={field} /><input name="image" placeholder="ছবির URL" className={field} /><input name="link" placeholder="লিংক, যেমন /category/food" className={field} /><button className={btn}>যোগ করুন</button>
      </form>
      {data?.banners.map(b => <p key={b.id} className={card}>{b.title} <button className="text-red-700" onClick={() => run(db => db.from("banners").delete().eq("id", b.id))}>মুছুন</button></p>)}
      {data?.products.map(p => (
        <div key={p.id} className={card}>
          <b className="w-full">{p.name_bn}</b>
          <form className="flex flex-wrap gap-2" onSubmit={e => { const v = values(e); run(db => db.from("products").update({ name_en: v.name_en, category_id: v.category_id }).eq("id", p.id)); }}>
            <input name="name_en" defaultValue={p.name_en ?? ""} placeholder="English name" className={field} />
            <select name="category_id" defaultValue={p.category_id} className={field}>{data.cats.map(c => <option key={c.id} value={c.id}>{c.name_bn}</option>)}</select>
            <button className={btn}>সেভ</button>
          </form>
          <form className="flex flex-wrap gap-2" onSubmit={e => { const f = e.currentTarget, v = values(e); f.reset(); run(db => db.from("variants").insert({ product_id: p.id, label: v.label, price: +v.price, stock: +v.stock })); }}>
            <input name="label" required placeholder="নতুন ওজন/সাইজ/রং" className={field} /><input name="price" type="number" min="0" required placeholder="দাম" className={field} /><input name="stock" type="number" min="0" required placeholder="স্টক" className={field} /><button className={btn}>যোগ করুন</button>
          </form>
          <label>ছবি বদলান <input type="file" accept="image/*" onChange={e => { const f = e.target.files?.[0]; if (f) upload(f, url => { run(db => db.from("products").update({ images: [url] }).eq("id", p.id)); }); }} /></label>
        </div>
      ))}
    </div>
  );
}
