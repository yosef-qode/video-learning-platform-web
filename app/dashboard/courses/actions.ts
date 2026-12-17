"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canAccess, requireUser } from "@/lib/auth";
import {
  createCourse,
  createLecture,
  createSection,
  moveLecture,
  moveSection,
  slugTaken,
  updateCourse,
  setLectureFile,
  updateLecture,
  updateSection,
  uploadLectureFile,
} from "@/lib/data";
import type { CourseInput, LectureInput, LectureKind, SectionInput } from "@/lib/data/types";

async function guard(): Promise<void> {
  const user = await requireUser("/dashboard/courses");
  if (!canAccess(user.role, "courses")) redirect("/dashboard");
}

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function whole(formData: FormData, key: string, fallback = 0): number {
  const value = Number.parseInt(text(formData, key), 10);
  return Number.isFinite(value) ? value : fallback;
}

function flag(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function readCourse(formData: FormData): CourseInput {
  return {
    titleAr: text(formData, "titleAr"),
    titleEn: text(formData, "titleEn"),
    subjectId: text(formData, "subjectId"),
    instructorId: text(formData, "instructorId"),
    year: Math.min(7, Math.max(1, whole(formData, "year", 1))),
    levelAr: text(formData, "levelAr"),
    levelEn: text(formData, "levelEn"),
    summaryAr: text(formData, "summaryAr"),
    summaryEn: text(formData, "summaryEn"),
    descriptionAr: text(formData, "descriptionAr"),
    descriptionEn: text(formData, "descriptionEn"),
    priceEgp: Math.max(0, Number(text(formData, "priceEgp")) || 0),
    isFree: flag(formData, "isFree"),
    isPublished: flag(formData, "isPublished"),
  };
}

function readSection(formData: FormData): SectionInput {
  return { titleAr: text(formData, "titleAr"), titleEn: text(formData, "titleEn") };
}

function readLecture(formData: FormData): LectureInput {
  const kind = text(formData, "kind");
  const allowed: LectureKind[] = ["video", "pdf", "exam"];
  return {
    titleAr: text(formData, "titleAr"),
    titleEn: text(formData, "titleEn"),
    kind: allowed.includes(kind as LectureKind) ? (kind as LectureKind) : "video",
    durationMinutes: Math.max(0, whole(formData, "durationMinutes", 0)),
    isPreview: flag(formData, "isPreview"),
    storagePath: text(formData, "storagePath"),
  };
}

function refresh(courseId?: string): void {
  revalidatePath("/dashboard/courses");
  if (courseId) revalidatePath(`/dashboard/courses/${courseId}`);
  revalidatePath("/courses");
  revalidatePath("/");
}

export async function createCourseAction(formData: FormData): Promise<void> {
  await guard();
  const input = readCourse(formData);
  if (!input.titleAr || !input.titleEn || !input.subjectId || !input.instructorId) {
    redirect("/dashboard/courses/new?error=missing");
  }

  const base = slugify(input.titleEn) || slugify(input.titleAr) || "course";
  let slug = base;
  let suffix = 2;
  while (await slugTaken(slug)) {
    slug = `${base}-${suffix}`;
    suffix += 1;
  }

  let id = "";
  try {
    id = await createCourse(input, slug);
  } catch {
    redirect("/dashboard/courses/new?error=failed");
  }

  refresh(id);
  redirect(`/dashboard/courses/${id}?saved=1`);
}

export async function updateCourseAction(formData: FormData): Promise<void> {
  await guard();
  const id = text(formData, "id");
  if (!id) redirect("/dashboard/courses");
  const back = `/dashboard/courses/${id}`;
  const input = readCourse(formData);
  if (!input.titleAr || !input.titleEn || !input.subjectId || !input.instructorId) {
    redirect(`${back}?error=missing`);
  }

  try {
    await updateCourse(id, input);
  } catch {
    redirect(`${back}?error=failed`);
  }

  refresh(id);
  redirect(`${back}?saved=1`);
}

export async function createSectionAction(formData: FormData): Promise<void> {
  await guard();
  const courseId = text(formData, "courseId");
  if (!courseId) redirect("/dashboard/courses");
  const input = readSection(formData);
  if (!input.titleAr) redirect(`/dashboard/courses/${courseId}?error=section_title`);

  try {
    await createSection(courseId, input);
  } catch {
    redirect(`/dashboard/courses/${courseId}?error=failed`);
  }

  refresh(courseId);
  redirect(`/dashboard/courses/${courseId}?saved=1#sections`);
}

export async function updateSectionAction(formData: FormData): Promise<void> {
  await guard();
  const courseId = text(formData, "courseId");
  const id = text(formData, "id");
  if (!courseId || !id) redirect("/dashboard/courses");
  const input = readSection(formData);
  if (!input.titleAr) redirect(`/dashboard/courses/${courseId}?error=section_title`);

  try {
    await updateSection(id, input);
  } catch {
    redirect(`/dashboard/courses/${courseId}?error=failed`);
  }

  refresh(courseId);
  redirect(`/dashboard/courses/${courseId}?saved=1#sections`);
}

export async function moveSectionAction(formData: FormData): Promise<void> {
  await guard();
  const courseId = text(formData, "courseId");
  const id = text(formData, "id");
  if (!courseId || !id) redirect("/dashboard/courses");
  const direction = text(formData, "direction") === "-1" ? -1 : 1;

  try {
    await moveSection(id, courseId, direction);
  } catch {
    redirect(`/dashboard/courses/${courseId}?error=failed#sections`);
  }

  refresh(courseId);
  redirect(`/dashboard/courses/${courseId}?saved=1#sections`);
}

export async function createLectureAction(formData: FormData): Promise<void> {
  await guard();
  const courseId = text(formData, "courseId");
  const sectionId = text(formData, "sectionId");
  if (!courseId || !sectionId) redirect("/dashboard/courses");
  const input = readLecture(formData);
  if (!input.titleAr) redirect(`/dashboard/courses/${courseId}?error=lecture_title#sections`);

  try {
    await createLecture(sectionId, input);
  } catch {
    redirect(`/dashboard/courses/${courseId}?error=failed#sections`);
  }

  refresh(courseId);
  redirect(`/dashboard/courses/${courseId}?saved=1#sections`);
}

const MAX_FILE_BYTES = 50 * 1024 * 1024;

export async function uploadLectureFileAction(formData: FormData): Promise<void> {
  await guard();
  const courseId = text(formData, "courseId");
  const lectureId = text(formData, "lectureId");
  if (!courseId || !lectureId) redirect("/dashboard/courses");
  const back = `/dashboard/courses/${courseId}?saved=1#sections`;
  const fail = (reason: string) => redirect(`/dashboard/courses/${courseId}?error=${reason}#sections`);

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) fail("file_missing");
  const upload = file as File;
  if (upload.size > MAX_FILE_BYTES) fail("file_too_big");
  if (upload.type !== "application/pdf" && !upload.name.toLowerCase().endsWith(".pdf")) fail("file_type");

  let stored: { path: string; name: string; size: number };
  try {
    stored = await uploadLectureFile(courseId, lectureId, upload);
    await setLectureFile(lectureId, stored);
  } catch {
    fail("upload_failed");
    return;
  }

  refresh(courseId);
  redirect(back);
}

export async function removeLectureFileAction(formData: FormData): Promise<void> {
  await guard();
  const courseId = text(formData, "courseId");
  const lectureId = text(formData, "lectureId");
  if (!courseId || !lectureId) redirect("/dashboard/courses");
  try {
    await setLectureFile(lectureId, null);
  } catch {
    redirect(`/dashboard/courses/${courseId}?error=failed#sections`);
  }
  refresh(courseId);
  redirect(`/dashboard/courses/${courseId}?saved=1#sections`);
}

export async function updateLectureAction(formData: FormData): Promise<void> {
  await guard();
  const courseId = text(formData, "courseId");
  const id = text(formData, "id");
  if (!courseId || !id) redirect("/dashboard/courses");
  const input = readLecture(formData);
  if (!input.titleAr) redirect(`/dashboard/courses/${courseId}?error=lecture_title#sections`);

  try {
    await updateLecture(id, input);
  } catch {
    redirect(`/dashboard/courses/${courseId}?error=failed#sections`);
  }

  refresh(courseId);
  redirect(`/dashboard/courses/${courseId}?saved=1#sections`);
}

export async function moveLectureAction(formData: FormData): Promise<void> {
  await guard();
  const courseId = text(formData, "courseId");
  const sectionId = text(formData, "sectionId");
  const id = text(formData, "id");
  if (!courseId || !sectionId || !id) redirect("/dashboard/courses");
  const direction = text(formData, "direction") === "-1" ? -1 : 1;

  try {
    await moveLecture(id, sectionId, direction);
  } catch {
    redirect(`/dashboard/courses/${courseId}?error=failed#sections`);
  }

  refresh(courseId);
  redirect(`/dashboard/courses/${courseId}?saved=1#sections`);
}
