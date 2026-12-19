import Link from "next/link";
import { FenceTypeForm } from "../_form";
import { createFenceTypeAction } from "../../../actions";

export default function NewFenceTypePage() {
  return (
    <div>
      <Link href="/admin/fence-types" className="text-sm text-muted hover:text-cream transition-colors">
        ← Zpět na ceník
      </Link>
      <h1 className="mt-2 font-display text-2xl font-medium">Nový typ plotu</h1>
      <div className="mt-6">
        <FenceTypeForm action={createFenceTypeAction} submitLabel="Vytvořit" />
      </div>
    </div>
  );
}
