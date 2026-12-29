"use client";

import { useState, useTransition, type SubmitEvent } from "react";
import { z } from "zod";
import Button from "@/components/ui/button";
import InputField from "@/components/ui/input-field";
import { loginSchema, type LoginErrors } from "@/validation/login-schema";

export function LoginForm() {
  const [errors, setErrors] = useState<LoginErrors>({});
  const [formError, setFormError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Without this, the browser would submit the password in the URL.
    event.preventDefault();
    const result = loginSchema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    );
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    setFormError(undefined);
    if (!result.success) return;
    startTransition(async () => {
      try {
        const response = await fetch("/api/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(result.data),
        });
        const data = await response.json();
        // Full page load, so nothing of a previous user stays in memory.
        if (data.success) window.location.replace("/loginDashboard");
        else setFormError(data.message);
      } catch {
        setFormError("Unable to log in right now. Please try again.");
      }
    });
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
    >
      <InputField label="UserName" required error={errors.username?.[0]}>
        <input
          id="username"
          type="text"
          name="username"
          placeholder="Enter your username"
          className="input-field"
        />
      </InputField>

      <InputField label="Password" required error={errors.password?.[0]}>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            placeholder="Enter your password"
            className="input-field pr-18"
          />
          <button
            type="button"
            onClick={() => setShowPassword((shown) => !shown)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-controls="password"
            className="absolute inset-y-0 right-0 cursor-pointer rounded-lg px-4 text-sm font-medium text-zinc-600 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50 dark:focus-visible:outline-zinc-50"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </InputField>

      {formError && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {formError}
        </p>
      )}

      <Button type="submit" isLoading={isPending} className="mt-1 w-full">
        {isPending ? "Logging in..." : "Log in"}
      </Button>
    </form>
  );
}
