import type { CartonOption, Category, Product, SizeRun } from "@/lib/types";

/**
 * بيانات تجريبية ثابتة (mock data) — لا يوجد أي استدعاء API.
 * لاحقاً: استبدل هذا الملف بطلبات باك إند تُرجع نفس الأنواع من lib/types.ts
 * ولن تحتاج الواجهة إلى أي تغيير.
 */

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

/** توزيعات مقاسات جاهزة مجموع كل منها 12 زوجاً (درزن) */
const RUNS = {
  men: [
    { size: 41, quantity: 2 },
    { size: 42, quantity: 3 },
    { size: 43, quantity: 3 },
    { size: 44, quantity: 2 },
    { size: 45, quantity: 2 },
  ],
  women: [
    { size: 36, quantity: 2 },
    { size: 37, quantity: 3 },
    { size: 38, quantity: 3 },
    { size: 39, quantity: 2 },
    { size: 40, quantity: 2 },
  ],
  kids: [28, 29, 30, 31, 32, 33].map((size) => ({ size, quantity: 2 })),
  sandals: [40, 41, 42, 43, 44, 45].map((size) => ({ size, quantity: 2 })),
} satisfies Record<string, SizeRun[]>;

const doubleRun = (run: SizeRun[]): SizeRun[] =>
  run.map((r) => ({ size: r.size, quantity: r.quantity * 2 }));

/** خيار درزن واحد (12 زوجاً) */
const dozen = (
  id: string,
  run: SizeRun[],
  pricePerPair: number,
  stockCartons: number,
): CartonOption => ({
  id: `${id}-12`,
  label: "درزن واحد (12 زوجاً)",
  pairsPerCarton: 12,
  sizeRun: run,
  pricePerPair,
  stockCartons,
});

/** خيار درزنين (24 زوجاً) بسعر زوج أقل قليلاً */
const twoDozens = (
  id: string,
  run: SizeRun[],
  pricePerPair: number,
  stockCartons: number,
): CartonOption => ({
  id: `${id}-24`,
  label: "درزنان (24 زوجاً)",
  pairsPerCarton: 24,
  sizeRun: doubleRun(run),
  pricePerPair,
  stockCartons,
});

export const products: Product[] = [
  {
    id: "p01",
    modelNumber: "601",
    slug: "running-shoe-velocity-red",
    name: "حذاء جري خفيف «فيلوسيتي»",
    brand: "سبورت لاين",
    category: "رياضي",
    color: "أحمر",
    images: [img("1542291026-7eec264c27ff"), img("1549298916-b41d501d3772"), img("1595950653106-6c9ebd614d3a")],
    description:
      "حذاء جري بنعل إسفنجي مرن وخامة شبكية مسامية، مناسب للبيع السريع في محلات الرياضة. توزيع مقاسات متوازن يغطي المقاسات الأكثر طلباً.",
    cartonOptions: [dozen("p01", RUNS.men, 85, 40), twoDozens("p01", RUNS.men, 80, 18)],
    minCartons: 1,
    featured: true,
    createdAt: "2026-12-10",
  },
  {
    id: "p02",
    modelNumber: "602",
    slug: "leather-formal-shoe-brown",
    name: "حذاء رسمي جلد طبيعي",
    brand: "جلديات الشام",
    category: "رسمي",
    color: "بني",
    images: [img("1449505278894-297fdb3edbc1"), img("1533867617858-e7b97e060509")],
    description:
      "حذاء رسمي من الجلد الطبيعي بخياطة متقنة ونعل مريح للدوام الطويل. خيار ثابت لمحلات الملابس الرجالية والمناسبات.",
    cartonOptions: [dozen("p02", RUNS.men, 145, 25)],
    minCartons: 1,
    featured: true,
    createdAt: "2026-12-08",
  },
  {
    id: "p03",
    modelNumber: "603",
    slug: "casual-sneaker-white",
    name: "سنيكرز كاجوال أبيض",
    brand: "خطوة",
    category: "كاجوال",
    color: "أبيض",
    images: [img("1600185365483-26d7a4cc7519"), img("1608231387042-66d1773070a5"), img("1605348532760-6753d2c43329")],
    description:
      "سنيكرز يومي بتصميم نظيف يناسب الجينز والملابس الكاجوال، نعل مطاطي متين وخامة سهلة التنظيف.",
    cartonOptions: [dozen("p03", RUNS.men, 95, 60), twoDozens("p03", RUNS.men, 90, 30)],
    minCartons: 1,
    featured: true,
    createdAt: "2026-12-11",
  },
  {
    id: "p04",
    modelNumber: "604",
    slug: "kids-light-shoe-blue",
    name: "حذاء أطفال بإضاءة",
    brand: "براعم",
    category: "أطفال",
    color: "أزرق",
    images: [img("1512374382149-233c42b6a83b"), img("1560769629-975ec94e6a86")],
    description:
      "حذاء أطفال خفيف بإضاءة في النعل وشريط لاصق لسهولة اللبس، مقاسات من 28 إلى 33 بتوزيع متساوٍ.",
    cartonOptions: [dozen("p04", RUNS.kids, 55, 80), twoDozens("p04", RUNS.kids, 52, 35)],
    minCartons: 1,
    createdAt: "2026-12-05",
  },
  {
    id: "p05",
    modelNumber: "605",
    slug: "women-heel-beige",
    name: "حذاء نسائي بكعب متوسط",
    brand: "ميلانو",
    category: "نسائي",
    color: "بيج",
    images: [img("1543163521-1bf539c55dd2"), img("1596703263926-eb0762ee17e4")],
    description:
      "حذاء نسائي أنيق بكعب متوسط مريح للدوام والمناسبات، لون بيج يناسب أغلب الإطلالات.",
    cartonOptions: [dozen("p05", RUNS.women, 110, 22)],
    minCartons: 1,
    createdAt: "2026-12-02",
  },
  {
    id: "p06",
    modelNumber: "606",
    slug: "leather-sandal-men",
    name: "صندل رجالي جلد",
    brand: "الروّاد",
    category: "صنادل",
    color: "بني فاتح",
    images: [img("1603487742131-4160ec999306"), img("1520639888713-7851133b1ed0")],
    description:
      "صندل رجالي بجلد متين ونعل مضاد للانزلاق، طلب موسمي مرتفع في الصيف ومقاسات كاملة من 40 إلى 45.",
    cartonOptions: [dozen("p06", RUNS.sandals, 70, 45), twoDozens("p06", RUNS.sandals, 66, 20)],
    minCartons: 1,
    createdAt: "2026-11-28",
  },
  {
    id: "p07",
    modelNumber: "607",
    slug: "training-shoe-black",
    name: "حذاء تدريب أسود",
    brand: "سبورت لاين",
    category: "رياضي",
    color: "أسود",
    images: [img("1606107557195-0e29a4b5b4aa"), img("1543508282-6319a3e2621f"), img("1597045566677-8cf032ed6634")],
    description:
      "حذاء تدريب ثابت للصالات والجري الخفيف، دعم إضافي للكاحل وخامة تتحمل الاستخدام اليومي.",
    cartonOptions: [dozen("p07", RUNS.men, 90, 3)],
    minCartons: 1,
    createdAt: "2026-12-09",
  },
  {
    id: "p08",
    modelNumber: "608",
    slug: "casual-loafer-grey",
    name: "لوفر كاجوال رمادي",
    brand: "أطلس",
    category: "كاجوال",
    color: "رمادي",
    images: [img("1539185441755-769473a23570"), img("1560343090-f0409e92791a")],
    description:
      "لوفر بدون رباط بتصميم عملي للدوام والخروج اليومي، بطانة ناعمة ونعل مرن.",
    cartonOptions: [dozen("p08", RUNS.men, 88, 34), twoDozens("p08", RUNS.men, 84, 15)],
    minCartons: 1,
    createdAt: "2026-11-25",
  },
  {
    id: "p09",
    modelNumber: "609",
    slug: "women-sneaker-pink",
    name: "سنيكرز نسائي وردي",
    brand: "خطوة",
    category: "نسائي",
    color: "وردي",
    images: [img("1595341888016-a392ef81b7de"), img("1560769629-975ec94e6a86")],
    description:
      "سنيكرز نسائي خفيف بألوان عصرية ونعل سميك مريح للمشي الطويل.",
    cartonOptions: [dozen("p09", RUNS.women, 92, 28)],
    minCartons: 1,
    featured: true,
    createdAt: "2026-12-12",
  },
  {
    id: "p10",
    modelNumber: "610",
    slug: "formal-oxford-black",
    name: "أوكسفورد رسمي أسود",
    brand: "جلديات الشام",
    category: "رسمي",
    color: "أسود",
    images: [img("1614252369475-531eba835eb1"), img("1449505278894-297fdb3edbc1")],
    description:
      "حذاء أوكسفورد كلاسيكي للبدلات والمناسبات الرسمية، تشطيب لامع قابل للتلميع.",
    cartonOptions: [dozen("p10", RUNS.men, 155, 0)],
    minCartons: 1,
    createdAt: "2026-11-20",
  },
  {
    id: "p11",
    modelNumber: "611",
    slug: "kids-school-shoe-black",
    name: "حذاء مدرسي أسود للأطفال",
    brand: "براعم",
    category: "أطفال",
    color: "أسود",
    images: [img("1491553895911-0055eca6402d"), img("1512374382149-233c42b6a83b")],
    description:
      "حذاء مدرسي متين يتحمل الاستخدام اليومي، طلب ثابت مع بداية كل فصل دراسي.",
    cartonOptions: [dozen("p11", RUNS.kids, 48, 120), twoDozens("p11", RUNS.kids, 45, 50)],
    minCartons: 1,
    createdAt: "2026-12-01",
  },
  {
    id: "p12",
    modelNumber: "612",
    slug: "sport-sandal-grey",
    name: "صندل رياضي بأحزمة",
    brand: "أطلس",
    category: "صنادل",
    color: "رمادي",
    images: [img("1602273660127-a0000560a4c1"), img("1520639888713-7851133b1ed0")],
    description:
      "صندل رياضي بأحزمة قابلة للتعديل ونعل إسفنجي، مناسب للرحلات والاستخدام اليومي في الصيف.",
    cartonOptions: [dozen("p12", RUNS.sandals, 62, 38)],
    minCartons: 1,
    createdAt: "2026-11-22",
  },
  {
    id: "p13",
    modelNumber: "613",
    slug: "basketball-shoe-white-blue",
    name: "حذاء كرة سلة برقبة عالية",
    brand: "سبورت لاين",
    category: "رياضي",
    color: "أبيض وأزرق",
    images: [img("1549298916-b41d501d3772"), img("1608231387042-66d1773070a5")],
    description:
      "حذاء كرة سلة برقبة عالية لدعم الكاحل ونعل بامتصاص صدمات، تصميم يلفت فئة الشباب.",
    cartonOptions: [dozen("p13", RUNS.men, 120, 16), twoDozens("p13", RUNS.men, 114, 8)],
    minCartons: 1,
    createdAt: "2026-12-07",
  },
  {
    id: "p14",
    modelNumber: "614",
    slug: "women-flat-shoe-black",
    name: "حذاء نسائي مسطح",
    brand: "ميلانو",
    category: "نسائي",
    color: "أسود",
    images: [img("1535043934128-cf0b28d52f95"), img("1543163521-1bf539c55dd2")],
    description:
      "حذاء مسطح عملي للدوام اليومي ببطانة مريحة وخامة مرنة لا تضغط على القدم.",
    cartonOptions: [dozen("p14", RUNS.women, 75, 42)],
    minCartons: 1,
    createdAt: "2026-11-30",
  },
];

export const categories: Category[] = [
  "رياضي",
  "رسمي",
  "كاجوال",
  "أطفال",
  "نسائي",
  "صنادل",
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export const brands: string[] = [...new Set(products.map((p) => p.brand))];
export const colors: string[] = [...new Set(products.map((p) => p.color))];
