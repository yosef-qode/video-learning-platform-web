import { redirect } from "next/navigation";
import { ChevronIcon } from "@/components/icons";
import { TextRow } from "@/components/dashboard/text-row";
import { canAccess, requireUser } from "@/lib/auth";
import { getTextOverrides } from "@/lib/data";
import { SITE_TEXT_GROUPS, SITE_TEXTS } from "@/lib/site-texts";

export const dynamic = "force-dynamic";

export default async function TextsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser("/dashboard/texts");
  if (!canAccess(user.role, "texts")) redirect("/dashboard");

  const overrides = await getTextOverrides();
  const params = await searchParams;
  const query = (params.q ?? "").trim().toLowerCase();

  const matches = (key: string, label: string, ar: string, en: string) =>
    !query || [key, label, ar, en].some((value) => value.toLowerCase().includes(query));

  const groups = SITE_TEXT_GROUPS.map((group) => ({
    ...group,
    items: SITE_TEXTS.filter(
      (item) =>
        item.group === group.id &&
        matches(item.key, item.labelAr, overrides[item.key]?.ar ?? item.ar, overrides[item.key]?.en ?? item.en),
    ),
  })).filter((group) => group.items.length > 0);

  const editedCount = Object.keys(overrides).length;

  return (
    <div>
      <h1 className="text-2xl font-extrabold">نصوص الموقع</h1>
      <p className="mt-1 max-w-2xl text-[14px] leading-relaxed text-ink-soft">
        كل نص في الصفحات العامة موجود هنا. الحفظ بيحدّث الموقع فورًا، و«رجّع النص الأصلي» بيمسح التعديل ويرجّع النص
        الافتراضي.
      </p>
      <p className="num mt-2 text-[13px] text-ink-soft">
        {SITE_TEXTS.length} نص · {editedCount} معدّل
      </p>

      <form action="/dashboard/texts" method="get" role="search" className="mt-5 flex flex-wrap items-end gap-3">
        <div className="min-w-[240px] flex-1">
          <label className="field-label" htmlFor="q">
            ابحث في النصوص
          </label>
          <input id="q" name="q" type="search" defaultValue={params.q ?? ""} className="field-input" />
        </div>
        <button type="submit" className="btn btn-secondary">
          بحث
        </button>
      </form>

      {groups.length === 0 ? (
        <p className="mt-8 border-t border-line pt-6 text-[14px] text-ink-soft">لا يوجد نص مطابق لكلمة البحث.</p>
      ) : (
        <div className="mt-8 space-y-10">
          {groups.map((group, index) => (
            <details
              key={group.id}
              open={index === 0 || Boolean(query)}
              className="group border-t border-line pt-2"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-2 [&::-webkit-details-marker]:hidden">
                <h2 className="text-[15px] font-bold">
                  {group.labelAr}
                  <span className="num ms-2 text-[12.5px] font-normal text-ink-soft">{group.items.length}</span>
                </h2>
                <ChevronIcon className="size-4 text-ink-soft transition-transform duration-150 group-open:rotate-180" />
              </summary>
              <div className="mt-1">
                {group.items.map((item) => (
                  <TextRow
                    key={item.key}
                    textKey={item.key}
                    label={item.labelAr}
                    defaultAr={item.ar}
                    defaultEn={item.en}
                    initialAr={overrides[item.key]?.ar ?? item.ar}
                    initialEn={overrides[item.key]?.en ?? item.en}
                    overridden={Boolean(overrides[item.key])}
                  />
                ))}
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
