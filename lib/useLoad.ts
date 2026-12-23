import { useEffect, useState } from "react";
import { supabase } from "./supabase";

type Db = ReturnType<typeof supabase>;
/** Loads data, and reloads after every change made through run() */
export function useLoad<T>(load: (db: Db) => Promise<T>) {
  const [data, setData] = useState<T>();
  const [msg, setMsg] = useState("");
  const [n, setN] = useState(0);
  useEffect(() => { load(supabase()).then(setData).catch(e => setMsg(e.message)); }, [n]); // eslint-disable-line
  const run = async (q: (db: Db) => PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await q(supabase());
    setMsg(error ? "হয়নি: " + error.message : "সেভ হয়েছে।");
    setN(x => x + 1);
  };
  return { data, msg, run };
}
export const values = (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
};
