import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: boolean;
}

export function Input({
  label,
  helperText,
  error,
  className = "",
  ...props
}: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-800 dark:text-gray-200 mb-1.5">
          {label}
        </label>
      )}
      <input
        className={`form-input ${error ? "border-red-500 ring-2 ring-red-200" : "border-gray-200 dark:border-gray-700"} bg-white/80 dark:bg-white/5 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 ${className}`}
        {...props}
      />
      {helperText && (
        <p className={`text-xs mt-1 ${error ? "text-red-500" : "text-gray-500 dark:text-gray-400"}`}>
          {helperText}
        </p>
      )}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, options, className = "", ...props }: SelectProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-800 dark:text-gray-200 mb-1.5">
          {label}
        </label>
      )}
      <select
        className={`form-input ${className} bg-white/80 dark:bg-white/5 text-gray-900 dark:text-gray-100`}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
