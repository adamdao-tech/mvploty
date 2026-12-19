import Link from "next/link";
import { notFound } from "next/navigation";
import { servicesRepo } from "@/lib/db";
import { ServiceForm } from "../_form";
import { updateServiceAction } from "../../../actions";

export default async function EditServicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const service = await servicesRepo.getById(id);
  if (!service) notFound();

  const boundAction = updateServiceAction.bind(null, id);

  return (
    <div>
      <Link href="/admin/services" className="text-sm text-muted hover:text-cream transition-colors">
        ← Zpět na nabídku
      </Link>
      <h1 className="mt-2 font-display text-2xl font-medium">Upravit: {service.title}</h1>
      <div className="mt-6">
        <ServiceForm action={boundAction} initial={service} submitLabel="Uložit změny" />
      </div>
    </div>
  );
}
