import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";

type Props = { params: Promise<{ id: string }> };
const get = async (id: string) => (await supabase().from("products").select("*, variants(price, stock)").eq("id", id).eq("active", true).maybeSingle()).data;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await get((await params).id);
  return p ? { title: `${p.name_bn} | রহমত শপ`, description: p.description || `রহমত শপ থেকে ${p.name_bn} অর্ডার করুন।` } : {};
}

export default async function Layout({ children, params }: Props & { children: React.ReactNode }) {
  const p = await get((await params).id);
  const json = p && {
    "@context": "https://schema.org", "@type": "Product", name: p.name_bn, image: p.images, description: p.description ?? undefined,
    offers: p.variants.map((v: { price: number; stock: number }) => ({ "@type": "Offer", price: v.price, priceCurrency: "BDT", availability: `https://schema.org/${v.stock ? "InStock" : "OutOfStock"}` })),
  };
  return (
    <>
      {json && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }} />}
      {children}
    </>
  );
}
