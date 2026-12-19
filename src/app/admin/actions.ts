"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  fenceTypesRepo,
  projectsRepo,
  servicesRepo,
  settingsRepo,
  inquiriesRepo,
  type FenceCategory,
  type SiteSettings,
} from "@/lib/db";
import { checkPassword, createSession, destroySession, requireAdmin } from "@/lib/auth";
import {
  saveUploadedFile,
  saveUploadedFiles,
  deleteUploadedFile,
  deleteUploadedFiles,
} from "@/lib/uploads";

function revalidatePublic() {
  revalidatePath("/");
  revalidatePath("/plot/[slug]", "page");
  revalidatePath("/reference");
}

// --- Auth ---
export async function loginAction(_prevState: unknown, formData: FormData) {
  const password = String(formData.get("password") || "");
  let ok = false;
  try {
    ok = checkPassword(password);
  } catch {
    return { error: "Server chybně nakonfigurovaný (chybí ADMIN_PASSWORD)." };
  }
  if (!ok) {
    return { error: "Nesprávné heslo." };
  }
  await createSession();
  redirect("/admin");
}

export async function logoutAction() {
  await destroySession();
  redirect("/admin/login");
}

// --- FenceType (ceník) ---
function parseFeatures(raw: string): string[] {
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function createFenceTypeAction(formData: FormData) {
  await requireAdmin();
  const image = await saveUploadedFile(formData.get("imageFile") as File);
  const galleryFiles = (formData.getAll("galleryFiles") as File[]).filter((f) => f && f.size > 0);
  const gallery = await saveUploadedFiles(galleryFiles);

  await fenceTypesRepo.create({
    name: String(formData.get("name") || ""),
    category: String(formData.get("category") || "other") as FenceCategory,
    tagline: String(formData.get("tagline") || ""),
    description: String(formData.get("description") || ""),
    image: image || "",
    gallery,
    schematicUrl: null,
    startingPrice: Number(formData.get("startingPrice") || 0),
    material: String(formData.get("material") || ""),
    height: String(formData.get("height") || ""),
    features: parseFeatures(String(formData.get("features") || "")),
    featured: formData.get("featured") === "on",
    order: Number(formData.get("order") || 0),
  });

  revalidatePublic();
  revalidatePath("/admin/fence-types");
  redirect("/admin/fence-types");
}

export async function updateFenceTypeAction(id: string, formData: FormData) {
  await requireAdmin();
  const existing = await fenceTypesRepo.getById(id);
  if (!existing) redirect("/admin/fence-types");

  const newImage = await saveUploadedFile(formData.get("imageFile") as File);
  const galleryFiles = (formData.getAll("galleryFiles") as File[]).filter((f) => f && f.size > 0);
  const newGalleryImages = await saveUploadedFiles(galleryFiles);

  const keptGallery = formData.getAll("keepGallery").map(String);
  const removedFromGallery = existing!.gallery.filter((g) => !keptGallery.includes(g));
  await deleteUploadedFiles(removedFromGallery);
  if (newImage && existing!.image) await deleteUploadedFile(existing!.image);

  await fenceTypesRepo.update(id, {
    name: String(formData.get("name") || ""),
    category: String(formData.get("category") || "other") as FenceCategory,
    tagline: String(formData.get("tagline") || ""),
    description: String(formData.get("description") || ""),
    image: newImage || existing!.image,
    gallery: [...keptGallery, ...newGalleryImages],
    schematicUrl: existing!.schematicUrl,
    startingPrice: Number(formData.get("startingPrice") || 0),
    material: String(formData.get("material") || ""),
    height: String(formData.get("height") || ""),
    features: parseFeatures(String(formData.get("features") || "")),
    featured: formData.get("featured") === "on",
    order: Number(formData.get("order") || 0),
  });

  revalidatePublic();
  revalidatePath("/admin/fence-types");
  redirect("/admin/fence-types");
}

export async function deleteFenceTypeAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (id) {
    const existing = await fenceTypesRepo.getById(id);
    await fenceTypesRepo.delete(id);
    if (existing) {
      await deleteUploadedFile(existing.image);
      await deleteUploadedFiles(existing.gallery);
    }
  }
  revalidatePublic();
  revalidatePath("/admin/fence-types");
}

// --- Project (zakázka) ---
export async function createProjectAction(formData: FormData) {
  await requireAdmin();
  const photoFiles = (formData.getAll("photoFiles") as File[]).filter((f) => f && f.size > 0);
  const photos = await saveUploadedFiles(photoFiles);

  await projectsRepo.create({
    title: String(formData.get("title") || ""),
    category: String(formData.get("category") || "other") as FenceCategory,
    year: String(formData.get("year") || ""),
    description: String(formData.get("description") || ""),
    location: String(formData.get("location") || ""),
    material: String(formData.get("material") || ""),
    quote: String(formData.get("quote") || ""),
    photos,
    published: formData.get("published") === "on",
    order: Number(formData.get("order") || 0),
  });

  revalidatePublic();
  revalidatePath("/admin/projects");
  redirect("/admin/projects");
}

export async function updateProjectAction(id: string, formData: FormData) {
  await requireAdmin();
  const existing = await projectsRepo.getById(id);
  if (!existing) redirect("/admin/projects");

  const photoFiles = (formData.getAll("photoFiles") as File[]).filter((f) => f && f.size > 0);
  const newPhotos = await saveUploadedFiles(photoFiles);
  const keptPhotos = formData.getAll("keepPhotos").map(String);
  const removedPhotos = existing!.photos.filter((p) => !keptPhotos.includes(p));
  await deleteUploadedFiles(removedPhotos);

  await projectsRepo.update(id, {
    title: String(formData.get("title") || ""),
    category: String(formData.get("category") || "other") as FenceCategory,
    year: String(formData.get("year") || ""),
    description: String(formData.get("description") || ""),
    location: String(formData.get("location") || ""),
    material: String(formData.get("material") || ""),
    quote: String(formData.get("quote") || ""),
    photos: [...keptPhotos, ...newPhotos],
    published: formData.get("published") === "on",
    order: Number(formData.get("order") || 0),
  });

  revalidatePublic();
  revalidatePath("/admin/projects");
  redirect("/admin/projects");
}

export async function deleteProjectAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (id) {
    const existing = await projectsRepo.getById(id);
    await projectsRepo.delete(id);
    if (existing) await deleteUploadedFiles(existing.photos);
  }
  revalidatePublic();
  revalidatePath("/admin/projects");
}

// --- Service (co nabízíme) ---
export async function createServiceAction(formData: FormData) {
  await requireAdmin();
  await servicesRepo.create({
    title: String(formData.get("title") || ""),
    description: String(formData.get("description") || ""),
    order: Number(formData.get("order") || 0),
  });
  revalidatePublic();
  revalidatePath("/admin/services");
  redirect("/admin/services");
}

export async function updateServiceAction(id: string, formData: FormData) {
  await requireAdmin();
  await servicesRepo.update(id, {
    title: String(formData.get("title") || ""),
    description: String(formData.get("description") || ""),
    order: Number(formData.get("order") || 0),
  });
  revalidatePublic();
  revalidatePath("/admin/services");
  redirect("/admin/services");
}

export async function deleteServiceAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (id) await servicesRepo.delete(id);
  revalidatePublic();
  revalidatePath("/admin/services");
}

// --- Nastavení webu (hero, o nás, kroky, kontakt) ---
export async function updateSettingsAction(formData: FormData) {
  await requireAdmin();
  const current = await settingsRepo.get();

  const heroImageUpload = await saveUploadedFile(formData.get("heroImageFile") as File);
  const aboutImageUpload = await saveUploadedFile(formData.get("aboutImageFile") as File);
  if (heroImageUpload && current.heroImage) await deleteUploadedFile(current.heroImage);
  if (aboutImageUpload && current.aboutImage) await deleteUploadedFile(current.aboutImage);

  const steps: SiteSettings["steps"] = [0, 1, 2].map((i) => ({
    title: String(formData.get(`stepTitle${i}`) || ""),
    description: String(formData.get(`stepDescription${i}`) || ""),
  }));

  await settingsRepo.update({
    heroEyebrow: String(formData.get("heroEyebrow") || ""),
    heroTitle: String(formData.get("heroTitle") || ""),
    heroSubtitle: String(formData.get("heroSubtitle") || ""),
    heroImage: heroImageUpload || current.heroImage,
    aboutTitle: String(formData.get("aboutTitle") || ""),
    aboutText: String(formData.get("aboutText") || ""),
    aboutImage: aboutImageUpload || current.aboutImage,
    steps,
    phone: String(formData.get("phone") || ""),
    email: String(formData.get("email") || ""),
    coverageArea: String(formData.get("coverageArea") || ""),
  });

  revalidatePublic();
  revalidatePath("/admin/settings");
  redirect("/admin/settings");
}

// --- Poptávky ---
export async function setInquiryHandledAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const handled = formData.get("handled") === "on";
  if (id) await inquiriesRepo.setHandled(id, handled);
  revalidatePath("/admin/poptavky");
}

export async function deleteInquiryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  if (id) await inquiriesRepo.delete(id);
  revalidatePath("/admin/poptavky");
}
