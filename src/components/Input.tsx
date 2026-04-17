import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { label?: string };

export function Input({ label, id, className = "", ...rest }: Props) {
  const cid = id ?? rest.name;
  return (
    <label className="block gap-1 text-sm">
      {label ? (
        <span className="mb-1 block font-medium text-neutral-700">{label}</span>
      ) : null}
      <input
        id={cid}
        className={`w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 shadow-sm placeholder:text-neutral-400 focus:border-spark-500 focus:outline-none focus:ring-1 focus:ring-spark-500 ${className}`}
        {...rest}
      />
    </label>
  );
}
