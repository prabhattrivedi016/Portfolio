import { LuCreditCard, LuMoon, LuSun, LuSunrise, LuSunset } from "react-icons/lu";
import { walletBalance } from "@/data/dashboard";
import { getIndiaNow } from "@/lib/date";
import { requireSession } from "@/lib/session";

function getGreeting(hour: number) {
  if (hour < 5) return { text: "Good night", Icon: LuMoon };
  if (hour < 12) return { text: "Good morning", Icon: LuSunrise };
  if (hour < 17) return { text: "Good afternoon", Icon: hour < 15 ? LuSun : LuSunset };
  return { text: "Good evening", Icon: LuSunset };
}

export async function GreetingCard() {
  const { username } = await requireSession();
  const { hour, date } = getIndiaNow();
  const { text, Icon } = getGreeting(hour);

  return (
    <section className="relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 pl-6 shadow-sm sm:p-6 sm:pl-8 md:flex-row md:items-center">
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1.5 bg-linear-to-b from-[#0f3a6b] to-sky-400"
      />
      <span
        aria-hidden="true"
        className="absolute -top-20 right-44 hidden md:block size-52 rounded-full bg-slate-100"
      />
      <span
        aria-hidden="true"
        className="absolute -top-6 -right-8 hidden md:block size-60 rounded-full bg-sky-50"
      />

      <div className="relative flex min-w-0 flex-1 items-center gap-4">
        <span className="grid size-13 shrink-0 place-items-center rounded-xl border border-amber-200 bg-amber-50 text-amber-500">
          <Icon aria-hidden="true" className="size-7" />
        </span>
        <div className="min-w-0">
          <h2 className="text-xl font-bold wrap-break-word text-[#0f3a6b] sm:text-3xl">
            {text}, <span className="capitalize">{username}</span>
          </h2>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">
            {date} · Here is today&apos;s activity
          </p>
        </div>
      </div>

      <div className="relative flex shrink-0 items-center gap-3">
        <button
          type="button"
          className="flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-sky-400 px-5 font-semibold text-slate-950 shadow-sm hover:bg-sky-300"
        >
          <LuCreditCard aria-hidden="true" className="size-5" />
          Wallet
        </button>
        <span className="flex h-11 items-center rounded-lg border border-green-200 bg-green-50 px-4 font-bold text-green-700">
          ₹ {walletBalance.toLocaleString("en-IN")} /-
        </span>
      </div>
    </section>
  );
}
