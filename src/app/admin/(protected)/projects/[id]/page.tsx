import Link from "next/link";
import { notFound } from "next/navigation";
import { projectsRepo } from "@/lib/db";
import { ProjectForm } from "../_form";
import { updateProjectAction } from "../../../actions";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await projectsRepo.getById(id);
  if (!project) notFound();

  const boundAction = updateProjectAction.bind(null, id);

  return (
    <div>
      <Link href="/admin/projects" className="text-sm text-muted hover:text-cream transition-colors">
        ← Zpět na zakázky
      </Link>
      <h1 className="mt-2 font-display text-2xl font-medium">Upravit: {project.title}</h1>
      <div className="mt-6">
        <ProjectForm action={boundAction} initial={project} submitLabel="Uložit změny" />
      </div>
    </div>
  );
}
