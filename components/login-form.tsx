"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction, type AuthState } from "@/app/auth-actions";

export function LoginForm({
  next,
  labels,
}: {
  next: string;
  labels: {
    email: string;
    password: string;
    submit: string;
    pending: string;
    errors: Record<string, string>;
    switchText: string;
    switchHref: string;
  };
}) {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(signInAction, {});
  const error = state?.error ? labels.errors[state.error] : null;

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <input type="hidden" name="next" value={next} />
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
          autoComplete="current-password"
          dir="ltr"
          className="field-input text-start"
        />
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
