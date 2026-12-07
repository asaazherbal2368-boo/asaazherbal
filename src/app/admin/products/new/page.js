import { requireAdmin } from "@/lib/auth";
import ProductForm from "@/components/admin/ProductForm";

export const metadata = { title: "Add product" };

export default async function NewProduct() {
  await requireAdmin();
  return (
    <div className="grid gap-6">
      <h1 className="text-3xl font-black text-leaf-800">Add product</h1>
      <ProductForm />
    </div>
  );
}
