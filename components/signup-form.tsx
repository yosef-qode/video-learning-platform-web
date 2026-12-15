"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUpAction, type AuthState } from "@/app/auth-actions";

export function SignupForm({
  labels,
}: {
  labels: {
    name: string;
    email: string;
    password: string;
    submit: string;
    pending: string;
    errors: Record<string, string>;
    switchText: string;
    switchHref: string;
    note: string;
  };
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signUpAction, {});
  const error = state?.error ? labels.errors[state.error] : null;

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label className="field-label" htmlFor="name">
          {labels.name}
        </label>
        <input id="name" name="name" type="text" required autoComplete="name" className="field-input" />
      </div>
      <div>
        <label className="field-label" htmlFor="email">
          {labels.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          dir="ltr"
          className="field-input text-start"
        />
      </div>
      <div>
        <label className="field-label" htmlFor="password">
          {labels.password}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          dir="ltr"
          className="field-input text-start"
          aria-describedby="password-hint"
        />
        <p id="password-hint" className="mt-1 text-[13px] text-ink-soft">
          {labels.note}
        </p>
      </div>
      {error ? (
        <p role="alert" className="border-s-2 border-[#a3341f] bg-[#fdf3f0] px-3 py-2 text-sm text-[#8a2b18]">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? labels.pending : labels.submit}
      </button>
      <p className="text-sm text-ink-soft">
        <Link href={labels.switchHref} className="link">
          {labels.switchText}
        </Link>
      </p>
    </form>
  );
}
