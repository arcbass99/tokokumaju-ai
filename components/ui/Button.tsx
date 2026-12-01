import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSurface = "light" | "dark";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: ButtonVariant;
  surface?: ButtonSurface;
};

const variantClasses: Record<ButtonSurface, Record<ButtonVariant, string>> = {
  light: {
    primary: "bg-neutral-950 text-white hover:bg-neutral-800",
    secondary:
      "border border-neutral-300 bg-white text-neutral-950 hover:bg-neutral-100",
    ghost: "text-neutral-700 hover:bg-neutral-100",
  },
  dark: {
    primary: "bg-white text-neutral-950 hover:bg-neutral-200",
    secondary:
      "border border-white/20 bg-white/10 text-white hover:bg-white/15",
    ghost: "text-neutral-200 hover:bg-white/10",
  },
};

export function Button({
  children,
  variant = "primary",
  surface = "light",
  className = "",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex min-h-11 items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <button
      className={`${base} ${variantClasses[surface][variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
