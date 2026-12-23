"use client";
import { t, title, setLang } from "@/lib/i18n";
import { useState } from "react";
import Frame, { taka } from "@/components/Shop";
import { supabase } from "@/lib/supabase";

const names: Record<string, string> = { pending: "অপেক্ষমাণ", confirmed: "নিশ্চিত", processing: "প্রস্তুত হচ্ছে", shipped: "পাঠানো হয়েছে", delivered: "ডেলিভারি হয়েছে", cancelled: "বাতিল" };
const field = "w-full border border-forest/30 rounded-lg px-3 py-2 bg-white";

function Track() {
  const [result, setResult] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const { data, error } = await supabase().rpc("track_order", { p_no: String(f.get("no")).trim(), p_phone: String(f.get("phone")).trim() });
    if (error) return setResult("এখন দেখা যাচ্ছে না। একটু পরে আবার চেষ্টা করুন।");
    const o = data?.[0];
    setResult(o ? `অবস্থা: ${names[o.status]}, মোট: ${taka(o.total)}` : "মেলেনি। অর্ডার আইডি ও মোবাইল নম্বর (ইংরেজি সংখ্যায়) দেখে নিন।");
  }
  return (
    <form onSubmit={submit} className="max-w-sm mx-auto space-y-3">
      <h1 className="text-2xl font-extrabold text-forest">{t("অর্ডার ট্র্যাক করুন")}</h1>
      <input name="no" required placeholder="অর্ডার আইডি (RS-…)" className={field} />
      <input name="phone" required inputMode="tel" placeholder={t("মোবাইল নম্বর")} className={field} />
      <button className="w-full bg-forest text-white rounded-lg py-3">{t("খুঁজুন")}</button>
      <p role="status">{result}</p>
    </form>
  );
}

export default function TrackPage() {
  return <Frame>{() => <Track />}</Frame>;
}
