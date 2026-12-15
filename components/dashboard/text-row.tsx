"use client";

import { useActionState, useEffect, useState } from "react";
import { saveTextAction, type TextState } from "@/app/dashboard/texts/actions";

export function TextRow({
  textKey,
  label,
  defaultAr,
  defaultEn,
  initialAr,
  initialEn,
  overridden,
}: {
  textKey: string;
  label: string;
  defaultAr: string;
  defaultEn: string;
  initialAr: string;
  initialEn: string;
  overridden: boolean;
}) {
  const [state, formAction, pending] = useActionState<TextState, FormData>(saveTextAction, { status: "idle" });
  const [ar, setAr] = useState(initialAr);
  const [en, setEn] = useState(initialEn);
  const [edited, setEdited] = useState(overridden);

  useEffect(() => {
    if (state.status === "saved" && state.reset) {
      setAr(defaultAr);
      setEn(defaultEn);
      setEdited(false);
    } else if (state.status === "saved") {
      setEdited(true);
    }
  }, [state, defaultAr, defaultEn]);

  return (
    <form action={formAction} className="border-t border-line py-4">
      <input type="hidden" name="key" value={textKey} />
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label className="text-[14px] font-semibold" htmlFor={`${textKey}-ar`}>
          {label}
        </label>
        <span className="flex items-center gap-2">
          {edited ? (
            <span className="rounded-[2px] bg-[#f6efd8] px-1.5 py-0.5 text-[11px] text-gold-deep">معدّل</span>
          ) : null}
          <code className="text-[11.5px] text-ink-soft" dir="ltr">
            {textKey}
          </code>
        </span>
      </div>
      <div className="mt-2 grid gap-2 md:grid-cols-2">
        <textarea
          id={`${textKey}-ar`}
          name="ar"
          rows={2}
          value={ar}
          onChange={(event) => setAr(event.target.value)}
          className="field-input resize-y text-[14px]"
          lang="ar"
        />
        <textarea
          name="en"
          rows={2}
          value={en}
          onChange={(event) => setEn(event.target.value)}
          className="field-input resize-y text-[14px]"
          dir="ltr"
          lang="en"
        />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-quiet btn-sm" disabled={pending}>
          {pending ? "جارٍ الحفظ..." : "حفظ"}
        </button>
        {edited ? (
          <button
            type="submit"
            name="reset"
            value="1"
            className="link text-[13px] text-ink-soft"
            disabled={pending}
            formNoValidate
          >
            رجّع النص الأصلي
          </button>
        ) : null}
        {state.status === "saved" ? (
          <span role="status" className="text-[13px] text-jade">
            تم الحفظ
          </span>
        ) : null}
        {state.status === "error" ? (
          <span role="alert" className="text-[13px] text-[#8a2b18]">
            {state.message}
          </span>
        ) : null}
      </div>
    </form>
  );
}
