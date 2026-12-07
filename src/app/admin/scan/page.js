import { requireAdmin } from "@/lib/auth";
import SaleScanner from "@/components/admin/SaleScanner";

export const metadata = { title: "Scan Sale" };

export default async function ScanPage() {
  await requireAdmin();
  return (
    <div className="grid max-w-3xl gap-4">
      <h1 className="text-3xl font-black text-leaf-800">Scan a sale</h1>
      <p className="text-ink/70">Scan the QR sticker on each pack you sell. It is counted as sold right away. The camera stays on for the next pack.</p>
      <SaleScanner />
    </div>
  );
}
