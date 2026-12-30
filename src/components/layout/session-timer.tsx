"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Opens the login page when the login time runs out. Shows nothing. */
export function SessionTimer({ expiresAt }: {
  /** When the access token expires, in seconds since 1970 */
  expiresAt: number;
}) {
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      if (Date.now() >= expiresAt * 1000) router.replace("/login");
    }, 10_000);
    return () => clearInterval(timer);
  }, [expiresAt, router]);

  return null;
}
