"use client";
import AdminExtra from "@/components/AdminExtra";
import { useState } from "react";
import Logo from "@/components/Logo";
import { taka } from "@/components/Shop";
import { useLoad, values } from "@/lib/useLoad";

const field = "border border-forest/30 rounded-lg px-2 py-1 bg-white";
const btn = "bg-forest text-white rounded-lg px-3 py-1";
const card = "bg-white border rounded-lg p-3 space-y-2";
const statuses = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const tabs = ["অর্ডার", "পণ্য", "কাস্টমার", "রিভিউ", "ডেলিভারি চার্জ", "আরও"];

export default function Admin() {
  const [tab, setTab] = useState(0);
  // This check only controls the screen; row level security protects the data
  const { data, msg, run } = useLoad(async db => {
    if (!(await db.rpc("is_admin")).data) return null;
    const [o, p, c, r, s] = await Promise.all([
      db.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }),
      db.from("products").select("*, variants(*)").order("created_at", { ascending: false }),
      db.from("profiles").select("*"),
      db.from("reviews").select("*"),
      db.from("settings").select("*"),
    ]);
    return { orders: o.data ?? [], products: p.data ?? [], customers: c.data ?? [], reviews: r.data ?? [], settings: s.data ?? [] };
  });
  if (data === null) return <p className="p-6">শুধু অ্যাডমিনের জন্য। <a href="/login" className="underline">লগইন করুন</a></p>;
  if (!data) return <p className="p-6">{msg || "লোড হচ্ছে…"}</p>;
  const sales = data.orders.filter(o => o.status === "delivered").reduce((s, o) => s + o.total, 0);

  async function addProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form);
    const id = "p-" + Date.now().toString(36), file = f.get("image") as File;
    await run(async db => {
      let images: string[] = [];
      if (file.size) {
        const path = `${id}.${file.name.split(".").pop()}`;
        const up = await db.storage.from("products").upload(path, file);
        if (up.error) return up;
        images = [db.storage.from("products").getPublicUrl(path).data.publicUrl];
      }
      const p = await db.from("products").insert({ id, images, name_bn: f.get("name"), category_id: f.get("cat"), description: f.get("description") });
      if (p.error) return p;
      const v = await db.from("variants").insert({ product_id: id, label: f.get("label"), price: Number(f.get("price")), stock: Number(f.get("stock")) });
      if (!v.error) form.reset();
      return v;
    });
  }

  return (
    <main className="max-w-4xl mx-auto p-4 space-y-4">
      <Logo />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {[["মোট অর্ডার", data.orders.length], ["ডেলিভারড বিক্রি", taka(sales)], ["কাস্টমার", data.customers.length], ["পণ্য", data.products.length]].map(([k, v]) => <div key={k} className={card}>{k}<b className="block text-2xl">{v}</b></div>)}
      </div>
      <nav className="flex flex-wrap gap-2">{tabs.map((t, i) => <button key={t} onClick={() => setTab(i)} className={i === tab ? btn : field}>{t}</button>)}</nav>
      <p role="status">{msg}</p>

      {tab === 0 && data.orders.map(o => (
        <div key={o.id} className={card}>
          <b>{o.order_no}</b> {taka(o.total)} ({o.method}, {o.payment_status})
          <p>{o.name}, {o.phone}, {o.address}, {o.area}, {o.district} {o.note}</p>
          <p>{o.order_items.map((i: any) => `${i.name} × ${i.qty}`).join(", ")}</p>
          <select aria-label="অবস্থা" value={o.status} onChange={e => run(db => db.from("orders").update({ status: e.target.value }).eq("id", o.id))} className={field}>{statuses.map(s => <option key={s}>{s}</option>)}</select>
        </div>
      ))}

      {tab === 1 && <>
        <form onSubmit={addProduct} className={card}>
          <b>নতুন পণ্য</b><br />
          <input name="name" required placeholder="নাম" className={field} /> <select name="cat" className={field}><option value="food">খাবার</option><option value="clothing">পোশাক</option></select>{" "}
          <input name="description" placeholder="বিবরণ" className={field} /> <input name="label" required placeholder="ওজন / সাইজ / রং" className={field} />{" "}
          <input name="price" type="number" min="0" required placeholder="দাম" className={field} /> <input name="stock" type="number" min="0" required placeholder="স্টক" className={field} />{" "}
          <input name="image" type="file" accept="image/*" /> <button className={btn}>যোগ করুন</button>
        </form>
        {data.products.map(p => (
          <div key={p.id} className={card}>
            <form onSubmit={e => { const v = values(e); run(db => db.from("products").update(v).eq("id", p.id)); }} className="flex flex-wrap gap-2">
              <input name="name_bn" defaultValue={p.name_bn} aria-label="নাম" className={field} />
              <input name="description" defaultValue={p.description ?? ""} placeholder="বিবরণ" className={field} />
              <button className={btn}>সেভ</button>
              <button type="button" className="text-red-700" onClick={() => confirm(p.name_bn + " মুছবেন?") && run(db => db.from("products").delete().eq("id", p.id))}>মুছুন</button>
            </form>
            {p.variants.map((x: any) => (
              <form key={x.id} className="flex flex-wrap gap-2 items-center" onSubmit={e => { const v = values(e); run(db => db.from("variants").update({ price: +v.price, old_price: v.old_price ? +v.old_price : null, stock: +v.stock }).eq("id", x.id)); }}>
                <span>{x.label}</span>
                {([["price", "দাম"], ["old_price", "আগের দাম"], ["stock", "স্টক"]]).map(([n, t]) => <label key={n}>{t} <input name={n} type="number" min="0" defaultValue={x[n] ?? ""} className={field + " w-20"} /></label>)}
                <button className={btn}>সেভ</button>
              </form>
            ))}
          </div>
        ))}
      </>}

      {tab === 2 && data.customers.map(c => <p key={c.id} className={card}>{c.full_name || "নাম নেই"} {c.phone}</p>)}
      {tab === 3 && data.reviews.map(r => (
        <div key={r.id} className={card}>{r.rating}★ {r.body}<br />
          <button className={btn} onClick={() => run(db => db.from("reviews").update({ approved: !r.approved }).eq("id", r.id))}>{r.approved ? "লুকান" : "অনুমোদন দিন"}</button>
        </div>
      ))}
      {tab === 4 && data.settings.map(s => (
        <form key={s.key} className={card} onSubmit={e => { const v = values(e); run(db => db.from("settings").update({ value: +v.value }).eq("key", s.key)); }}>
          {s.key === "delivery_dhaka" ? "ঢাকা" : "ঢাকার বাইরে"} <input name="value" type="number" min="0" required defaultValue={s.value} className={field} /> <button className={btn}>সেভ</button>
        </form>
      ))}
      {tab === 5 && <AdminExtra />}
    </main>
  );
}
