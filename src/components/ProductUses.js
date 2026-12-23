// What a product is used for and its course, in English and Urdu side by side (in every site language).
// Kept to "used for / supports" wording: it must never promise a result or claim to treat a disease.
const USES = {
  "fast-smarting-capsules-plus-qahwa": {
    en: {
      title: "What it is used for",
      list: ["Weight loss", "Belly and hip fat", "Constipation and gas", "Supports healthy liver function", "Supports healthy cholesterol levels"],
      courseTitle: "Course",
      course: [["Morning, noon and evening", "1 month"], ["Morning and evening", "1.5 months"], ["Once a day, after lunch", "3 months"]],
      note: "Always take it after meals.",
      care: "Results differ from person to person. This is a herbal product, not a treatment for a disease. If you have fatty liver, high cholesterol or take medicine, keep to your doctor's advice. Not for use in pregnancy or while breastfeeding.",
    },
    ur: {
      title: "کن چیزوں کے لیے استعمال ہوتا ہے",
      list: ["موٹاپا اور وزن کم کرنے کے لیے", "پیٹ اور کولہوں کی چربی", "قبض اور گیس", "جگر کی اچھی صحت میں مددگار", "کولیسٹرول کو متوازن رکھنے میں مددگار"],
      courseTitle: "کورس",
      course: [["صبح، دوپہر، شام", "1 مہینہ"], ["صبح، شام", "ڈیڑھ مہینہ"], ["روزانہ ایک بار، دوپہر کے کھانے کے بعد", "3 مہینے"]],
      note: "ہمیشہ کھانے کے بعد استعمال کریں۔",
      care: "نتائج ہر شخص میں مختلف ہو سکتے ہیں۔ یہ ہربل پروڈکٹ ہے، کسی بیماری کا علاج نہیں۔ فیٹی لیور، ہائی کولیسٹرول یا کوئی دوا چل رہی ہو تو اپنے ڈاکٹر کے مشورے پر عمل کریں۔ حمل اور دودھ پلانے کے دوران استعمال نہ کریں۔",
    },
  },
};

function Side({ lang, d }) {
  const ur = lang === "ur";
  return (
    <div lang={lang} dir={ur ? "rtl" : "ltr"} className={ur ? "font-urdu text-right leading-[2.2]" : "text-left"} style={ur ? undefined : { fontFamily: "var(--font-sans)" }}>
      <h2 className="text-2xl font-bold text-leaf-800">{d.title}</h2>
      <ul className="mt-4 grid gap-2 text-lg">
        {d.list.map((x) => (
          <li key={x} className="flex gap-3"><span aria-hidden="true" className="font-sans font-bold text-leaf-600">✓</span> {x}</li>
        ))}
      </ul>
      <h3 className="mt-7 text-xl font-bold text-leaf-800">{d.courseTitle}</h3>
      <dl className="mt-2 divide-y divide-kraft-200 border-y border-kraft-200">
        {d.course.map(([how, time]) => (
          <div key={how} className="flex items-center justify-between gap-4 py-3">
            <dt>{how}</dt>
            <dd className="shrink-0 font-bold text-leaf-700">{time}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 font-bold text-gold-800">{d.note}</p>
      <p className="mt-3 text-sm text-ink/70">{d.care}</p>
    </div>
  );
}

export default function ProductUses({ slug, className = "" }) {
  const d = USES[slug];
  if (!d) return null;
  return (
    <section className={`mx-auto max-w-7xl px-4 sm:px-6 ${className}`}>
      <div className="card grid gap-10 p-6 sm:p-8 md:grid-cols-2 md:gap-14" dir="ltr">
        <Side lang="en" d={d.en} />
        <Side lang="ur" d={d.ur} />
      </div>
    </section>
  );
}
