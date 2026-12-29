"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LuClock } from "react-icons/lu";
import { minutesUntil } from "@/lib/date";

interface SessionTimerProps {
  /** When the access token expires, in seconds since 1970 */
  expiresAt: number;
  initialMinutes: number;
}

/** Shows the login time left and opens the login page when it runs out. */
export function SessionTimer({ expiresAt, initialMinutes }: SessionTimerProps) {
  const router = useRouter();
  const [minutes, setMinutes] = useState(initialMinutes);

  useEffect(() => {
    const timer = setInterval(() => {
      setMinutes(minutesUntil(expiresAt));
      if (Date.now() >= expiresAt * 1000) router.replace("/login");
    }, 10_000);
    return () => clearInterval(timer);
  }, [expiresAt, router]);

  return (
    <span
      title="Time left before you need to log in again"
      className="hidden items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-white/90 sm:flex"
    >
      <LuClock aria-hidden="true" className="size-4" />
      {Math.floor(minutes / 60)}h {minutes % 60}m
    </span>
  );
}
