import { supabase } from "@/lib/supabase";
export const revalidate = 3600;
export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL;
  const { data } = await supabase().from("products").select("id").eq("active", true);
  return ["", "/category/food", "/category/clothing", ...(data ?? []).map(p => `/product/${p.id}`)].map(u => ({ url: base + u }));
}
