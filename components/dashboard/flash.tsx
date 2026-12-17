const ERRORS: Record<string, string> = {
  missing: "لازم العنوان بالعربي والإنجليزي، والمادة، والمدرّس.",
  section_title: "عنوان القسم بالعربي مطلوب.",
  lecture_title: "عنوان المحاضرة بالعربي مطلوب.",
  failed: "لم يتم الحفظ. جرّب مرة أخرى.",
  file_missing: "اختار ملف الأول.",
  file_too_big: "الملف أكبر من ٥٠ ميجا.",
  file_type: "الملفات المسموحة PDF بس.",
  upload_failed: "الرفع فشل. جرّب تاني، ولو كرر تأكد إن الـ SQL الجديد (0005) متشغّل.",
};

export function Flash({ saved, error }: { saved?: boolean; error?: string }) {
  if (saved) {
    return (
      <p role="status" className="mt-4 border-s-2 border-jade bg-[#e8f1ee] px-3 py-2 text-[13.5px] text-jade">
        تم الحفظ.
      </p>
    );
  }
  if (error) {
    return (
      <p role="alert" className="mt-4 border-s-2 border-[#a3341f] bg-[#fdf3f0] px-3 py-2 text-[13.5px] text-[#8a2b18]">
        {ERRORS[error] ?? ERRORS.failed}
      </p>
    );
  }
  return null;
}
