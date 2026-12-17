import { promises as fs } from "node:fs";
import path from "node:path";
import { hashPassword } from "@/lib/password";
import { buildSeed, DEMO_PASSWORD, type LocalUser, type Store } from "./seed";
import type {
  ContactMessage,
  Course,
  CourseSummary,
  CourseWithDetails,
  Instructor,
  Plan,
  Student,
  StudentSubscription,
  Subject,
  Subscription,
  Role,
  TeamMember,
  CourseInput,
  SectionInput,
  LectureInput,
} from "./types";

const STORE_FILE = path.join(process.cwd(), ".data", "store.json");
const SEED_PASSWORD_HASH = hashPassword(DEMO_PASSWORD, "minhaj-demo-salt");

let writeQueue: Promise<unknown> = Promise.resolve();

async function readStore(): Promise<Store> {
  try {
    const raw = await fs.readFile(STORE_FILE, "utf8");
    return JSON.parse(raw) as Store;
  } catch {
    const seeded = buildSeed(SEED_PASSWORD_HASH);
    await writeStore(seeded);
    return seeded;
  }
}

async function writeStore(store: Store): Promise<void> {
  await fs.mkdir(path.dirname(STORE_FILE), { recursive: true });
  await fs.writeFile(STORE_FILE, JSON.stringify(store, null, 2), "utf8");
}

function updateStore<T>(mutate: (store: Store) => T | Promise<T>): Promise<T> {
  const run = writeQueue.then(async () => {
    const store = await readStore();
    const result = await mutate(store);
    await writeStore(store);
    return result;
  });
  writeQueue = run.catch(() => undefined);
  return run;
}

export async function localSubjects(): Promise<Subject[]> {
  return (await readStore()).subjects;
}

export async function localInstructors(): Promise<Instructor[]> {
  return (await readStore()).instructors;
}

export async function localCourses(): Promise<Course[]> {
  return (await readStore()).courses;
}

export async function localPlans(): Promise<Plan[]> {
  return (await readStore()).plans;
}

export async function localCourse(slug: string): Promise<CourseWithDetails | null> {
  const store = await readStore();
  const course = store.courses.find((item) => item.slug === slug);
  if (!course) return null;
  const subject = store.subjects.find((item) => item.id === course.subjectId);
  const instructor = store.instructors.find((item) => item.id === course.instructorId);
  if (!subject || !instructor) return null;
  const sections = store.sections
    .filter((section) => section.courseId === course.id)
    .sort((a, b) => a.position - b.position)
    .map((section) => ({
      ...section,
      lectures: store.lectures
        .filter((lecture) => lecture.sectionId === section.id)
        .sort((a, b) => a.position - b.position),
    }));
  const lectureCount = sections.reduce((total, section) => total + section.lectures.length, 0);
  const totalMinutes = sections.reduce(
    (total, section) => total + section.lectures.reduce((sum, lecture) => sum + lecture.durationMinutes, 0),
    0,
  );
  return { course, subject, instructor, sections, lectureCount, totalMinutes };
}

export async function localCourseSummaries(): Promise<CourseSummary[]> {
  const store = await readStore();
  return store.courses.map((course) => {
    const subject = store.subjects.find((item) => item.id === course.subjectId);
    const instructor = store.instructors.find((item) => item.id === course.instructorId);
    const sectionIds = store.sections.filter((section) => section.courseId === course.id).map((section) => section.id);
    const lectures = store.lectures.filter((lecture) => sectionIds.includes(lecture.sectionId));
    return {
      course,
      subject: subject ?? { id: "", slug: "", nameAr: "", nameEn: "", year: course.year },
      instructor: instructor ?? { id: "", nameAr: "", nameEn: "", titleAr: "", titleEn: "", bioAr: "", bioEn: "" },
      lectureCount: lectures.length,
      totalMinutes: lectures.reduce((total, lecture) => total + lecture.durationMinutes, 0),
    };
  });
}

export async function localTextOverrides(): Promise<Record<string, { ar: string; en: string }>> {
  return (await readStore()).textOverrides;
}

export async function localSaveText(key: string, value: { ar: string; en: string } | null): Promise<void> {
  await updateStore((store) => {
    if (value === null) delete store.textOverrides[key];
    else store.textOverrides[key] = value;
  });
}

export async function localCreateMessage(
  message: Omit<ContactMessage, "id" | "createdAt" | "status">,
): Promise<void> {
  await updateStore((store) => {
    const createdAt = new Date().toISOString().slice(0, 10);
    store.messages.unshift({
      ...message,
      id: `msg_${Date.now()}`,
      createdAt,
      status: "new",
    });
  });
}

export async function localMessages(): Promise<ContactMessage[]> {
  return (await readStore()).messages;
}

function currentLocalSubscription(subscriptions: Subscription[], email: string): StudentSubscription | null {
  const today = new Date().toISOString().slice(0, 10);
  const mine = subscriptions
    .filter((item) => item.studentEmail.toLowerCase() === email.toLowerCase())
    .map((item) => ({
      planSlug: item.planSlug,
      subjectId: item.subjectId ?? null,
      startedAt: item.startedAt,
      expiresAt: item.expiresAt,
      status: item.status === "active" && item.expiresAt < today ? ("expired" as const) : item.status,
    }))
    .sort((a, b) => b.expiresAt.localeCompare(a.expiresAt));
  return mine.find((item) => item.status === "active") ?? mine[0] ?? null;
}

export async function localStudents(): Promise<Student[]> {
  const store = await readStore();
  const students = new Map<string, Student>();
  const add = (email: string, student: Student) => {
    const key = email.toLowerCase();
    if (!key || students.has(key)) return;
    const subscription = currentLocalSubscription(store.subscriptions, key);
    students.set(key, {
      ...student,
      subscription,
      planSlug: subscription?.status === "active" ? subscription.planSlug : null,
      status: subscription?.status === "active" ? "active" : "pending",
    });
  };
  for (const user of store.users) {
    if (user.role !== "student") continue;
    add(user.email, {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: "",
      createdAt: "",
      planSlug: null,
      status: "pending",
    });
  }
  for (const student of store.students) add(student.email, student);
  return [...students.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/// Mirrors the database guard: only the owner and support may change a subscription.
function requireSubscriptionStaff(store: Store, actorId: string) {
  const actor = store.users.find((user) => user.id === actorId);
  if (!actor || (actor.role !== "owner" && actor.role !== "support")) throw new Error("staff_only");
}

function activeLocalSubscription(store: Store, email: string): Subscription | undefined {
  const key = email.toLowerCase();
  return store.subscriptions
    .filter((item) => item.studentEmail.toLowerCase() === key && item.status === "active")
    .sort((a, b) => b.expiresAt.localeCompare(a.expiresAt))[0];
}

export async function localActivateSubscription(
  actorId: string,
  email: string,
  planSlug: string,
  expiresOn: string | null,
  subjectId: string | null,
): Promise<void> {
  await updateStore((store) => {
    requireSubscriptionStaff(store, actorId);
    const plan = store.plans.find((item) => item.slug === planSlug);
    if (!plan) throw new Error("unknown_plan");
    if (plan.slug === "subject") {
      if (!subjectId) throw new Error("subject_required");
      if (!store.subjects.some((item) => item.id === subjectId)) throw new Error("unknown_subject");
    }
    const key = email.trim().toLowerCase();
    if (!key) throw new Error("invalid_email");
    const expiresAt =
      expiresOn ?? new Date(Date.now() + 1000 * 60 * 60 * 24 * 182).toISOString().slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    if (expiresAt < today) throw new Error("expiry_in_past");

    for (const item of store.subscriptions) {
      if (item.studentEmail.toLowerCase() === key && item.status === "active") item.status = "expired";
    }
    store.subscriptions.unshift({
      id: `subr_${Date.now()}`,
      studentEmail: key,
      planSlug: plan.slug,
      subjectId: plan.slug === "subject" ? subjectId : null,
      startedAt: today,
      expiresAt,
      status: "active",
    });

    const student = store.students.find((item) => item.email.toLowerCase() === key);
    const user = store.users.find((item) => item.email.toLowerCase() === key);
    if (student) {
      student.planSlug = plan.slug;
      student.status = "active";
      if (!student.name) student.name = user?.name ?? key.split("@")[0];
    } else {
      store.students.push({
        id: `stu_${Date.now()}`,
        name: user?.name ?? key.split("@")[0],
        email: key,
        phone: "",
        planSlug: plan.slug,
        status: "active",
        createdAt: today,
      });
    }
  });
}

export async function localExtendSubscription(actorId: string, email: string, days: number): Promise<void> {
  await updateStore((store) => {
    requireSubscriptionStaff(store, actorId);
    if (!Number.isFinite(days) || days < 1 || days > 1095) throw new Error("invalid_days");
    const active = activeLocalSubscription(store, email);
    if (!active) throw new Error("no_active_subscription");
    const today = new Date().toISOString().slice(0, 10);
    const base = active.expiresAt < today ? today : active.expiresAt;
    const next = new Date(`${base}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + days);
    active.expiresAt = next.toISOString().slice(0, 10);
    const student = store.students.find((item) => item.email.toLowerCase() === email.toLowerCase());
    if (student) {
      student.planSlug = active.planSlug;
      student.status = "active";
    }
  });
}

export async function localSetSubscriptionExpiry(actorId: string, email: string, expiresOn: string): Promise<void> {
  await updateStore((store) => {
    requireSubscriptionStaff(store, actorId);
    const today = new Date().toISOString().slice(0, 10);
    if (!expiresOn || expiresOn < today) throw new Error("expiry_in_past");
    const active = activeLocalSubscription(store, email);
    if (!active) throw new Error("no_active_subscription");
    active.expiresAt = expiresOn;
  });
}

export async function localCancelSubscription(actorId: string, email: string): Promise<void> {
  await updateStore((store) => {
    requireSubscriptionStaff(store, actorId);
    const active = activeLocalSubscription(store, email);
    if (!active) throw new Error("no_active_subscription");
    const today = new Date().toISOString().slice(0, 10);
    active.status = "expired";
    if (active.expiresAt > today) active.expiresAt = today;
    const student = store.students.find((item) => item.email.toLowerCase() === email.toLowerCase());
    if (student) {
      student.planSlug = null;
      student.status = "pending";
    }
  });
}

export async function localSubscriptions(): Promise<Subscription[]> {
  return (await readStore()).subscriptions;
}

export async function localUserByEmail(email: string): Promise<LocalUser | null> {
  const store = await readStore();
  return store.users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function localCreateStudent(name: string, email: string, passwordHash: string): Promise<LocalUser> {
  return updateStore((store) => {
    if (store.users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("EMAIL_TAKEN");
    }
    const user: LocalUser = {
      id: `usr_${Date.now()}`,
      name,
      email,
      role: "student",
      passwordHash,
    };
    store.users.push(user);
    store.students.push({
      id: `stu_${Date.now()}`,
      name,
      email,
      phone: "",
      createdAt: new Date().toISOString().slice(0, 10),
      planSlug: null,
      status: "pending",
    });
    return user;
  });
}

export async function localTeamMembers(): Promise<TeamMember[]> {
  const store = await readStore();
  return store.users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }));
}

export async function localSetMemberRole(id: string, role: Role): Promise<void> {
  await updateStore((store) => {
    const user = store.users.find((item) => item.id === id);
    if (!user) throw new Error("profile_not_found");
    if (user.role === role) return;
    if (user.role === "owner" && store.users.filter((item) => item.role === "owner").length <= 1) {
      throw new Error("last_owner");
    }
    user.role = role;
  });
}

function courseFromInput(input: CourseInput, id: string, slug: string): Course {
  return {
    id,
    slug,
    subjectId: input.subjectId,
    instructorId: input.instructorId,
    titleAr: input.titleAr,
    titleEn: input.titleEn,
    year: input.year,
    levelAr: input.levelAr,
    levelEn: input.levelEn,
    summaryAr: input.summaryAr,
    summaryEn: input.summaryEn,
    descriptionAr: input.descriptionAr,
    descriptionEn: input.descriptionEn,
    priceEgp: input.priceEgp,
    isFree: input.isFree,
    isPublished: input.isPublished,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}

function localId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}${Math.floor(Math.random() * 46656).toString(36)}`;
}

export async function localAdminCourseSummaries(): Promise<CourseSummary[]> {
  return localCourseSummaries();
}

export async function localAdminCourse(id: string): Promise<CourseWithDetails | null> {
  const store = await readStore();
  const course = store.courses.find((item) => item.id === id);
  if (!course) return null;
  const subject = store.subjects.find((item) => item.id === course.subjectId);
  const instructor = store.instructors.find((item) => item.id === course.instructorId);
  if (!subject || !instructor) return null;
  const sections = store.sections
    .filter((section) => section.courseId === course.id)
    .sort((a, b) => a.position - b.position)
    .map((section) => ({
      ...section,
      lectures: store.lectures
        .filter((lecture) => lecture.sectionId === section.id)
        .sort((a, b) => a.position - b.position),
    }));
  return {
    course,
    subject,
    instructor,
    sections,
    lectureCount: sections.reduce((total, section) => total + section.lectures.length, 0),
    totalMinutes: sections.reduce(
      (total, section) => total + section.lectures.reduce((sum, lecture) => sum + lecture.durationMinutes, 0),
      0,
    ),
  };
}

export async function localSlugTaken(slug: string): Promise<boolean> {
  return (await readStore()).courses.some((course) => course.slug === slug);
}

export async function localCreateCourse(input: CourseInput, slug: string): Promise<string> {
  return updateStore((store) => {
    const id = localId("crs");
    store.courses.push(courseFromInput(input, id, slug));
    return id;
  });
}

export async function localUpdateCourse(id: string, input: CourseInput): Promise<void> {
  await updateStore((store) => {
    const index = store.courses.findIndex((course) => course.id === id);
    if (index < 0) throw new Error("course_not_found");
    store.courses[index] = courseFromInput(input, id, store.courses[index].slug);
  });
}

export async function localCreateSection(courseId: string, input: SectionInput): Promise<void> {
  await updateStore((store) => {
    const position = store.sections.filter((section) => section.courseId === courseId).length + 1;
    store.sections.push({
      id: localId("sec"),
      courseId,
      titleAr: input.titleAr,
      titleEn: input.titleEn || input.titleAr,
      position,
    });
  });
}

export async function localUpdateSection(id: string, input: SectionInput): Promise<void> {
  await updateStore((store) => {
    const section = store.sections.find((item) => item.id === id);
    if (!section) throw new Error("section_not_found");
    section.titleAr = input.titleAr;
    section.titleEn = input.titleEn || input.titleAr;
  });
}

function moveInList<T extends { id: string; position: number }>(list: T[], id: string, direction: -1 | 1): void {
  const ordered = [...list].sort((a, b) => a.position - b.position);
  const index = ordered.findIndex((item) => item.id === id);
  const neighbour = ordered[index + direction];
  if (index < 0 || !neighbour) return;
  const current = ordered[index];
  const swap = current.position;
  current.position = neighbour.position;
  neighbour.position = swap;
}

export async function localMoveSection(id: string, courseId: string, direction: -1 | 1): Promise<void> {
  await updateStore((store) => {
    moveInList(store.sections.filter((section) => section.courseId === courseId), id, direction);
  });
}

export async function localCreateLecture(sectionId: string, input: LectureInput): Promise<void> {
  await updateStore((store) => {
    const position = store.lectures.filter((lecture) => lecture.sectionId === sectionId).length + 1;
    store.lectures.push({
      id: localId("lec"),
      sectionId,
      titleAr: input.titleAr,
      titleEn: input.titleEn || input.titleAr,
      kind: input.kind,
      durationMinutes: input.durationMinutes,
      isPreview: input.isPreview,
      position,
      storagePath: input.storagePath || undefined,
    });
  });
}

export async function localUploadLectureFile(
  courseId: string,
  lectureId: string,
  file: File,
): Promise<{ path: string; name: string; size: number }> {
  const objectPath = `lectures/${courseId}/${lectureId}.pdf`;
  const target = path.join(process.cwd(), ".data", "lecture-files", objectPath);
  await fs.mkdir(path.dirname(target), { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(target, bytes);
  return { path: objectPath, name: file.name, size: bytes.length };
}

export async function localSetLectureFile(
  lectureId: string,
  file: { path: string; name: string; size: number } | null,
): Promise<void> {
  await updateStore((store) => {
    const lecture = store.lectures.find((item) => item.id === lectureId);
    if (!lecture) throw new Error("lecture_not_found");
    lecture.storagePath = file?.path ?? undefined;
    lecture.fileName = file?.name ?? null;
    lecture.fileSize = file?.size ?? null;
  });
}

export async function localUpdateLecture(id: string, input: LectureInput): Promise<void> {
  await updateStore((store) => {
    const lecture = store.lectures.find((item) => item.id === id);
    if (!lecture) throw new Error("lecture_not_found");
    lecture.titleAr = input.titleAr;
    lecture.titleEn = input.titleEn || input.titleAr;
    lecture.kind = input.kind;
    lecture.durationMinutes = input.durationMinutes;
    lecture.isPreview = input.isPreview;
    lecture.storagePath = input.storagePath || undefined;
  });
}

export async function localMoveLecture(id: string, sectionId: string, direction: -1 | 1): Promise<void> {
  await updateStore((store) => {
    moveInList(store.lectures.filter((lecture) => lecture.sectionId === sectionId), id, direction);
  });
}
