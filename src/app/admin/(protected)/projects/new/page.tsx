import Link from "next/link";
import { ProjectForm } from "../_form";
import { createProjectAction } from "../../../actions";

export default function NewProjectPage() {
  return (
    <div>
      <Link href="/admin/projects" className="text-sm text-muted hover:text-cream transition-colors">
        ← Zpět na zakázky
      </Link>
      <h1 className="mt-2 font-display text-2xl font-medium">Nová zakázka</h1>
      <div className="mt-6">
        <ProjectForm action={createProjectAction} submitLabel="Vytvořit" />
      </div>
    </div>
  );
}
