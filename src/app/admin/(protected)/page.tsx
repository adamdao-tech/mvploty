import Link from "next/link";
import { fenceTypesRepo, projectsRepo, servicesRepo, inquiriesRepo } from "@/lib/db";

export default async function AdminDashboard() {
  const fenceCount = (await fenceTypesRepo.list()).length;
  const projectCount = (await projectsRepo.list()).length;
  const serviceCount = (await servicesRepo.list()).length;
  const inquiries = await inquiriesRepo.list();
  const newInquiries = inquiries.filter((i) => !i.handled).length;

  const cards = [
    { href: "/admin/fence-types", label: "Typy plotů v ceníku", count: fenceCount },
    { href: "/admin/projects", label: "Zakázky / reference", count: projectCount },
    { href: "/admin/services", label: "Položky nabídky", count: serviceCount },
    { href: "/admin/poptavky", label: "Nevyřízené poptávky", count: newInquiries },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-medium">Přehled</h1>
      <p className="mt-1 text-muted">
        Odsud spravuješ obsah webu — změny se hned projeví na veřejných stránkách.
      </p>

      <div className="mt-8 grid sm:grid-cols-2 gap-4">
        {cards.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="rounded-2xl border border-line bg-panel p-6 hover:border-accent/50 transition-colors"
          >
            <div className="font-display text-3xl">{c.count}</div>
            <div className="mt-1 text-sm text-muted">{c.label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
