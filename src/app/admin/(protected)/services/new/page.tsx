import Link from "next/link";
import { ServiceForm } from "../_form";
import { createServiceAction } from "../../../actions";

export default function NewServicePage() {
  return (
    <div>
      <Link href="/admin/services" className="text-sm text-muted hover:text-cream transition-colors">
        ← Zpět na nabídku
      </Link>
      <h1 className="mt-2 font-display text-2xl font-medium">Nová položka nabídky</h1>
      <div className="mt-6">
        <ServiceForm action={createServiceAction} submitLabel="Vytvořit" />
      </div>
    </div>
  );
}
