"use client";

import { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import clsx from "clsx";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-[var(--color-ink)]">
        {label}
      </label>
      <input
        id={id}
        className={clsx(
          "rounded-xl border-2 bg-white px-4 py-3 text-base outline-none transition-colors placeholder:text-black/30",
          error ? "border-[var(--color-burgundy)]" : "border-black/10 focus:border-[var(--color-forest)]",
          className
        )}
        {...props}
      />
      {error && <span className="text-sm text-[var(--color-burgundy)]">{error}</span>}
    </div>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export function Select({ label, error, options, placeholder, className, id, ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-[var(--color-ink)]">
        {label}
      </label>
      <select
        id={id}
        className={clsx(
          "rounded-xl border-2 bg-white px-4 py-3 text-base outline-none transition-colors",
          error ? "border-[var(--color-burgundy)]" : "border-black/10 focus:border-[var(--color-forest)]",
          className
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error && <span className="text-sm text-[var(--color-burgundy)]">{error}</span>}
    </div>
  );
}
