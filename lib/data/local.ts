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
  Subject,
  Subscription,
  Role,
  TeamMember,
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

export async function localStudents(): Promise<Student[]> {
  return (await readStore()).students;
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
