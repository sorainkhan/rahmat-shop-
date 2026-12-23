"use client";
import { t, title, setLang } from "@/lib/i18n";
import { useEffect, useState } from "react";
import Frame, { taka, type Shop } from "@/components/Shop";
import { supabase } from "@/lib/supabase";

const districts = "ঢাকা,গাজীপুর,নারায়ণগঞ্জ,নরসিংদী,মানিকগঞ্জ,মুন্সিগঞ্জ,টাঙ্গাইল,কিশোরগঞ্জ,ফরিদপুর,গোপালগঞ্জ,মাদারীপুর,রাজবাড়ী,শরীয়তপুর,চট্টগ্রাম,কক্সবাজার,কুমিল্লা,ব্রাহ্মণবাড়িয়া,চাঁদপুর,ফেনী,নোয়াখালী,লক্ষ্মীপুর,খাগড়াছড়ি,রাঙামাটি,বান্দরবান,রাজশাহী,নাটোর,নওগাঁ,চাঁপাইনবাবগঞ্জ,পাবনা,সিরাজগঞ্জ,বগুড়া,জয়পুরহাট,খুলনা,বাগেরহাট,সাতক্ষীরা,যশোর,ঝিনাইদহ,মাগুরা,নড়াইল,কুষ্টিয়া,চুয়াডাঙ্গা,মেহেরপুর,বরিশাল,ভোলা,পটুয়াখালী,পিরোজপুর,বরগুনা,ঝালকাঠি,সিলেট,মৌলভীবাজার,হবিগঞ্জ,সুনামগঞ্জ,রংপুর,দিনাজপুর,ঠাকুরগাঁও,পঞ্চগড়,নীলফামারী,লালমনিরহাট,কুড়িগ্রাম,গাইবান্ধা,ময়মনসিংহ,জামালপুর,শেরপুর,নেত্রকোনা".split(",");
const field = "w-full border border-forest/30 rounded-lg px-3 py-2 bg-white";

function Form({ cart, clear }: Pick<Shop, "cart" | "clear">) {
  const [district, setDistrict] = useState("");
  const [method, setMethod] = useState("cod");
  const [fees, setFees] = useState<Record<string, number>>({});
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState("");
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<{ id: string; district: string; area: string; address: string }[]>([]);
  const [saved, setSaved] = useState<(typeof list)[number]>();
  useEffect(() => {
    const db = supabase();
    db.auth.getUser().then(async ({ data: { user } }) => { if (user) setList((await db.from("addresses").select("*").eq("user_id", user.id)).data ?? []); });
  }, []);

  useEffect(() => {
    supabase().from("settings").select("*").then(({ data }) => setFees(Object.fromEntries((data ?? []).map(r => [r.key, r.value]))));
  }, []);
  const fee = district ? fees[district === "ঢাকা" ? "delivery_dhaka" : "delivery_outside"] ?? 0 : 0;
  const sub = cart.reduce((s, x) => s + x.price * x.qty, 0);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const phone = f.phone.replace(/[০-৯]/g, d => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/[\s-]/g, "").replace(/^\+?88/, "");
    if (!/^01[3-9]\d{8}$/.test(phone)) return setMsg("১১ সংখ্যার সঠিক মোবাইল নম্বর দিন।");
    setBusy(true); setMsg("");
    const { data, error } = await supabase().rpc("place_order", { p: { ...f, phone, district, method, items: cart.map(x => ({ variant_id: x.id, qty: x.qty })) } });
    setBusy(false);
    if (error) return setMsg(error.message.includes("too many orders") ? "এক ঘণ্টায় অনেক অর্ডার হয়েছে। পরে আবার চেষ্টা করুন।" : error.message.includes("out of stock") ? "কোনো একটি পণ্য পর্যাপ্ত স্টকে নেই। পরিমাণ কমিয়ে আবার চেষ্টা করুন।" : "অর্ডার জমা হয়নি। তথ্য দেখে আবার চেষ্টা করুন।");
    setDone(data as string); clear();
  }

  if (done) return (
    <div className="text-center py-10 space-y-3">
      <h1 className="text-2xl font-extrabold text-forest">{t("অর্ডার জমা হয়েছে")}</h1>
      <p>{t("অর্ডার আইডি:")} <b className="text-xl select-all">{done}</b></p>
      <p>ট্র্যাক করতে আইডিটি লিখে রাখুন।{method !== "cod" && " পেমেন্ট এখনো হয়নি। পেমেন্টের জন্য আমরা আপনার সাথে যোগাযোগ করব।"}</p>
      <a href="/track" className="underline">{t("অর্ডার ট্র্যাক করুন")}</a>
    </div>
  );
  if (!cart.length) return <p>কার্ট খালি। আগে পণ্য যোগ করুন।</p>;

  return (
    <form onSubmit={submit} className="max-w-lg mx-auto space-y-3">
      <h1 className="text-2xl font-extrabold text-forest">{t("রহমত শপ চেকআউট")}</h1>
      {list.length > 0 && <select aria-label="সেভ করা ঠিকানা" className={field} onChange={e => { const a = list.find(x => x.id === e.target.value); setSaved(a); if (a && districts.includes(a.district)) setDistrict(a.district); }}>
        <option value="">সেভ করা ঠিকানা বাছুন</option>{list.map(a => <option key={a.id} value={a.id}>{a.address}, {a.area}</option>)}
      </select>}
      <input name="name" required placeholder={t("আপনার নাম")} className={field} />
      <input name="phone" required inputMode="tel" placeholder={t("মোবাইল নম্বর (01XXXXXXXXX)")} className={field} />
      <select required value={district} onChange={e => setDistrict(e.target.value)} aria-label="জেলা" className={field}>
        <option value="">{t("জেলা বাছুন")}</option>{districts.map(d => <option key={d}>{d}</option>)}
      </select>
      <input name="area" key={"area" + saved?.id} defaultValue={saved?.area} required placeholder={t("থানা / উপজেলা / এলাকা")} className={field} />
      <textarea name="address" key={"addr" + saved?.id} defaultValue={saved?.address} required placeholder={t("পূর্ণ ঠিকানা")} className={field} />
      <textarea name="note" placeholder={t("অর্ডার নোট (ঐচ্ছিক)")} className={field} />
      <fieldset className="space-y-2"><legend className="font-bold mb-1">{t("পেমেন্ট পদ্ধতি")}</legend>
        {[["cod", t("ক্যাশ অন ডেলিভারি")], ["bkash", t("বিকাশ")], ["nagad", t("নগদ")]].map(([v, t]) => (
          <label key={v} className="flex gap-2"><input type="radio" checked={method === v} onChange={() => setMethod(v)} />{t}</label>
        ))}
        {method !== "cod" && <p className="text-sm">{t("অনলাইন পেমেন্ট এখনো চালু হয়নি। এখন কোনো টাকা পাঠাবেন না; আমরা যোগাযোগ করব।")}</p>}
      </fieldset>
      <div className="border-t pt-3">
        <p>{t("সাবটোটাল:")} {taka(sub)}</p>
        <p>{t("ডেলিভারি:")} {district ? taka(fee) : t("জেলা বাছুন")}</p>
        <p className="text-lg font-bold">{t("মোট:")} {taka(sub + fee)}</p>
      </div>
      <button disabled={busy} className="w-full bg-forest text-white rounded-lg py-3 disabled:opacity-50">{busy ? t("জমা হচ্ছে…") : t("অর্ডার নিশ্চিত করুন")}</button>
      <p role="alert" className="text-red-700">{msg}</p>
    </form>
  );
}

export default function Checkout() {
  return <Frame>{({ cart, clear }) => <Form cart={cart} clear={clear} />}</Frame>;
}
