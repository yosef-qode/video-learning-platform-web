import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  ContactMessage,
  Course,
  CourseSummary,
  CourseWithDetails,
  Instructor,
  Lecture,
  LectureKind,
  Plan,
  Section,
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

type Row = Record<string, unknown>;

const str = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback);
const num = (value: unknown, fallback = 0) => (typeof value === "number" ? value : Number(value ?? fallback));

function toSubject(row: Row): Subject {
  return {
    id: str(row.id),
    slug: str(row.slug),
    nameAr: str(row.name_ar),
    nameEn: str(row.name_en),
    year: num(row.year),
  };
}

function toInstructor(row: Row): Instructor {
  return {
    id: str(row.id),
    nameAr: str(row.name_ar),
    nameEn: str(row.name_en),
    titleAr: str(row.title_ar),
    titleEn: str(row.title_en),
    bioAr: str(row.bio_ar),
    bioEn: str(row.bio_en),
  };
}

function toCourse(row: Row): Course {
  return {
    id: str(row.id),
    slug: str(row.slug),
    subjectId: str(row.subject_id),
    instructorId: str(row.instructor_id),
    titleAr: str(row.title_ar),
    titleEn: str(row.title_en),
    year: num(row.year),
    levelAr: str(row.level_ar),
    levelEn: str(row.level_en),
    summaryAr: str(row.summary_ar),
    summaryEn: str(row.summary_en),
    descriptionAr: str(row.description_ar),
    descriptionEn: str(row.description_en),
    priceEgp: num(row.price_egp),
    isFree: Boolean(row.is_free),
    isPublished: Boolean(row.is_published),
    updatedAt: str(row.updated_at).slice(0, 10),
  };
}

function toSection(row: Row): Section {
  return {
    id: str(row.id),
    courseId: str(row.course_id),
    titleAr: str(row.title_ar),
    titleEn: str(row.title_en),
    position: num(row.position),
  };
}

function toLecture(row: Row): Lecture {
  return {
    id: str(row.id),
    sectionId: str(row.section_id),
    titleAr: str(row.title_ar),
    titleEn: str(row.title_en),
    kind: (str(row.kind, "video") as LectureKind) ?? "video",
    durationMinutes: num(row.duration_minutes),
    isPreview: Boolean(row.is_preview),
    position: num(row.position),
    storagePath: str(row.storage_path) || undefined,
    fileName: str(row.file_name) || null,
    fileSize: num(row.file_size) || null,
  };
}

function toPlan(row: Row): Plan {
  return {
    id: str(row.id),
    slug: str(row.slug),
    nameAr: str(row.name_ar),
    nameEn: str(row.name_en),
    priceEgp: num(row.price_egp),
    period: str(row.period, "term") === "year" ? "year" : "term",
    descriptionAr: str(row.description_ar),
    descriptionEn: str(row.description_en),
    featuresAr: Array.isArray(row.features_ar) ? (row.features_ar as string[]) : [],
    featuresEn: Array.isArray(row.features_en) ? (row.features_en as string[]) : [],
  };
}

export async function supabaseSubjects(): Promise<Subject[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("subjects").select("*").order("year").order("name_ar");
  if (error) throw new Error(`subjects: ${error.message}`);
  return (data ?? []).map(toSubject);
}

export async function supabaseInstructors(): Promise<Instructor[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("instructors").select("*").order("name_ar");
  if (error) throw new Error(`instructors: ${error.message}`);
  return (data ?? []).map(toInstructor);
}

export async function supabaseCourses(): Promise<Course[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("courses")
    .select("*")
    .eq("is_published", true)
    .order("updated_at", { ascending: false });
  if (error) throw new Error(`courses: ${error.message}`);
  return (data ?? []).map(toCourse);
}

export async function supabasePlans(): Promise<Plan[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("plans").select("*").eq("is_active", true).order("price_egp");
  if (error) throw new Error(`plans: ${error.message}`);
  return (data ?? []).map(toPlan);
}

export async function supabaseCourse(slug: string): Promise<CourseWithDetails | null> {
  const supabase = await createSupabaseServerClient();
  const { data: courseRow, error } = await supabase
    .from("courses")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  if (error) throw new Error(`course: ${error.message}`);
  if (!courseRow) return null;
  const course = toCourse(courseRow as Row);

  const [{ data: subjectRow }, { data: instructorRow }, { data: sectionRows, error: sectionError }] = await Promise.all([
    supabase.from("subjects").select("*").eq("id", course.subjectId).maybeSingle(),
    supabase.from("instructors").select("*").eq("id", course.instructorId).maybeSingle(),
    supabase.from("course_sections").select("*").eq("course_id", course.id).order("position"),
  ]);
  if (sectionError) throw new Error(`sections: ${sectionError.message}`);
  if (!subjectRow || !instructorRow) return null;

  const sections = (sectionRows ?? []).map((row) => toSection(row as Row));
  const { data: lectureRows, error: lectureError } = await supabase
    .from("lectures")
    .select("*")
    .in("section_id", sections.map((section) => section.id))
    .order("position");
  if (lectureError) throw new Error(`lectures: ${lectureError.message}`);

  const lectures = (lectureRows ?? []).map((row) => toLecture(row as Row));
  const withLectures = sections.map((section) => ({
    ...section,
    lectures: lectures.filter((lecture) => lecture.sectionId === section.id),
  }));

  return {
    course,
    subject: toSubject(subjectRow as Row),
    instructor: toInstructor(instructorRow as Row),
    sections: withLectures,
    lectureCount: lectures.length,
    totalMinutes: lectures.reduce((total, lecture) => total + lecture.durationMinutes, 0),
  };
}

export async function supabaseCourseSummaries(): Promise<CourseSummary[]> {
  const supabase = await createSupabaseServerClient();
  const [{ data: courseRows, error: courseError }, { data: subjectRows }, { data: instructorRows }, { data: sectionRows }, { data: lectureRows }] =
    await Promise.all([
      supabase.from("courses").select("*").eq("is_published", true).order("updated_at", { ascending: false }),
      supabase.from("subjects").select("*"),
      supabase.from("instructors").select("*"),
      supabase.from("course_sections").select("*"),
      supabase.from("lectures").select("id, section_id, duration_minutes"),
    ]);
  if (courseError) throw new Error(`courses: ${courseError.message}`);

  const subjects = (subjectRows ?? []).map((row) => toSubject(row as Row));
  const instructors = (instructorRows ?? []).map((row) => toInstructor(row as Row));
  const sections = (sectionRows ?? []).map((row) => toSection(row as Row));
  const lectures = (lectureRows ?? []).map((row) => ({
    sectionId: str((row as Row).section_id),
    durationMinutes: num((row as Row).duration_minutes),
  }));

  return (courseRows ?? []).map((row) => {
    const course = toCourse(row as Row);
    const sectionIds = sections.filter((section) => section.courseId === course.id).map((section) => section.id);
    const courseLectures = lectures.filter((lecture) => sectionIds.includes(lecture.sectionId));
    return {
      course,
      subject: subjects.find((subject) => subject.id === course.subjectId) ?? subjects[0],
      instructor: instructors.find((instructor) => instructor.id === course.instructorId) ?? instructors[0],
      lectureCount: courseLectures.length,
      totalMinutes: courseLectures.reduce((total, lecture) => total + lecture.durationMinutes, 0),
    };
  });
}

export async function supabaseTextOverrides(): Promise<Record<string, { ar: string; en: string }>> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("site_texts").select("key, ar, en");
  if (error) throw new Error(`site_texts: ${error.message}`);
  const overrides: Record<string, { ar: string; en: string }> = {};
  for (const row of data ?? []) {
    overrides[str((row as Row).key)] = { ar: str((row as Row).ar), en: str((row as Row).en) };
  }
  return overrides;
}

export async function supabaseSaveText(key: string, value: { ar: string; en: string } | null): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (value === null) {
    const { error } = await supabase.from("site_texts").delete().eq("key", key);
    if (error) throw new Error(`site_texts delete: ${error.message}`);
    return;
  }
  const { error } = await supabase
    .from("site_texts")
    .upsert({ key, ar: value.ar, en: value.en, updated_at: new Date().toISOString() });
  if (error) throw new Error(`site_texts upsert: ${error.message}`);
}

export async function supabaseCreateMessage(
  message: Omit<ContactMessage, "id" | "createdAt" | "status">,
): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("contact_messages").insert({
    name: message.name,
    phone: message.phone,
    email: message.email,
    topic: message.topic,
    body: message.body,
  });
  if (error) throw new Error(`contact_messages: ${error.message}`);
}

export async function supabaseMessages(): Promise<ContactMessage[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(`contact_messages: ${error.message}`);
  return (data ?? []).map((row) => ({
    id: str((row as Row).id),
    name: str((row as Row).name),
    phone: str((row as Row).phone),
    email: str((row as Row).email),
    topic: str((row as Row).topic),
    body: str((row as Row).body),
    createdAt: str((row as Row).created_at).slice(0, 10),
    status: str((row as Row).status, "new") === "answered" ? "answered" : "new",
  }));
}

function toStudentSubscription(row: Row): StudentSubscription {
  const status = str(row.status, "pending") as Subscription["status"];
  const expiresAt = str(row.expires_at).slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);
  return {
    planSlug: str(row.plan_slug),
    subjectId: str(row.subject_id) || null,
    startedAt: str(row.started_at).slice(0, 10),
    expiresAt,
    status: status === "active" && expiresAt < today ? "expired" : status,
  };
}

/// The subscription a student row should show: the one that runs today, otherwise the latest.
function currentSubscription(rows: Row[]): StudentSubscription | null {
  if (!rows.length) return null;
  const ranked = rows
    .map(toStudentSubscription)
    .sort((a, b) => b.expiresAt.localeCompare(a.expiresAt));
  return ranked.find((item) => item.status === "active") ?? ranked[0];
}

export async function supabaseStudents(): Promise<Student[]> {
  const supabase = await createSupabaseServerClient();
  const [studentRows, profileRows, subscriptionRows] = await Promise.all([
    supabase.from("students").select("*").order("created_at", { ascending: false }),
    supabase.from("profiles").select("id, full_name, email, phone, created_at").eq("role", "student"),
    supabase.from("subscriptions").select("student_email, plan_slug, subject_id, started_at, expires_at, status"),
  ]);
  if (studentRows.error) throw new Error(`students: ${studentRows.error.message}`);

  const byEmail = new Map<string, Row[]>();
  for (const row of (subscriptionRows.data ?? []) as Row[]) {
    const key = str(row.student_email).toLowerCase();
    if (!key) continue;
    byEmail.set(key, [...(byEmail.get(key) ?? []), row]);
  }

  const students = new Map<string, Student>();
  const add = (email: string, student: Student) => {
    const key = email.toLowerCase();
    if (!key || students.has(key)) return;
    const subscription = currentSubscription(byEmail.get(key) ?? []);
    students.set(key, {
      ...student,
      subscription,
      planSlug: subscription?.status === "active" ? subscription.planSlug : null,
      status: subscription?.status === "active" ? "active" : "pending",
    });
  };

  // Every signup is a profile. A students row is created the first time a plan is given out.
  for (const row of (profileRows.data ?? []) as Row[]) {
    const email = str(row.email);
    add(email, {
      id: str(row.id),
      name: str(row.full_name),
      email,
      phone: str(row.phone),
      createdAt: str(row.created_at).slice(0, 10),
      planSlug: null,
      status: "pending",
    });
  }

  for (const row of (studentRows.data ?? []) as Row[]) {
    const email = str(row.email);
    add(email, {
      id: str(row.id),
      name: str(row.name),
      email,
      phone: str(row.phone),
      createdAt: str(row.created_at).slice(0, 10),
      planSlug: str(row.plan_slug) || null,
      status: str(row.status, "pending") === "active" ? "active" : "pending",
    });
  }

  return [...students.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function supabaseSubscriptions(): Promise<Subscription[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("subscriptions").select("*").order("started_at", { ascending: false });
  if (error) throw new Error(`subscriptions: ${error.message}`);
  return (data ?? []).map((row) => ({
    id: str((row as Row).id),
    studentEmail: str((row as Row).student_email),
    planSlug: str((row as Row).plan_slug),
    subjectId: str((row as Row).subject_id) || null,
    startedAt: str((row as Row).started_at).slice(0, 10),
    expiresAt: str((row as Row).expires_at).slice(0, 10),
    status: str((row as Row).status, "pending") as Subscription["status"],
  }));
}

export async function supabaseActivateSubscription(
  email: string,
  planSlug: string,
  expiresOn: string | null,
  subjectId: string | null,
): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("activate_subscription", {
    p_email: email,
    p_plan_slug: planSlug,
    p_expires_on: expiresOn,
    p_subject_id: subjectId,
  });
  if (error) throw new Error(error.message);
}

export async function supabaseExtendSubscription(email: string, days: number): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("extend_subscription", { p_email: email, p_days: days });
  if (error) throw new Error(error.message);
}

export async function supabaseSetSubscriptionExpiry(email: string, expiresOn: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("set_subscription_expiry", { p_email: email, p_expires_on: expiresOn });
  if (error) throw new Error(error.message);
}

export async function supabaseCancelSubscription(email: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("cancel_subscription", { p_email: email });
  if (error) throw new Error(error.message);
}

function toTeamMember(row: Row): TeamMember {
  return {
    id: str(row.id),
    name: str(row.full_name),
    email: str(row.email),
    role: (str(row.role, "student") as Role) ?? "student",
  };
}

export async function supabaseTeamMembers(): Promise<TeamMember[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email, role, created_at")
    .order("created_at");
  if (!error) return (data ?? []).map((row) => toTeamMember(row as Row));

  // Before 0002_team_roles.sql has run there is no email column; the list still works without it.
  const fallback = await supabase.from("profiles").select("id, full_name, role, created_at").order("created_at");
  if (fallback.error) throw new Error(`profiles: ${fallback.error.message}`);
  return (fallback.data ?? []).map((row) => toTeamMember(row as Row));
}

export async function supabaseSetMemberRole(id: string, role: Role): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("set_profile_role", { target_id: id, new_role: role });
  if (error) throw new Error(error.message);
}

function toAdminCourseRow(input: CourseInput) {
  return {
    title_ar: input.titleAr,
    title_en: input.titleEn,
    subject_id: input.subjectId,
    instructor_id: input.instructorId,
    year: input.year,
    level_ar: input.levelAr,
    level_en: input.levelEn,
    summary_ar: input.summaryAr,
    summary_en: input.summaryEn,
    description_ar: input.descriptionAr,
    description_en: input.descriptionEn,
    price_egp: input.priceEgp,
    is_free: input.isFree,
    is_published: input.isPublished,
    updated_at: new Date().toISOString(),
  };
}

export async function supabaseAdminCourseSummaries(): Promise<CourseSummary[]> {
  const supabase = await createSupabaseServerClient();
  const [{ data: courseRows, error: courseError }, { data: subjectRows }, { data: instructorRows }, { data: sectionRows }, { data: lectureRows }] =
    await Promise.all([
      supabase.from("courses").select("*").order("updated_at", { ascending: false }),
      supabase.from("subjects").select("*"),
      supabase.from("instructors").select("*"),
      supabase.from("course_sections").select("*"),
      supabase.from("lectures").select("id, section_id, duration_minutes"),
    ]);
  if (courseError) throw new Error(`courses: ${courseError.message}`);

  const subjects = (subjectRows ?? []).map((row) => toSubject(row as Row));
  const instructors = (instructorRows ?? []).map((row) => toInstructor(row as Row));
  const sections = (sectionRows ?? []).map((row) => toSection(row as Row));
  const lectures = (lectureRows ?? []).map((row) => ({
    sectionId: str((row as Row).section_id),
    durationMinutes: num((row as Row).duration_minutes),
  }));

  return (courseRows ?? []).map((row) => {
    const course = toCourse(row as Row);
    const sectionIds = sections.filter((section) => section.courseId === course.id).map((section) => section.id);
    const courseLectures = lectures.filter((lecture) => sectionIds.includes(lecture.sectionId));
    return {
      course,
      subject: subjects.find((subject) => subject.id === course.subjectId) ?? subjects[0],
      instructor: instructors.find((instructor) => instructor.id === course.instructorId) ?? instructors[0],
      lectureCount: courseLectures.length,
      totalMinutes: courseLectures.reduce((total, lecture) => total + lecture.durationMinutes, 0),
    };
  });
}

export async function supabaseAdminCourse(id: string): Promise<CourseWithDetails | null> {
  const supabase = await createSupabaseServerClient();
  const { data: courseRow, error } = await supabase.from("courses").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`course: ${error.message}`);
  if (!courseRow) return null;
  const course = toCourse(courseRow as Row);

  const [{ data: subjectRow }, { data: instructorRow }, { data: sectionRows, error: sectionError }] = await Promise.all([
    supabase.from("subjects").select("*").eq("id", course.subjectId).maybeSingle(),
    supabase.from("instructors").select("*").eq("id", course.instructorId).maybeSingle(),
    supabase.from("course_sections").select("*").eq("course_id", course.id).order("position"),
  ]);
  if (sectionError) throw new Error(`sections: ${sectionError.message}`);
  if (!subjectRow || !instructorRow) return null;

  const sections = (sectionRows ?? []).map((row) => toSection(row as Row));
  const { data: lectureRows, error: lectureError } = await supabase
    .from("lectures")
    .select("*")
    .in("section_id", sections.map((section) => section.id))
    .order("position");
  if (lectureError) throw new Error(`lectures: ${lectureError.message}`);

  const lectures = (lectureRows ?? []).map((row) => toLecture(row as Row));
  return {
    course,
    subject: toSubject(subjectRow as Row),
    instructor: toInstructor(instructorRow as Row),
    sections: sections.map((section) => ({
      ...section,
      lectures: lectures.filter((lecture) => lecture.sectionId === section.id),
    })),
    lectureCount: lectures.length,
    totalMinutes: lectures.reduce((total, lecture) => total + lecture.durationMinutes, 0),
  };
}

export async function supabaseSlugTaken(slug: string): Promise<boolean> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("courses").select("id").eq("slug", slug).maybeSingle();
  if (error) throw new Error(`slug: ${error.message}`);
  return Boolean(data);
}

export async function supabaseCreateCourse(input: CourseInput, slug: string): Promise<string> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("courses")
    .insert({ ...toAdminCourseRow(input), slug })
    .select("id")
    .single();
  if (error) throw new Error(`course: ${error.message}`);
  return str((data as Row).id);
}

export async function supabaseUpdateCourse(id: string, input: CourseInput): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("courses").update(toAdminCourseRow(input)).eq("id", id);
  if (error) throw new Error(`course: ${error.message}`);
}

export async function supabaseCreateSection(courseId: string, input: SectionInput): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("course_sections")
    .select("position")
    .eq("course_id", courseId)
    .order("position", { ascending: false })
    .limit(1);
  const position = num((data?.[0] as Row | undefined)?.position, 0) + 1;
  const { error } = await supabase.from("course_sections").insert({
    course_id: courseId,
    title_ar: input.titleAr,
    title_en: input.titleEn || input.titleAr,
    position,
  });
  if (error) throw new Error(`section: ${error.message}`);
}

export async function supabaseUpdateSection(id: string, input: SectionInput): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("course_sections")
    .update({ title_ar: input.titleAr, title_en: input.titleEn || input.titleAr })
    .eq("id", id);
  if (error) throw new Error(`section: ${error.message}`);
}

async function swapPosition(
  table: "course_sections" | "lectures",
  id: string,
  parentColumn: "course_id" | "section_id",
  parentId: string,
  direction: -1 | 1,
): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from(table)
    .select("id, position")
    .eq(parentColumn, parentId)
    .order("position");
  if (error) throw new Error(`move: ${error.message}`);
  const rows = (data ?? []) as Row[];
  const index = rows.findIndex((row) => str(row.id) === id);
  if (index < 0) throw new Error("move: row_not_found");
  const neighbour = rows[index + direction];
  if (!neighbour) return;
  const current = rows[index];
  const first = await supabase.from(table).update({ position: num(neighbour.position) }).eq("id", id);
  const second = await supabase.from(table).update({ position: num(current.position) }).eq("id", str(neighbour.id));
  if (first.error || second.error) throw new Error(`move: ${(first.error ?? second.error)?.message}`);
}

export async function supabaseMoveSection(id: string, courseId: string, direction: -1 | 1): Promise<void> {
  await swapPosition("course_sections", id, "course_id", courseId, direction);
}

export async function supabaseCreateLecture(sectionId: string, input: LectureInput): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("lectures")
    .select("position")
    .eq("section_id", sectionId)
    .order("position", { ascending: false })
    .limit(1);
  const position = num((data?.[0] as Row | undefined)?.position, 0) + 1;
  const { error } = await supabase.from("lectures").insert({
    section_id: sectionId,
    title_ar: input.titleAr,
    title_en: input.titleEn || input.titleAr,
    kind: input.kind,
    duration_minutes: input.durationMinutes,
    is_preview: input.isPreview,
    position,
    storage_path: input.storagePath || null,
  });
  if (error) throw new Error(`lecture: ${error.message}`);
}

export async function supabaseUpdateLecture(id: string, input: LectureInput): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("lectures")
    .update({
      title_ar: input.titleAr,
      title_en: input.titleEn || input.titleAr,
      kind: input.kind,
      duration_minutes: input.durationMinutes,
      is_preview: input.isPreview,
      storage_path: input.storagePath || null,
    })
    .eq("id", id);
  if (error) throw new Error(`lecture: ${error.message}`);
}

export async function supabaseUploadLectureFile(
  courseId: string,
  lectureId: string,
  file: File,
): Promise<{ path: string; name: string; size: number }> {
  const supabase = await createSupabaseServerClient();
  const path = `lectures/${courseId}/${lectureId}.pdf`;
  const { error } = await supabase.storage.from("lecture-files").upload(path, file, {
    upsert: true,
    contentType: "application/pdf",
    cacheControl: "3600",
  });
  if (error) throw new Error(`upload: ${error.message}`);
  return { path, name: file.name, size: file.size };
}

export async function supabaseSetLectureFile(
  lectureId: string,
  file: { path: string; name: string; size: number } | null,
): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("lectures")
    .update({
      storage_path: file?.path ?? null,
      file_name: file?.name ?? null,
      file_size: file?.size ?? null,
    })
    .eq("id", lectureId);
  if (error) throw new Error(`lecture file: ${error.message}`);
}

export async function supabaseMoveLecture(id: string, sectionId: string, direction: -1 | 1): Promise<void> {
  await swapPosition("lectures", id, "section_id", sectionId, direction);
}
