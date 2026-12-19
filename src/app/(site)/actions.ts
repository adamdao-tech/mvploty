"use server";

import { redirect } from "next/navigation";
import { inquiriesRepo } from "@/lib/db";
import { notifyNewInquiry } from "@/lib/mail";

// Ověří token z widgetu "Nejsem robot" u Googlu. Bez nastaveného
// RECAPTCHA_SECRET_KEY (např. lokální vývoj) kontrolu přeskočí.
async function verifyRecaptcha(token: string): Promise<boolean> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;

  try {
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret, response: token }),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export async function createInquiryAction(formData: FormData) {
  const name = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const fenceType = String(formData.get("fenceType") || "").trim();
  const message = String(formData.get("message") || "").trim();

  // Honeypot pole proti spam botům — skryté v CSS, člověk ho nevyplní.
  const honeypot = String(formData.get("company") || "").trim();
  if (honeypot) {
    redirect("/?sent=1#kontakt");
  }

  const captchaToken = String(formData.get("g-recaptcha-response") || "");
  const captchaOk = await verifyRecaptcha(captchaToken);
  if (!captchaOk) {
    redirect("/?error=captcha#kontakt");
  }

  if (!name || !phone || !message) {
    redirect("/?error=1#kontakt");
  }

  await inquiriesRepo.create({ name, phone, email, fenceType, message });
  // E-mail na mvploty@seznam.cz (viz src/lib/mail.ts); poptávka je uložená i když se nepošle.
  await notifyNewInquiry({ name, phone, email, fenceType, message });
  redirect("/?sent=1#kontakt");
}
