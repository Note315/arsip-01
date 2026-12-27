import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "secondary" | "text";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "border border-ink bg-ink text-white hover:bg-cobalt hover:border-cobalt",
  secondary:
    "border border-soft-zinc bg-white text-ink hover:border-ink",
  text: "border border-transparent bg-transparent text-ink hover:text-cobalt",
};

export function Button({
  variant = "primary",
  type = "button",
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-10 items-center justify-center rounded-xs px-4 py-2 text-[12px] font-semibold transition-colors duration-120 ease-out disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${className}`}
      {...props}
    />
  );
}
