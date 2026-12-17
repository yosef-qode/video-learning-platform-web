import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  localCourse,
  localCourseSummaries,
  localCourses,
  localCreateMessage,
  localInstructors,
  localMessages,
  localPlans,
  localSaveText,
  localStudents,
  localSubjects,
  localSubscriptions,
  localAdminCourse,
  localAdminCourseSummaries,
  localCreateCourse,
  localCreateLecture,
  localCreateSection,
  localMoveLecture,
  localMoveSection,
  localActivateSubscription,
  localCancelSubscription,
  localExtendSubscription,
  localSetMemberRole,
  localSetSubscriptionExpiry,
  localSlugTaken,
  localUpdateCourse,
  localSetLectureFile,
  localUpdateLecture,
  localUploadLectureFile,
  localUpdateSection,
  localTeamMembers,
  localTextOverrides,
} from "./local";
import {
  supabaseCourse,
  supabaseCourseSummaries,
  supabaseCourses,
  supabaseCreateMessage,
  supabaseInstructors,
  supabaseMessages,
  supabasePlans,
  supabaseSaveText,
  supabaseStudents,
  supabaseSubjects,
  supabaseSubscriptions,
  supabaseAdminCourse,
  supabaseAdminCourseSummaries,
  supabaseCreateCourse,
  supabaseCreateLecture,
  supabaseCreateSection,
  supabaseMoveLecture,
  supabaseMoveSection,
  supabaseActivateSubscription,
  supabaseCancelSubscription,
  supabaseExtendSubscription,
  supabaseSetMemberRole,
  supabaseSetSubscriptionExpiry,
  supabaseSlugTaken,
  supabaseUpdateCourse,
  supabaseSetLectureFile,
  supabaseUpdateLecture,
  supabaseUploadLectureFile,
  supabaseUpdateSection,
  supabaseTeamMembers,
  supabaseTextOverrides,
} from "./supabase";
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
  CourseInput,
  SectionInput,
  LectureInput,
} from "./types";

export const dataSource: "supabase" | "local" = isSupabaseConfigured ? "supabase" : "local";

const pick = <T>(supabase: () => Promise<T>, local: () => Promise<T>) =>
  (isSupabaseConfigured ? supabase : local);

export const listSubjects = pick<Subject[]>(supabaseSubjects, localSubjects);
export const listInstructors = pick<Instructor[]>(supabaseInstructors, localInstructors);
export const listCourses = pick<Course[]>(supabaseCourses, localCourses);
export const listPlans = pick<Plan[]>(supabasePlans, localPlans);
export const listCourseSummaries = pick<CourseSummary[]>(supabaseCourseSummaries, localCourseSummaries);
export const getCourse = (slug: string) => pick(() => supabaseCourse(slug), () => localCourse(slug))();
export const getTextOverrides = pick(supabaseTextOverrides, localTextOverrides);
export const saveText = (key: string, value: { ar: string; en: string } | null) =>
  pick(() => supabaseSaveText(key, value), () => localSaveText(key, value))();
export const createMessage = (message: Omit<ContactMessage, "id" | "createdAt" | "status">) =>
  pick(() => supabaseCreateMessage(message), () => localCreateMessage(message))();
export const listMessages = pick<ContactMessage[]>(supabaseMessages, localMessages);
export const listStudents = pick<Student[]>(supabaseStudents, localStudents);
export const listSubscriptions = pick<Subscription[]>(supabaseSubscriptions, localSubscriptions);
export const listTeamMembers = pick<TeamMember[]>(supabaseTeamMembers, localTeamMembers);
export const setMemberRole = (id: string, role: Role) =>
  pick(() => supabaseSetMemberRole(id, role), () => localSetMemberRole(id, role))();

export const activateSubscription = (
  actorId: string,
  email: string,
  planSlug: string,
  expiresOn: string | null,
  subjectId: string | null,
) =>
  pick(
    () => supabaseActivateSubscription(email, planSlug, expiresOn, subjectId),
    () => localActivateSubscription(actorId, email, planSlug, expiresOn, subjectId),
  )();
export const extendSubscription = (actorId: string, email: string, days: number) =>
  pick(() => supabaseExtendSubscription(email, days), () => localExtendSubscription(actorId, email, days))();
export const setSubscriptionExpiry = (actorId: string, email: string, expiresOn: string) =>
  pick(
    () => supabaseSetSubscriptionExpiry(email, expiresOn),
    () => localSetSubscriptionExpiry(actorId, email, expiresOn),
  )();
export const cancelSubscription = (actorId: string, email: string) =>
  pick(() => supabaseCancelSubscription(email), () => localCancelSubscription(actorId, email))();

export const listAdminCourses = pick<CourseSummary[]>(supabaseAdminCourseSummaries, localAdminCourseSummaries);
export const getAdminCourse = (id: string) => pick(() => supabaseAdminCourse(id), () => localAdminCourse(id))();
export const slugTaken = (slug: string) => pick(() => supabaseSlugTaken(slug), () => localSlugTaken(slug))();
export const createCourse = (input: CourseInput, slug: string) =>
  pick(() => supabaseCreateCourse(input, slug), () => localCreateCourse(input, slug))();
export const updateCourse = (id: string, input: CourseInput) =>
  pick(() => supabaseUpdateCourse(id, input), () => localUpdateCourse(id, input))();
export const createSection = (courseId: string, input: SectionInput) =>
  pick(() => supabaseCreateSection(courseId, input), () => localCreateSection(courseId, input))();
export const updateSection = (id: string, input: SectionInput) =>
  pick(() => supabaseUpdateSection(id, input), () => localUpdateSection(id, input))();
export const moveSection = (id: string, courseId: string, direction: -1 | 1) =>
  pick(() => supabaseMoveSection(id, courseId, direction), () => localMoveSection(id, courseId, direction))();
export const createLecture = (sectionId: string, input: LectureInput) =>
  pick(() => supabaseCreateLecture(sectionId, input), () => localCreateLecture(sectionId, input))();
export const updateLecture = (id: string, input: LectureInput) =>
  pick(() => supabaseUpdateLecture(id, input), () => localUpdateLecture(id, input))();
export const moveLecture = (id: string, sectionId: string, direction: -1 | 1) =>
  pick(() => supabaseMoveLecture(id, sectionId, direction), () => localMoveLecture(id, sectionId, direction))();

export const uploadLectureFile = (courseId: string, lectureId: string, file: File) =>
  pick(
    () => supabaseUploadLectureFile(courseId, lectureId, file),
    () => localUploadLectureFile(courseId, lectureId, file),
  )();
export const setLectureFile = (lectureId: string, file: { path: string; name: string; size: number } | null) =>
  pick(() => supabaseSetLectureFile(lectureId, file), () => localSetLectureFile(lectureId, file))();

export type { CourseSummary, CourseWithDetails };
