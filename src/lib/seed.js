// Starter content, taken from the client's packaging. Shown until Supabase is connected,
// and inserted into the database by the admin "Load starter product" button.

export const DEFAULT_SETTINGS = {
  brand: "Asaaz Herbal",
  owner: { en: "Hakeem Saleem", ur: "حکیم سلیم", ar: "الحكيم سليم" },
  phones: ["0301-4765517", "0342-4297700"],
  whatsapp: "923424297700",
  logo: "/brand/logo.png",
  heroTitle: null,
  heroSubtitle: null,
  email: "asaazherbal@gmail.com",
  instagram: "",
  address: "",
  mapQuery: "",
  // Delivery fees in Rs. The database trigger reads the same values, so the total can't be faked.
  delivery: { local: 200, other: 300 },
  // Placeholders until the client sends the real accounts (Admin → Settings).
  payments: {
    bank: { name: "", title: "", number: "", iban: "" },
    jazzcash: { title: "", number: "" },
    easypaisa: { title: "", number: "" },
  },
};

export const SEED_PRODUCTS = [
  {
    id: "seed-fast-smarting",
    slug: "fast-smarting-capsules-plus-qahwa",
    name: {
      en: "Fast Smarting Capsules Plus Qahwa",
      ur: "فاسٹ سمارٹنگ کیپسول ساتھ قہوہ",
      ar: "كبسولات فاست سمارتنغ مع القهوة العشبية",
    },
    tagline: {
      en: "Natural way to a healthier & slimmer you",
      ur: "صحت مند اور سلم جسم کا قدرتی راستہ",
      ar: "الطريق الطبيعي لجسم أكثر صحة ورشاقة",
    },
    description: {
      en: "Your perfect weight loss partner — 100% natural, 100% herbal, by Hakeem Saleem (Asaaz Herbal).\n✔ Reduces body fat  ✔ Supports weight loss  ✔ Keeps you slim & fit\n✔ Boosts metabolism  ✔ Increases energy  ✔ Improves digestion\nFast Smarting Capsule is a powerful blend of natural herbs designed to support weight loss, boost metabolism and improve overall well-being.\nSlimming Qahwa is a natural herbal drink that helps in weight management and supports healthy digestion.\nThe pack includes the golden heart-shaped capsule tin and the kraft qahwa pouch. Premium quality.",
      ur: "وزن کم کرنے کا بہترین ساتھی — 100٪ قدرتی، 100٪ ہربل، حکیم سلیم (اساز ہربل) کی جانب سے۔\n✔ جسم کی چربی کم کرے  ✔ وزن کم کرنے میں مدد  ✔ آپ کو سلم اور فٹ رکھے\n✔ میٹابولزم تیز کرے  ✔ توانائی بڑھائے  ✔ ہاضمہ بہتر بنائے\nفاسٹ سمارٹنگ کیپسول قدرتی جڑی بوٹیوں کا ایک طاقتور مرکب ہے جو وزن کم کرنے، میٹابولزم بڑھانے اور مجموعی صحت بہتر بنانے میں مدد دیتا ہے۔\nسلمنگ قہوہ ایک قدرتی ہربل مشروب ہے جو وزن کو قابو میں رکھنے اور ہاضمہ بہتر بنانے میں مدد کرتا ہے۔\nپیک میں سنہری دل کی شکل کا کیپسول ڈبہ اور قہوے کا پاؤچ شامل ہے۔ پریمیم کوالٹی۔",
      ar: "شريكك المثالي لإنقاص الوزن — طبيعي 100٪ وعشبي 100٪، من الحكيم سليم (أساز هربل).\n✔ يقلل دهون الجسم  ✔ يساعد على إنقاص الوزن  ✔ يحافظ على رشاقتك ولياقتك\n✔ يعزز الأيض  ✔ يزيد الطاقة  ✔ يحسن الهضم\nكبسولة فاست سمارتنغ مزيج قوي من الأعشاب الطبيعية يساعد على إنقاص الوزن وتعزيز الأيض وتحسين الصحة العامة.\nالقهوة العشبية للتنحيف مشروب عشبي طبيعي يساعد في التحكم بالوزن ويدعم الهضم الصحي.\nتحتوي العبوة على علبة الكبسولات الذهبية على شكل قلب وكيس القهوة. جودة ممتازة.",
    },
    ingredients: {
      en: "Capsule: Lac Grains, Bitter Apple, Red Mustard, Fava Bean, Carom Seeds, Lemon Grass, Moringa Drumsticks, Fennel Seed, Cinnamon, Herb of Grace, Mustard Seed.\nQahwa: Lemon Grass, Moringa Drumsticks, Fennel Seed, Cinnamon, Herb of Grace, Mustard Seed, Carom Seeds, Honey.",
      ur: "کیپسول: لاکھ دانہ، اندرائن (کڑوا سیب)، سرخ رائی، باقلا، اجوائن، لیمن گراس، سہانجنا کی پھلیاں، سونف، دارچینی، سداب، رائی۔\nقہوہ: لیمن گراس، سہانجنا کی پھلیاں، سونف، دارچینی، سداب، رائی، اجوائن، شہد۔",
      ar: "الكبسولة: حبوب اللك، الحنظل، الخردل الأحمر، الفول، بذور الكمون الملوكي (النانخة)، عشبة الليمون، أعواد المورينجا، بذور الشمر، القرفة، السذاب، بذور الخردل.\nالقهوة: عشبة الليمون، أعواد المورينجا، بذور الشمر، القرفة، السذاب، بذور الخردل، النانخة، العسل.",
    },
    usage: {
      en: "Capsule: Take 1 capsule in the morning and 1 capsule in the evening with water.\nQahwa: Add 1 teaspoon of qahwa to 360 ml water. Boil for 5 minutes until 240 ml remains. Add honey to taste. Use in the morning and evening.\nKeep at room temperature.",
      ur: "کیپسول: صبح 1 کیپسول اور شام 1 کیپسول پانی کے ساتھ لیں۔\nقہوہ: 360 ملی لیٹر پانی میں 1 چائے کا چمچ قہوہ ڈالیں۔ 5 منٹ ابالیں یہاں تک کہ 240 ملی لیٹر رہ جائے۔ ذائقے کے مطابق شہد ملائیں۔ صبح اور شام استعمال کریں۔\nکمرے کے درجہ حرارت پر رکھیں۔",
      ar: "الكبسولة: تناول كبسولة واحدة صباحًا وكبسولة واحدة مساءً مع الماء.\nالقهوة: أضف ملعقة صغيرة من القهوة إلى 360 مل من الماء. اغلِها لمدة 5 دقائق حتى يتبقى 240 مل. أضف العسل حسب الرغبة. تُستخدم صباحًا ومساءً.\nيُحفظ في درجة حرارة الغرفة.",
    },
    price: 2500,
    compare_price: null,
    images: ["/photos/pack-heart.webp", "/photos/pack-lineup.webp", "/photos/tin-qahwa.webp", "/photos/pouch.webp", "/photos/capsules-closeup.webp", "/photos/qahwa-honey.webp", "/photos/parcel.webp"],
    video_url: null,
    video_start: null,
    video_end: null,
    net_weight: "320 g",
    is_published: true,
    sort: 0,
    featured: true,
    sold_out: false,
    options: [],
    created_at: "2026-12-01T00:00:00Z",
  },
];
