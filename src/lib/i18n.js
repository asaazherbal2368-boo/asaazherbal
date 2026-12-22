import { SHOP } from "./i18n-shop";
import { HOME } from "./i18n-home";

export const LOCALES = ["en", "ur", "ar"];
export const DEFAULT_LOCALE = "en";
export const RTL = new Set(["ur", "ar"]);
export const LOCALE_LABELS = { en: "English", ur: "اردو", ar: "العربية" };

export function isLocale(v) {
  return LOCALES.includes(v);
}

/** Pick the right language from a {en, ur, ar} object, falling back to English. */
export function tr(field, locale) {
  if (!field) return "";
  if (typeof field === "string") return field;
  return field[locale] || field.en || "";
}

const en = {
  nav: { home: "Home", products: "Shop", verify: "Verify Product", about: "About", contact: "Contact", account: "My Account", login: "Login", admin: "Admin" },
  hero: {
    badge: "100% Natural & Herbal",
    title: "Fast Smarting Capsules Plus Qahwa",
    subtitle: "Your perfect weight loss partner — a natural herbal formula by Hakeem Saleem.",
    shop: "Shop Now",
    verify: "Verify Your Pack",
  },
  benefits: {
    title: "Fast & Effective Herbal Formula",
    items: ["Reduce Body Fat", "Weight Loss", "Boost Metabolism", "Increase Energy", "Improve Digestion", "Keep You Slim & Fit"],
  },
  trust: ["Pure Herbal", "Safe & Effective", "Better Health", "Premium Quality"],
  products: { title: "Our Products", view: "View Details", none: "Products are coming soon.", contactPrice: "Contact for price" },
  product: {
    ingredients: "Ingredients",
    usage: "Directions for Use",
    order: "Place Order (Cash on Delivery)",
    whatsapp: "Order on WhatsApp",
    netWeight: "Net Weight",
    video: "Watch",
  },
  order: {
    name: "Full name", phone: "Phone number", city: "City", address: "Full address", qty: "Quantity", note: "Note (optional)",
    submit: "Send Order", sending: "Sending…", done: "Thank you! Your order was received. We will call you to confirm.",
  },
  verify: {
    title: "Verify Your Product",
    intro: "Scan the QR code on your pack, or type the code printed under it.",
    scan: "Scan QR Code", stop: "Stop Camera", placeholder: "Enter code, e.g. AZ7K2M9Q4T", check: "Check",
    genuine: "Genuine Asaaz Herbal product",
    firstTime: "This pack is verified for the first time. Thank you for buying an original product!",
    repeated: (n) => `Warning: this code has been checked ${n} times. If you just bought this pack, it may be a copy — please contact us.`,
    notFound: "This code was not found. The product may not be original. Please contact us.",
    invalid: "Please enter a valid code.",
    cameraError: "Could not open the camera. You can type the code instead.",
  },
  account: {
    title: "My Account", orders: "My Orders", verified: "My Verified Products", profile: "Profile", save: "Save", saved: "Saved.",
    logout: "Logout", noOrders: "No orders yet.", noVerified: "No verified products yet.",
  },
  auth: {
    login: "Login", signup: "Create Account", email: "Email", password: "Password", name: "Full name",
    haveAccount: "Already have an account?", noAccount: "New here?", checkEmail: "Check your email to confirm your account, then log in.",
    error: "Email or password is incorrect.",
  },
  footer: { tagline: "Healthy Life… Slimmer You…", nationwide: "Available nationwide", rights: "All rights reserved." },
  about: {
    title: "About Asaaz Herbal",
    body: "Asaaz Herbal is the weight loss center of Hakeem Saleem. Our Fast Smarting Capsules and Slimming Qahwa are made from natural herbs to support weight loss, boost metabolism and improve digestion.",
  },
  contact: { title: "Contact for Order & Inquiry", call: "Call", whatsapp: "WhatsApp" },
  status: { new: "New", confirmed: "Confirmed", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" },
};

const ur = {
  nav: { home: "ہوم", products: "پروڈکٹس", verify: "پروڈکٹ کی تصدیق", about: "ہمارے بارے میں", contact: "رابطہ", account: "میرا اکاؤنٹ", login: "لاگ اِن", admin: "ایڈمن" },
  hero: {
    badge: "100% قدرتی اور ہربل",
    title: "فاسٹ سمارٹنگ کیپسول ساتھ قہوہ",
    subtitle: "وزن میں کمی کے لیے آپ کا بہترین ساتھی — حکیم سلیم کا قدرتی ہربل فارمولا۔",
    shop: "ابھی خریدیں",
    verify: "اپنے پیک کی تصدیق کریں",
  },
  benefits: {
    title: "تیز اور مؤثر ہربل فارمولا",
    items: ["جسم کی چربی کم کریں", "وزن کم کریں", "میٹابولزم بوسٹ کریں", "توانائی میں اضافہ", "ہاضمہ بہتر بنائیں", "سلم اور فٹ رہیں"],
  },
  trust: ["خالص ہربل", "محفوظ اور مؤثر", "بہتر صحت", "پریمیم کوالٹی"],
  products: { title: "ہماری پروڈکٹس", view: "تفصیل دیکھیں", none: "پروڈکٹس جلد آ رہی ہیں۔", contactPrice: "قیمت کے لیے رابطہ کریں" },
  product: {
    ingredients: "اجزاء",
    usage: "استعمال کا طریقہ",
    order: "آرڈر کریں (کیش آن ڈیلیوری)",
    whatsapp: "واٹس ایپ پر آرڈر کریں",
    netWeight: "خالص وزن",
    video: "ویڈیو دیکھیں",
  },
  order: {
    name: "پورا نام", phone: "فون نمبر", city: "شہر", address: "مکمل پتہ", qty: "تعداد", note: "نوٹ (اختیاری)",
    submit: "آرڈر بھیجیں", sending: "بھیجا جا رہا ہے…", done: "شکریہ! آپ کا آرڈر موصول ہو گیا ہے۔ تصدیق کے لیے ہم آپ کو کال کریں گے۔",
  },
  verify: {
    title: "اپنی پروڈکٹ کی تصدیق کریں",
    intro: "اپنے پیک پر موجود کیو آر کوڈ اسکین کریں، یا اس کے نیچے لکھا کوڈ درج کریں۔",
    scan: "کیو آر کوڈ اسکین کریں", stop: "کیمرہ بند کریں", placeholder: "کوڈ درج کریں، مثلاً AZ7K2M9Q4T", check: "چیک کریں",
    genuine: "اصلی آساز ہربل پروڈکٹ",
    firstTime: "اس پیک کی پہلی بار تصدیق ہوئی ہے۔ اصلی پروڈکٹ خریدنے کا شکریہ!",
    repeated: (n) => `خبردار: یہ کوڈ ${n} بار چیک ہو چکا ہے۔ اگر آپ نے یہ پیک ابھی خریدا ہے تو یہ نقلی ہو سکتا ہے — براہ کرم ہم سے رابطہ کریں۔`,
    notFound: "یہ کوڈ نہیں ملا۔ ممکن ہے پروڈکٹ اصلی نہ ہو۔ براہ کرم ہم سے رابطہ کریں۔",
    invalid: "براہ کرم درست کوڈ درج کریں۔",
    cameraError: "کیمرہ نہیں کھل سکا۔ آپ کوڈ لکھ کر بھی چیک کر سکتے ہیں۔",
  },
  account: {
    title: "میرا اکاؤنٹ", orders: "میرے آرڈرز", verified: "میری تصدیق شدہ پروڈکٹس", profile: "پروفائل", save: "محفوظ کریں", saved: "محفوظ ہو گیا۔",
    logout: "لاگ آؤٹ", noOrders: "ابھی کوئی آرڈر نہیں۔", noVerified: "ابھی کوئی تصدیق شدہ پروڈکٹ نہیں۔",
  },
  auth: {
    login: "لاگ اِن", signup: "اکاؤنٹ بنائیں", email: "ای میل", password: "پاس ورڈ", name: "پورا نام",
    haveAccount: "پہلے سے اکاؤنٹ ہے؟", noAccount: "نئے ہیں؟", checkEmail: "اکاؤنٹ کی تصدیق کے لیے اپنی ای میل دیکھیں، پھر لاگ اِن کریں۔",
    error: "ای میل یا پاس ورڈ غلط ہے۔",
  },
  footer: { tagline: "صحت مند زندگی… سلم آپ…", nationwide: "پورے ملک میں دستیاب", rights: "جملہ حقوق محفوظ ہیں۔" },
  about: {
    title: "آساز ہربل کے بارے میں",
    body: "آساز ہربل حکیم سلیم کا ویٹ لاس سینٹر ہے۔ ہمارے فاسٹ سمارٹنگ کیپسول اور سلمنگ قہوہ قدرتی جڑی بوٹیوں سے تیار کیے جاتے ہیں جو وزن کم کرنے، میٹابولزم بڑھانے اور ہاضمہ بہتر بنانے میں مدد دیتے ہیں۔",
  },
  contact: { title: "آرڈر اور معلومات کے لیے رابطہ کریں", call: "کال کریں", whatsapp: "واٹس ایپ" },
  status: { new: "نیا", confirmed: "تصدیق شدہ", shipped: "روانہ", delivered: "پہنچ گیا", cancelled: "منسوخ" },
};

const ar = {
  nav: { home: "الرئيسية", products: "المنتجات", verify: "تحقق من المنتج", about: "من نحن", contact: "اتصل بنا", account: "حسابي", login: "تسجيل الدخول", admin: "الإدارة" },
  hero: {
    badge: "طبيعي وعشبي 100%",
    title: "كبسولات فاست سمارتنغ مع القهوة العشبية",
    subtitle: "شريكك المثالي لإنقاص الوزن — تركيبة عشبية طبيعية من الحكيم سليم.",
    shop: "تسوق الآن",
    verify: "تحقق من عبوتك",
  },
  benefits: {
    title: "تركيبة عشبية سريعة وفعالة",
    items: ["تقليل دهون الجسم", "إنقاص الوزن", "تعزيز الأيض", "زيادة الطاقة", "تحسين الهضم", "الحفاظ على الرشاقة"],
  },
  trust: ["عشبي خالص", "آمن وفعال", "صحة أفضل", "جودة ممتازة"],
  products: { title: "منتجاتنا", view: "عرض التفاصيل", none: "المنتجات قادمة قريبًا.", contactPrice: "تواصل لمعرفة السعر" },
  product: {
    ingredients: "المكونات",
    usage: "طريقة الاستخدام",
    order: "اطلب الآن (الدفع عند الاستلام)",
    whatsapp: "اطلب عبر واتساب",
    netWeight: "الوزن الصافي",
    video: "شاهد",
  },
  order: {
    name: "الاسم الكامل", phone: "رقم الهاتف", city: "المدينة", address: "العنوان الكامل", qty: "الكمية", note: "ملاحظة (اختياري)",
    submit: "إرسال الطلب", sending: "جارٍ الإرسال…", done: "شكرًا لك! تم استلام طلبك وسنتصل بك للتأكيد.",
  },
  verify: {
    title: "تحقق من منتجك",
    intro: "امسح رمز QR الموجود على العبوة، أو اكتب الرمز المطبوع تحته.",
    scan: "مسح رمز QR", stop: "إيقاف الكاميرا", placeholder: "أدخل الرمز، مثل AZ7K2M9Q4T", check: "تحقق",
    genuine: "منتج أصلي من أساز هيربل",
    firstTime: "تم التحقق من هذه العبوة لأول مرة. شكرًا لشرائك منتجًا أصليًا!",
    repeated: (n) => `تحذير: تم فحص هذا الرمز ${n} مرات. إذا اشتريت هذه العبوة للتو فقد تكون مقلدة — يرجى التواصل معنا.`,
    notFound: "لم يتم العثور على هذا الرمز. قد لا يكون المنتج أصليًا. يرجى التواصل معنا.",
    invalid: "يرجى إدخال رمز صحيح.",
    cameraError: "تعذر فتح الكاميرا. يمكنك كتابة الرمز بدلاً من ذلك.",
  },
  account: {
    title: "حسابي", orders: "طلباتي", verified: "منتجاتي المُتحقق منها", profile: "الملف الشخصي", save: "حفظ", saved: "تم الحفظ.",
    logout: "تسجيل الخروج", noOrders: "لا توجد طلبات بعد.", noVerified: "لا توجد منتجات مُتحقق منها بعد.",
  },
  auth: {
    login: "تسجيل الدخول", signup: "إنشاء حساب", email: "البريد الإلكتروني", password: "كلمة المرور", name: "الاسم الكامل",
    haveAccount: "لديك حساب بالفعل؟", noAccount: "جديد هنا؟", checkEmail: "تحقق من بريدك الإلكتروني لتأكيد حسابك، ثم سجّل الدخول.",
    error: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  },
  footer: { tagline: "حياة صحية… رشاقة أكثر…", nationwide: "متوفر في جميع أنحاء البلاد", rights: "جميع الحقوق محفوظة." },
  about: {
    title: "عن أساز هيربل",
    body: "أساز هيربل هو مركز إنقاص الوزن التابع للحكيم سليم. تُصنع كبسولات فاست سمارتنغ والقهوة العشبية للتنحيف من أعشاب طبيعية تساعد على إنقاص الوزن وتعزيز الأيض وتحسين الهضم.",
  },
  contact: { title: "للطلب والاستفسار", call: "اتصال", whatsapp: "واتساب" },
  status: { new: "جديد", confirmed: "مؤكد", shipped: "تم الشحن", delivered: "تم التسليم", cancelled: "ملغي" },
};

export const DICTS = { en: { ...en, ...SHOP.en, ...HOME.en }, ur: { ...ur, ...SHOP.ur, ...HOME.ur }, ar: { ...ar, ...SHOP.ar, ...HOME.ar } };

export function getDict(locale) {
  return DICTS[locale] || en;
}
