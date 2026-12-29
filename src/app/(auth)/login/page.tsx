import type { Metadata } from "next";
import { LoginForm } from "@/components/forms/login-form";

export const metadata: Metadata = {
  title: "Log in",
  robots: { index: false, follow: false },
};

export default function Login() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-4 py-10 font-sans sm:px-6 dark:bg-black">
      <div className="w-full max-w-md sm:rounded-2xl sm:border sm:border-zinc-200 sm:bg-white sm:p-10 sm:shadow-sm dark:sm:border-zinc-800 dark:sm:bg-zinc-950">
        <h1 className="mb-8 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-zinc-50">
          Log in
        </h1>
        <LoginForm />
      </div>
    </main>
  );
}
