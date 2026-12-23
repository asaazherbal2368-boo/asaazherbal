import { Hanken_Grotesk, Marcellus, Noto_Naskh_Arabic, Noto_Nastaliq_Urdu } from "next/font/google";

const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--nf-body" });
const display = Marcellus({ subsets: ["latin"], weight: "400", variable: "--nf-display" });
// Big files: the browser fetches them only on pages that show Urdu or Arabic text.
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "700"], variable: "--nf-urdu", preload: false });
const arabic = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: ["400", "700"], variable: "--nf-arabic", preload: false });

export const fontVars = `${body.variable} ${display.variable} ${urdu.variable} ${arabic.variable}`;
