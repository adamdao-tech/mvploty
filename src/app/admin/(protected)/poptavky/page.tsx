import { inquiriesRepo } from "@/lib/db";
import { setInquiryHandledAction, deleteInquiryAction } from "../../actions";

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("cs-CZ", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function AdminInquiriesPage() {
  const items = await inquiriesRepo.list();

  return (
    <div>
      <h1 className="font-display text-2xl font-medium">Poptávky</h1>
      <p className="mt-1 text-muted">Zprávy odeslané z poptávkového formuláře na webu.</p>

      <div className="mt-6 flex flex-col gap-3">
        {items.map((inq) => (
          <div
            key={inq.id}
            className={`rounded-xl border p-5 ${
              inq.handled ? "border-line bg-panel/50 opacity-70" : "border-accent/40 bg-panel"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="font-medium">
                  {inq.name}
                  {inq.fenceType && (
                    <span className="ml-2 text-xs uppercase tracking-widest text-accent">
                      {inq.fenceType}
                    </span>
                  )}
                </div>
                <div className="mt-1 text-sm text-muted">
                  {inq.phone}
                  {inq.email && ` · ${inq.email}`}
                </div>
              </div>
              <span className="text-xs text-muted shrink-0">{formatDate(inq.createdAt)}</span>
            </div>

            <p className="mt-3 text-sm text-cream/85 whitespace-pre-wrap">{inq.message}</p>

            <div className="mt-4 flex items-center gap-3">
              <form action={setInquiryHandledAction}>
                <input type="hidden" name="id" value={inq.id} />
                <input type="hidden" name="handled" value={inq.handled ? "" : "on"} />
                <button
                  type="submit"
                  className="rounded-lg border border-line px-3 py-1.5 text-xs hover:bg-panel-hover"
                >
                  {inq.handled ? "Označit jako nevyřízené" : "Označit jako vyřízené"}
                </button>
              </form>
              <form action={deleteInquiryAction}>
                <input type="hidden" name="id" value={inq.id} />
                <button
                  type="submit"
                  className="rounded-lg border border-red-900/50 px-3 py-1.5 text-xs text-red-400 hover:bg-red-950/30"
                >
                  Smazat
                </button>
              </form>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <p className="text-muted text-sm">Zatím žádné poptávky.</p>
        )}
      </div>
    </div>
  );
}
