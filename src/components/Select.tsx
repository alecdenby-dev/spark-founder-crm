import type { SelectHTMLAttributes } from "react";

type Props = SelectHTMLAttributes<HTMLSelectElement> & { label?: string };

export function Select({ label, id, className = "", children, ...rest }: Props) {
  const cid = id ?? rest.name;
  return (
    <label className="block gap-1 text-sm">
      {label ? (
        <span className="mb-1 block font-medium text-neutral-700">{label}</span>
      ) : null}
      <select
        id={cid}
        className={`w-full rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-sm text-neutral-900 shadow-sm focus:border-spark-500 focus:outline-none focus:ring-1 focus:ring-spark-500 ${className}`}
        {...rest}
      >
        {children}
      </select>
    </label>
  );
}
