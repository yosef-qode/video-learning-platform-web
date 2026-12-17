export type Locale = "ar" | "en";
export type Role = "owner" | "assistant" | "support" | "student";
export type LectureKind = "video" | "pdf" | "exam";
export type PlanPeriod = "term" | "year";

export interface Subject {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  year: number;
}

export interface Instructor {
  id: string;
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  bioAr: string;
  bioEn: string;
}

export interface Course {
  id: string;
  slug: string;
  subjectId: string;
  instructorId: string;
  titleAr: string;
  titleEn: string;
  year: number;
  levelAr: string;
  levelEn: string;
  summaryAr: string;
  summaryEn: string;
  descriptionAr: string;
  descriptionEn: string;
  priceEgp: number;
  isFree: boolean;
  isPublished?: boolean;
  updatedAt: string;
}

export interface Section {
  id: string;
  courseId: string;
  titleAr: string;
  titleEn: string;
  position: number;
}

export interface Lecture {
  id: string;
  sectionId: string;
  titleAr: string;
  titleEn: string;
  kind: LectureKind;
  durationMinutes: number;
  isPreview: boolean;
  position: number;
  storagePath?: string;
  /// The uploaded file behind a pdf (or any) lecture: its original name and size in bytes.
  fileName?: string | null;
  fileSize?: number | null;
}

export interface Plan {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  priceEgp: number;
  period: PlanPeriod;
  descriptionAr: string;
  descriptionEn: string;
  featuresAr: string[];
  featuresEn: string[];
}

export interface StudentSubscription {
  planSlug: string;
  subjectId?: string | null;
  startedAt: string;
  expiresAt: string;
  status: Subscription["status"];
}

export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  planSlug: string | null;
  status: "active" | "pending";
  /// The subscription that is actually running, so a row can show the plan and the day it ends.
  subscription?: StudentSubscription | null;
}

export interface Subscription {
  id: string;
  studentEmail: string;
  planSlug: string;
  /// Set when the plan is the subject plan: which subject it covers.
  subjectId?: string | null;
  startedAt: string;
  expiresAt: string;
  status: "active" | "expired" | "pending";
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  email: string;
  topic: string;
  body: string;
  createdAt: string;
  status: "new" | "answered";
}

export interface CourseSummary {
  course: Course;
  subject: Subject;
  instructor: Instructor;
  lectureCount: number;
  totalMinutes: number;
}

export interface CourseWithDetails extends CourseSummary {
  sections: (Section & { lectures: Lecture[] })[];
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface CourseInput {
  titleAr: string;
  titleEn: string;
  subjectId: string;
  instructorId: string;
  year: number;
  levelAr: string;
  levelEn: string;
  summaryAr: string;
  summaryEn: string;
  descriptionAr: string;
  descriptionEn: string;
  priceEgp: number;
  isFree: boolean;
  isPublished: boolean;
}

export interface SectionInput {
  titleAr: string;
  titleEn: string;
}

export interface LectureInput {
  titleAr: string;
  titleEn: string;
  kind: LectureKind;
  durationMinutes: number;
  isPreview: boolean;
  storagePath: string;
}
