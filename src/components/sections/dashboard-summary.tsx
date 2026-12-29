import Link from "next/link";
import { sections } from "@/config/sections";
import { formatIndiaDateTime } from "@/lib/date";
import { requireSession } from "@/lib/session";
import { getDashboard } from "@/services/dashboard-service";

/** A card for each section and the latest changes of the logged-in user. */
export async function DashboardSummary() {
  const { userId } = await requireSession();
  const { counts, changes } = await getDashboard(userId);

  return (
    <>
      <ul className="mt-2 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {Object.entries(sections).map(([key, { label, href, icon: Icon }]) => {
          const count = counts.find((item) => item.section === key);
          return (
            <li key={key}>
              <Link
                href={href}
                className="flex h-full flex-col gap-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-[#0b5394] focus-visible:outline-2 focus-visible:outline-[#0b5394]"
              >
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                  <Icon
                    aria-hidden="true"
                    className="size-5 shrink-0 text-[#0b5394]"
                  />
                  {label}
                </span>
                <span className="text-3xl font-bold text-[#0f3a6b]">
                  {count?.total ?? 0}
                </span>
                <span className="text-[13px] text-slate-600">
                  {count
                    ? `${count.active} active, ${count.total - count.active} inactive`
                    : "Nothing added yet"}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <section className="mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <h2 className="px-4 py-3 font-bold">Latest changes</h2>
        {changes.length > 0 ? (
          <table className="w-full text-left text-sm">
            <thead className="bg-[#eff6ff] text-[#0f3a6b]">
              <tr>
                <th className="py-3 pl-4">#</th>
                <th className="px-2">Item</th>
                <th className="px-2">Section</th>
                <th className="hidden px-2 md:table-cell">Change</th>
                <th className="hidden px-2 md:table-cell">By</th>
                <th className="px-2 pr-4">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {changes.map((change, index) => (
                <tr key={index}>
                  <td className="py-2.5 pl-4">{index + 1}</td>
                  <td className="px-2 font-semibold wrap-anywhere">
                    {change.title}
                  </td>
                  <td className="px-2">
                    <Link
                      href={sections[change.section].href}
                      className="text-[#0b5394] hover:underline"
                    >
                      {sections[change.section].label}
                    </Link>
                  </td>
                  <td className="hidden px-2 md:table-cell">{change.action}</td>
                  <td className="hidden px-2 md:table-cell">
                    {change.changedBy}
                  </td>
                  <td className="px-2 pr-4">
                    {formatIndiaDateTime(change.changedOn)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="px-4 pb-4 text-slate-600">
            Nothing added yet. Open a section above to add your first item.
          </p>
        )}
      </section>
    </>
  );
}
