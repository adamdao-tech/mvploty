import Link from "next/link";
import { notFound } from "next/navigation";
import { fenceTypesRepo } from "@/lib/db";
import { FenceTypeForm } from "../_form";
import { updateFenceTypeAction } from "../../../actions";

export default async function EditFenceTypePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const fence = await fenceTypesRepo.getById(id);
  if (!fence) notFound();

  const boundAction = updateFenceTypeAction.bind(null, id);

  return (
    <div>
      <Link href="/admin/fence-types" className="text-sm text-muted hover:text-cream transition-colors">
        ← Zpět na ceník
      </Link>
      <h1 className="mt-2 font-display text-2xl font-medium">Upravit: {fence.name}</h1>
      <div className="mt-6">
        <FenceTypeForm action={boundAction} initial={fence} submitLabel="Uložit změny" />
      </div>
    </div>
  );
}
