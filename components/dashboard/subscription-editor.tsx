"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useId, useState } from "react";
import { changeSubscriptionAction, type SubscriptionState } from "@/app/dashboard/subscriptions/actions";
import type { Plan, Student, Subject } from "@/lib/data/types";

const DAY_OPTIONS = [
  { days: 30, label: "٣٠ يوم" },
  { days: 90, label: "٣ أشهر" },
  { days: 182, label: "٦ أشهر" },
  { days: 365, label: "سنة" },
];

function defaultExpiry(current: string | undefined): string {
  if (current) return current;
  const date = new Date();
  date.setMonth(date.getMonth() + 6);
  return date.toISOString().slice(0, 10);
}

export function SubscriptionEditor({
  student,
  plans,
  subjects,
  summary,
}: {
  student: Student;
  plans: Plan[];
  subjects: Subject[];
  summary: string;
}) {
  const [state, formAction, pending] = useActionState<SubscriptionState, FormData>(changeSubscriptionAction, {
    status: "idle",
  });
  const router = useRouter();
  const id = useId();
  const subscription = student.subscription ?? null;
  const [planSlug, setPlanSlug] = useState(subscription?.planSlug ?? plans[0]?.slug ?? "");
  const [subjectId, setSubjectId] = useState(subscription?.subjectId ?? subjects[0]?.id ?? "");
  const [expiresOn, setExpiresOn] = useState(defaultExpiry(subscription?.expiresAt));

  useEffect(() => {
    setPlanSlug(subscription?.planSlug ?? plans[0]?.slug ?? "");
    setSubjectId(subscription?.subjectId ?? subjects[0]?.id ?? "");
    setExpiresOn(defaultExpiry(subscription?.expiresAt));
  }, [subscription?.planSlug, subscription?.subjectId, subscription?.expiresAt, plans, subjects]);

  // Pull the page again so the row above matches what the database now holds.
  useEffect(() => {
    if (state.status === "saved") router.refresh();
  }, [state, router]);

  return (
    <details className="mt-1">
      <summary className="cursor-pointer text-[12.5px] font-semibold text-gold-deep underline decoration-line-strong underline-offset-4">
        إدارة الاشتراك
      </summary>
      <form action={formAction} className="mt-2 max-w-[40rem] border border-line bg-white p-3">
        <input type="hidden" name="email" value={student.email} />
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem_11rem]">
          <label className="block text-[12.5px] text-ink-soft">
            الخطة
            <select
              name="plan"
              className="field-input mt-1"
              value={planSlug}
              onChange={(event) => setPlanSlug(event.target.value)}
            >
              {plans.map((plan) => (
                <option key={plan.slug} value={plan.slug}>
                  {plan.nameAr}
                </option>
              ))}
            </select>
          </label>
          {planSlug === "subject" ? (
            <label className="block text-[12.5px] text-ink-soft">
              المادة
              <select
                name="subject"
                className="field-input mt-1"
                value={subjectId}
                onChange={(event) => setSubjectId(event.target.value)}
                required
              >
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>
                    {subject.nameAr}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <label className="block text-[12.5px] text-ink-soft" htmlFor={`${id}-expiry`}>
            تاريخ النهاية
            <input
              id={`${id}-expiry`}
              type="date"
              name="expires_on"
              className="field-input num mt-1"
              value={expiresOn}
              onChange={(event) => setExpiresOn(event.target.value)}
            />
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="submit" name="intent" value="activate" className="btn btn-primary btn-sm" disabled={pending}>
            {subscription?.status === "active" ? "تغيير الخطة" : "تفعيل"}
          </button>
          <button type="submit" name="intent" value="set_expiry" className="btn btn-quiet btn-sm" disabled={pending}>
            حفظ تاريخ النهاية
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <span className="flex items-center gap-2 text-[12.5px] text-ink-soft">
            المدة
            <span className="block w-32">
              <select name="days" className="field-input" defaultValue="30" aria-label="مدة التمديد">
                {DAY_OPTIONS.map((option) => (
                  <option key={option.days} value={option.days}>
                    {option.label}
                  </option>
                ))}
              </select>
            </span>
          </span>
          <button type="submit" name="intent" value="extend" className="btn btn-quiet btn-sm" disabled={pending}>
            تمديد
          </button>
          <button
            type="submit"
            name="intent"
            value="cancel"
            className="btn btn-quiet btn-sm ms-auto text-[#8a2b18]"
            disabled={pending || subscription?.status !== "active"}
            onClick={(event) => {
              if (!window.confirm("إلغاء اشتراك الطالب؟ الوصول بيتوقف فورًا.")) event.preventDefault();
            }}
          >
            إلغاء الاشتراك
          </button>
        </div>
        <p className="num mt-3 text-[12.5px] text-ink-soft">{summary}</p>
        {state.status === "saved" ? (
          <p role="status" className="mt-1 text-[13px] text-jade">
            {state.message}
          </p>
        ) : null}
        {state.status === "error" ? (
          <p role="alert" className="mt-1 text-[13px] leading-snug text-[#8a2b18]">
            {state.message}
          </p>
        ) : null}
      </form>
    </details>
  );
}
