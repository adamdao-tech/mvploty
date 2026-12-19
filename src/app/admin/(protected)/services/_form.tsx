import type { Service } from "@/lib/db";

export function ServiceForm({
  action,
  initial,
  submitLabel,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  action: (formData: FormData) => any;
  initial?: Service;
  submitLabel: string;
}) {
  return (
    <form action={action} className="flex flex-col gap-5 max-w-2xl">
      <label className="text-sm font-medium">
        Název
        <input
          name="title"
          required
          defaultValue={initial?.title}
          className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
        />
      </label>

      <label className="text-sm font-medium">
        Popis
        <textarea
          name="description"
          rows={3}
          defaultValue={initial?.description}
          className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
        />
      </label>

      <label className="text-sm font-medium max-w-xs">
        Pořadí (menší = dřív)
        <input
          type="number"
          name="order"
          defaultValue={initial?.order ?? 0}
          className="mt-1 w-full rounded-lg border border-line bg-panel px-3 py-2 text-sm text-cream focus:outline-none focus:border-accent"
        />
      </label>

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-ink hover:bg-accent-hover"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
