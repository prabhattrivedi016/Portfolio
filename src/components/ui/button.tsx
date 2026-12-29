import type { ComponentProps } from "react";
import Spinner from "@/components/ui/spinner";

const baseClass =
  "inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 disabled:pointer-events-none disabled:opacity-60 dark:focus-visible:outline-zinc-50";

const variantClass = {
  primary: "save-btn",
  secondary:
    "cursor-pointer rounded-lg border border-zinc-300 bg-white px-4 py-2 text-base font-semibold transition active:scale-98 text-zinc-950 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50 dark:hover:bg-zinc-800",
};

interface ButtonProps extends ComponentProps<"button"> {
  variant?: keyof typeof variantClass;
  /** Shows a spinner and blocks clicks */
  isLoading?: boolean;
}

/**
 * Accepts every native <button> prop, including `ref`.
 * Defaults to type="button"; pass type="submit" to submit a form.
 */
const Button = ({
  variant = "primary",
  type = "button",
  className = "",
  isLoading = false,
  disabled,
  children,
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={`${baseClass} ${variantClass[variant]} ${className}`}
    disabled={disabled || isLoading}
    {...props}
  >
    {isLoading && <Spinner />}
    {children}
  </button>
);

export default Button;
