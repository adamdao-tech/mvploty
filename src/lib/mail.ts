import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Upozornění na novou poptávku e-mailem přes SMTP Seznamu.
//
// Secrets v Cloudflare (Workers & Pages → mvploty → Settings → Variables and Secrets):
//   SMTP_USER   celá adresa schránky, ze které se odesílá (např. mvploty@seznam.cz)
//   SMTP_PASS   heslo ke schránce, při dvoufázovém ověření "heslo pro aplikace"
//   NOTIFY_TO   (volitelné) kam poptávky chodí; výchozí je SMTP_USER
//   SMTP_HOST / SMTP_PORT  (volitelné) jiný server; výchozí smtp.seznam.cz:465 (SSL)
//
// Bez SMTP_USER/SMTP_PASS se nic neodesílá a poptávka se jen uloží do databáze.
// Chyba při odesílání nikdy nezabrání uložení poptávky.

const DEFAULT_SMTP_HOST = "smtp.seznam.cz";
const DEFAULT_SMTP_PORT = 465;

export interface InquiryMail {
  name: string;
  phone: string;
  email: string;
  fenceType: string;
  message: string;
}

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Do hlaviček (předmět, jméno) nesmí projít konec řádku.
function oneLine(s: string): string {
  return s.replace(/[\r\n]+/g, " ").trim();
}

function buildBodies(inq: InquiryMail) {
  const rows: [string, string][] = [
    ["Jméno", inq.name],
    ["Telefon", inq.phone],
    ["E-mail", inq.email || "—"],
    ["Druh plotu", inq.fenceType || "—"],
  ];

  const text =
    rows.map(([k, v]) => `${k}: ${v}`).join("\n") +
    `\n\nZpráva:\n${inq.message}\n\n— Odesláno z webu MV Ploty. Poptávka je i v administraci v sekci Poptávky.`;

  const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;font-size:15px;color:#111">
<h2 style="margin:0 0 12px">Nová poptávka z webu</h2>
<table cellpadding="6" style="border-collapse:collapse">
${rows
  .map(
    ([k, v]) =>
      `<tr><td style="color:#666;padding-right:16px">${k}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`
  )
  .join("\n")}
</table>
<p style="margin:16px 0 4px;color:#666">Zpráva:</p>
<div style="white-space:pre-wrap;border-left:3px solid #ccc;padding-left:12px">${escapeHtml(inq.message)}</div>
<p style="margin-top:24px;color:#999;font-size:12px">Odesláno z webu MV Ploty. Poptávka je i v administraci v sekci Poptávky.</p>
</body></html>`;

  return { text, html };
}

async function sendNow(inq: InquiryMail, env: Record<string, unknown>): Promise<void> {
  const user = typeof env.SMTP_USER === "string" ? env.SMTP_USER.trim() : "";
  const pass = typeof env.SMTP_PASS === "string" ? env.SMTP_PASS : "";
  const to = (typeof env.NOTIFY_TO === "string" && env.NOTIFY_TO.trim()) || user;
  const host = (typeof env.SMTP_HOST === "string" && env.SMTP_HOST.trim()) || DEFAULT_SMTP_HOST;
  const port = Number(env.SMTP_PORT) || DEFAULT_SMTP_PORT;

  if (!user || !pass) {
    console.info("mail: SMTP_USER/SMTP_PASS nejsou nastavené, upozornění se neposílá.");
    return;
  }

  // `webpackIgnore`: Turbopack by `cloudflare:sockets` (jen v runtime Workeru) přeložil na require(),
  // které ve Workeru nefunguje. Takhle knihovnu (ESM build) zabalí až OpenNext/esbuild
  // a `cloudflare:sockets` nechá jako běžný import, který workerd zná.
  const { WorkerMailer } = await import(/* webpackIgnore: true */ "worker-mailer/dist/index.mjs");
  const { text, html } = buildBodies(inq);
  const replyTo = EMAIL_RE.test(inq.email) ? { name: oneLine(inq.name), email: inq.email } : undefined;

  await WorkerMailer.send(
    {
      host,
      port,
      secure: port === 465, // 465 = SSL; jiné porty (587) přejdou na STARTTLS
      credentials: { username: user, password: pass },
      authType: ["plain", "login"],
      name: "mvploty.workers.dev",
      socketTimeoutMs: 15000,
      responseTimeoutMs: 15000,
    },
    {
      from: { name: "Web MV Ploty", email: user },
      to,
      reply: replyTo,
      subject: oneLine(`Nová poptávka: ${inq.name}${inq.fenceType ? ` – ${inq.fenceType}` : ""}`),
      text,
      html,
    }
  );
  console.info(`mail: upozornění na poptávku odesláno na ${to}.`);
}

// Spustí odeslání na pozadí (ctx.waitUntil), takže zákazník nečeká na SMTP.
export async function notifyNewInquiry(inq: InquiryMail): Promise<void> {
  try {
    const { env, ctx } = await getCloudflareContext({ async: true });
    const job = sendNow(inq, env as unknown as Record<string, unknown>).catch((err) =>
      console.error("mail: odeslání upozornění selhalo:", err)
    );
    if (ctx?.waitUntil) ctx.waitUntil(job);
    else await job;
  } catch (err) {
    console.error("mail: upozornění se nepodařilo připravit:", err);
  }
}
