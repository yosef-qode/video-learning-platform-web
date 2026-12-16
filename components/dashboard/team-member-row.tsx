"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { changeRoleAction, type RoleState } from "@/app/dashboard/team/actions";
import type { Role, TeamMember } from "@/lib/data/types";
import { ROLE_LABELS, ROLE_ORDER } from "@/lib/roles";

export function TeamMemberRow({ member, isSelf }: { member: TeamMember; isSelf: boolean }) {
  const [state, formAction, pending] = useActionState<RoleState, FormData>(changeRoleAction, { status: "idle" });
  const router = useRouter();
  const [role, setRole] = useState<Role>(member.role);
  const [savedRole, setSavedRole] = useState<Role>(member.role);
  const unchanged = role === savedRole;

  useEffect(() => {
    setRole(member.role);
    setSavedRole(member.role);
  }, [member.role]);

  // Show the role the server stored, then pull the page again so the rest of the list is fresh too.
  useEffect(() => {
    if (state.status === "saved" && state.role) {
      setRole(state.role);
      setSavedRole(state.role);
      router.refresh();
    }
  }, [state, router]);

  return (
    <li className="border-b border-line">
      <form
        action={formAction}
        className="grid gap-3 py-4 sm:grid-cols-[minmax(0,26rem)_11rem_auto] sm:items-center"
      >
        <input type="hidden" name="id" value={member.id} />
        <div className="min-w-0">
          <p className="text-[14.5px] font-semibold">
            {member.name || "بدون اسم"}
            {isSelf ? <span className="ms-2 text-[12px] font-normal text-ink-soft">أنت</span> : null}
          </p>
          <p className="truncate text-[13px] text-ink-soft">
            <span dir="ltr">{member.email || "—"}</span>
          </p>
        </div>
        <div>
          <label className="sr-only" htmlFor={`role-${member.id}`}>
            الدور
          </label>
          <select
            id={`role-${member.id}`}
            name="role"
            className="field-input"
            value={role}
            onChange={(event) => setRole(event.target.value as Role)}
          >
            {ROLE_ORDER.map((option) => (
              <option key={option} value={option}>
                {ROLE_LABELS[option].ar}
              </option>
            ))}
          </select>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <button type="submit" className="btn btn-quiet btn-sm" disabled={pending || unchanged}>
            {pending ? "جارٍ الحفظ..." : "حفظ"}
          </button>
          {state.status === "saved" ? (
            <span role="status" className="text-[13px] text-jade">
              تم الحفظ
            </span>
          ) : null}
          {state.status === "error" ? (
            <span role="alert" className="max-w-[16rem] text-[13px] leading-snug text-[#8a2b18]">
              {state.message}
            </span>
          ) : null}
        </div>
      </form>
    </li>
  );
}
