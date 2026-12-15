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

export type { CourseSummary, CourseWithDetails };
