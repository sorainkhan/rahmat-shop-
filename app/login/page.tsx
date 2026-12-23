"use client";
import { useEffect, useState } from "react";
import Logo from "@/components/Logo";
import { supabase } from "@/lib/supabase";

export default function Login() {
  const [db, setDb] = useState<ReturnType<typeof supabase>>();
  const [signup, setSignup] = useState(false);
  const [user, setUser] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return setMsg(".env.local ফাইলে Supabase-এর তথ্য দিন।");
    const c = supabase();
    setDb(c);
    c.auth.getUser().then(({ data }) => setUser(data.user?.email ?? ""));
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!db) return;
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email")), password = String(f.get("password"));
    const { data, error } = signup
      ? await db.auth.signUp({ email, password, options: { data: { full_name: f.get("name") } } })
      : await db.auth.signInWithPassword({ email, password });
    if (error) return setMsg("হয়নি: " + error.message);
    if (data.session) { setUser(email); setMsg(""); } else setMsg("নিশ্চিত করতে আপনার ইমেইল দেখুন।");
  }

  const field = "w-full border border-forest/30 rounded-lg px-3 py-2";
  return (
    <main className="max-w-sm mx-auto p-6 space-y-4">
      <Logo />
      {user ? (
        <>
          <p>{user} দিয়ে লগইন করা আছে।</p>
          <button className={field} onClick={async () => { await db?.auth.signOut(); setUser(""); }}>লগআউট করুন</button>
        </>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          {signup && <input name="name" required placeholder="আপনার নাম" className={field} />}
          <input name="email" type="email" required placeholder="ইমেইল" className={field} />
          <input name="password" type="password" required minLength={8} placeholder="পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)" className={field} />
          <button className="w-full bg-forest text-white rounded-lg py-2">{signup ? "অ্যাকাউন্ট খুলুন" : "লগইন করুন"}</button>
          <button type="button" className="underline text-sm" onClick={() => setSignup(!signup)}>
            {signup ? "আগের অ্যাকাউন্টে লগইন করুন" : "নতুন অ্যাকাউন্ট খুলুন"}
          </button>
        </form>
      )}
      <p role="status">{msg}</p>
    </main>
  );
}
