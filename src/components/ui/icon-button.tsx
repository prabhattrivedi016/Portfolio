import type { ComponentProps } from "react";

interface IconButtonProps extends ComponentProps<"button"> {
  label: string;
}

const IconButton = ({ label, className = "", ...props }: IconButtonProps) => (
  <button
    type="button"
    aria-label={label}
    className={`grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg text-[#0b5394] hover:bg-white focus-visible:outline-2 focus-visible:outline-blue-500 ${className}`}
    {...props}
  />
);

export default IconButton;
