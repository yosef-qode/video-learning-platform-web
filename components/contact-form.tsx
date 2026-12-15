"use client";

import { useActionState } from "react";
import { submitContact, type ContactState } from "@/app/contact/actions";

export function ContactForm({
  context,
  defaultTopic,
  labels,
}: {
  context: string;
  defaultTopic: string;
  labels: {
    name: string;
    phone: string;
    email: string;
    topic: string;
    topics: { value: string; label: string }[];
    message: string;
    submit: string;
    pending: string;
    errors: Record<string, string>;
    successTitle: string;
    successBody: string;
  };
}) {
  const [state, formAction, pending] = useActionState<ContactState, FormData>(submitContact, { status: "idle" });

  if (state.status === "sent") {
    return (
      <div className="border border-jade/40 bg-white p-6">
        <h2 className="text-lg font-bold">{labels.successTitle}</h2>
        <p className="mt-1 text-[15px] leading-relaxed text-ink-soft">{labels.successBody}</p>
      </div>
    );
  }

  const error = state.status === "error" && state.error ? labels.errors[state.error] : null;

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="context" value={context} />
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="name">
            {labels.name}
          </label>
          <input id="name" name="name" type="text" required autoComplete="name" className="field-input" />
        </div>
        <div>
          <label className="field-label" htmlFor="phone">
            {labels.phone}
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            dir="ltr"
            className="field-input text-start"
          />
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="email">
          {labels.email}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          dir="ltr"
          className="field-input text-start"
        />
      </div>
      <div>
        <label className="field-label" htmlFor="topic">
          {labels.topic}
        </label>
        <select id="topic" name="topic" defaultValue={defaultTopic} className="field-input">
          {labels.topics.map((topic) => (
            <option key={topic.value} value={topic.value}>
              {topic.label}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="field-label" htmlFor="body">
          {labels.message}
        </label>
        <textarea id="body" name="body" required rows={6} className="field-input resize-y" />
      </div>
      {error ? (
        <p role="alert" className="border-s-2 border-[#a3341f] bg-[#fdf3f0] px-3 py-2 text-sm text-[#8a2b18]">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? labels.pending : labels.submit}
      </button>
    </form>
  );
}
