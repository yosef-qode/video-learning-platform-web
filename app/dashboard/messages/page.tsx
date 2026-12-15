import { redirect } from "next/navigation";
import { canAccess, requireUser } from "@/lib/auth";
import { listMessages } from "@/lib/data";
import { formatDate } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const TOPICS: Record<string, string> = { plan: "اشتراك", course: "كورس", other: "عام" };

export default async function DashboardMessages() {
  const user = await requireUser("/dashboard/messages");
  if (!canAccess(user.role, "messages")) redirect("/dashboard");
  const messages = await listMessages();

  return (
    <div>
      <h1 className="text-2xl font-extrabold">الرسائل</h1>
      <p className="num mt-1 text-[14px] text-ink-soft">
        {messages.length} رسالة · {messages.filter((message) => message.status === "new").length} جديدة
      </p>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {messages.map((message) => (
          <li key={message.id} className="py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[15px] font-semibold">
                {message.name}
                <span className="ms-2 rounded-[2px] bg-paper-deep px-1.5 py-0.5 text-[11.5px] font-normal text-ink-soft">
                  {TOPICS[message.topic] ?? message.topic}
                </span>
                {message.status === "new" ? (
                  <span className="ms-2 rounded-[2px] bg-[#f6efd8] px-1.5 py-0.5 text-[11.5px] font-normal text-gold-deep">
                    جديدة
                  </span>
                ) : null}
              </p>
              <p className="num text-[12.5px] text-ink-soft">{formatDate(message.createdAt, "ar")}</p>
            </div>
            <p className="mt-1 text-[14px] leading-relaxed">{message.body}</p>
            <p className="num mt-1 flex flex-wrap gap-x-4 text-[12.5px] text-ink-soft">
              <span dir="ltr">{message.phone}</span>
              {message.email ? <span dir="ltr">{message.email}</span> : null}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
