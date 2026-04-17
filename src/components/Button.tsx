import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger";
};

export function Button({
  variant = "primary",
  className = "",
  type = "button",
  ...rest
}: Props) {
  const base =
    "inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50";
  const styles =
    variant === "primary"
      ? "bg-spark-600 text-white hover:bg-spark-700 focus-visible:outline-spark-600"
      : variant === "danger"
        ? "bg-red-600 text-white hover:bg-red-700 focus-visible:outline-red-600"
        : "bg-white text-neutral-800 ring-1 ring-neutral-200 hover:bg-neutral-50 focus-visible:outline-spark-600";
  return (
    <button type={type} className={`${base} ${styles} ${className}`} {...rest} />
  );
}
