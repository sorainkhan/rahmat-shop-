const en: Record<string, string> = {
"সারা বাংলাদেশে ক্যাশ অন ডেলিভারি":"Cash on delivery all over Bangladesh","কার্ট":"Cart","পণ্য খুঁজুন":"Search products",
"হোম":"Home","খাবার":"Food","পোশাক":"Clothing","অর্ডার ট্র্যাক":"Track order","অ্যাকাউন্ট":"Account","লগইন":"Login",
"বিশ্বস্ত কেনাকাটা, সেরা পণ্যের নিশ্চয়তা।":"Trusted shopping, assured quality.","বন্ধ করুন":"Close","আপনার কার্ট":"Your cart",
"কার্ট খালি। পছন্দের পণ্য যোগ করুন।":"Your cart is empty. Add a product.","সাবটোটাল:":"Subtotal:","অর্ডার করুন":"Checkout",
"কার্টে যোগ করুন":"Add to cart","স্টক শেষ":"Out of stock","ছাড়":"off","কোনো পণ্য পাওয়া যায়নি।":"No products found.",
"বেশি বিক্রি হওয়া পণ্য":"Best sellers","নতুন পণ্য":"New arrivals","বিশেষ ছাড়":"Special offers","খাদ্য ও মুদি":"Food & Grocery",
"পোশাক ও লাইফস্টাইল":"Clothing & Lifestyle","কেনাকাটা শুরু করুন":"Start shopping","নতুন আগে":"Newest","জনপ্রিয়":"Popular",
"কম দাম আগে":"Price: low to high","বেশি দাম আগে":"Price: high to low","সর্বোচ্চ দাম ৳":"Max price ৳","শুধু ছাড়ের পণ্য":"Discounted only",
"পণ্যটি পাওয়া যায়নি।":"Product not found.","পরিমাণ":"Quantity","এখনই কিনুন":"Buy now","উইশলিস্টে রাখুন":"Add to wishlist","এ ধরনের আরও পণ্য":"Related products",
"রহমত শপ চেকআউট":"RAHMAT SHOP checkout","আপনার নাম":"Your name","মোবাইল নম্বর (01XXXXXXXXX)":"Mobile number (01XXXXXXXXX)","জেলা বাছুন":"Select district",
"থানা / উপজেলা / এলাকা":"Thana / Upazila / Area","পূর্ণ ঠিকানা":"Full address","অর্ডার নোট (ঐচ্ছিক)":"Order note (optional)","পেমেন্ট পদ্ধতি":"Payment method",
"ক্যাশ অন ডেলিভারি":"Cash on delivery","বিকাশ":"bKash","নগদ":"Nagad","অনলাইন পেমেন্ট এখনো চালু হয়নি। এখন কোনো টাকা পাঠাবেন না; আমরা যোগাযোগ করব।":"Online payment is not active yet. Do not send money now; we will contact you.",
"ডেলিভারি:":"Delivery:","মোট:":"Total:","জমা হচ্ছে…":"Submitting…","অর্ডার নিশ্চিত করুন":"Confirm order","অর্ডার জমা হয়েছে":"Order placed","অর্ডার আইডি:":"Order ID:",
"অর্ডার ট্র্যাক করুন":"Track your order","মোবাইল নম্বর":"Mobile number","খুঁজুন":"Find"};
let lang = "bn";
export const setLang = (l: string) => { lang = l; };
export const t = (s: string) => (lang === "en" && en[s]) || s;
export const title = (p: { name_bn: string; name_en?: string | null }) => (lang === "en" && p.name_en) || p.name_bn;
