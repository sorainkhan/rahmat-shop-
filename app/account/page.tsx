"use client";
import Link from "next/link";
import Frame, { taka } from "@/components/Shop";
import { useLoad, values } from "@/lib/useLoad";

const field = "border border-forest/30 rounded-lg px-3 py-2 bg-white w-full";
const btn = "bg-forest text-white rounded-lg px-3 py-2";

function Account() {
  const { data, msg, run } = useLoad(async db => {
    const { data: { user } } = await db.auth.getUser();
    if (!user) return null;
    const [p, a, o, w] = await Promise.all([
      db.from("profiles").select("*").eq("id", user.id).single(),
      db.from("addresses").select("*").eq("user_id", user.id),
      db.from("orders").select("*, order_items(*)").eq("user_id", user.id).order("created_at", { ascending: false }),
      db.from("wishlist").select("product_id, products(name_bn)").eq("user_id", user.id),
    ]);
    return { id: user.id, profile: p.data, addresses: a.data ?? [], orders: o.data ?? [], wish: (w.data ?? []) as any[] };
  });
  if (data === null) return <p><Link href="/login" className="underline">লগইন করুন</Link></p>;
  if (!data) return <p>{msg || "লোড হচ্ছে…"}</p>;
  return (
    <div className="max-w-xl mx-auto space-y-6">
      <p role="status">{msg}</p>
      <form className="space-y-2" onSubmit={e => { const v = values(e); run(db => db.from("profiles").update(v).eq("id", data.id)); }}>
        <h2 className="text-xl font-bold">প্রোফাইল</h2>
        <input name="full_name" defaultValue={data.profile?.full_name ?? ""} placeholder="নাম" className={field} />
        <input name="phone" defaultValue={data.profile?.phone ?? ""} placeholder="মোবাইল" className={field} />
        <button className={btn}>সেভ করুন</button>
      </form>
      <form className="space-y-2" onSubmit={e => { const v = values(e); e.currentTarget.reset(); run(db => db.from("addresses").insert(v)); }}>
        <h2 className="text-xl font-bold">ঠিকানা</h2>
        {data.addresses.map(a => <p key={a.id}>{a.address}, {a.area}, {a.district} <button type="button" className="text-red-700 underline" onClick={() => run(db => db.from("addresses").delete().eq("id", a.id))}>মুছুন</button></p>)}
        <input name="district" required placeholder="জেলা" className={field} />
        <input name="area" required placeholder="এলাকা" className={field} />
        <input name="address" required placeholder="পূর্ণ ঠিকানা" className={field} />
        <button className={btn}>ঠিকানা যোগ করুন</button>
      </form>
      <section><h2 className="text-xl font-bold">অর্ডার হিস্ট্রি</h2>
        {data.orders.map(o => <details key={o.id} className="border-b py-2"><summary>{o.order_no}, {taka(o.total)}, {o.status}</summary>{o.order_items.map((i: any) => <p key={i.id}>{i.name} × {i.qty}</p>)}</details>)}
      </section>
      <section><h2 className="text-xl font-bold">উইশলিস্ট</h2>
        {data.wish.map(w => <p key={w.product_id}><Link href={`/product/${w.product_id}`} className="underline">{w.products?.name_bn}</Link> <button className="text-red-700" onClick={() => run(db => db.from("wishlist").delete().eq("product_id", w.product_id).eq("user_id", data.id))}>সরান</button></p>)}
      </section>
    </div>
  );
}
export default function Page() { return <Frame>{() => <Account />}</Frame>; }
