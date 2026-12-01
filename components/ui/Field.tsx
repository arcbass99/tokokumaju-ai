import { cloneElement, isValidElement, useId } from "react";
import type {
  InputHTMLAttributes,
  ReactElement,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type FieldWrapperProps = {
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  children: ReactElement<{
    id?: string;
    "aria-describedby"?: string;
    "aria-invalid"?: "true" | "false";
    required?: boolean;
  }>;
};

export function FieldWrapper({
  label,
  description,
  error,
  required = false,
  children,
}: FieldWrapperProps) {
  const generatedId = useId();
  const inputId =
    isValidElement(children) && children.props.id
      ? children.props.id
      : generatedId;
  const hintId = description ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy =
    [hintId, errorId].filter(Boolean).join(" ") || undefined;

  const enhancedChild = isValidElement(children)
    ? cloneElement(children, {
        id: inputId,
        "aria-describedby": describedBy,
        "aria-invalid": error ? "true" : "false",
        ...(required ? { required: true } : {}),
      })
    : children;

  return (
    <div className="block">
      <label
        htmlFor={inputId}
        className="inline-block text-sm font-semibold text-neutral-900"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-red-600">
            *
          </span>
        ) : null}
      </label>

      {description ? (
        <p
          id={hintId}
          className="mt-1 block text-sm leading-6 text-neutral-600"
        >
          {description}
        </p>
      ) : null}

      <div className="mt-2">{enhancedChild}</div>

      {error ? (
        <p
          id={errorId}
          className="mt-2 flex items-start gap-1.5 text-sm font-medium text-red-700"
        >
          <span aria-hidden="true">⚠</span>
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

type TextInputProps = InputHTMLAttributes<HTMLInputElement>;

export function TextInput({ className = "", ...props }: TextInputProps) {
  return (
    <input
      className={`min-h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-base text-neutral-950 transition placeholder:text-neutral-400 focus-visible:border-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 aria-[invalid=true]:border-red-600 aria-[invalid=true]:bg-red-50/40 md:text-sm ${className}`}
      {...props}
    />
  );
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Textarea({ className = "", ...props }: TextareaProps) {
  return (
    <textarea
      className={`min-h-28 w-full resize-y rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-base leading-7 text-neutral-950 transition placeholder:text-neutral-400 focus-visible:border-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 aria-[invalid=true]:border-red-600 aria-[invalid=true]:bg-red-50/40 md:text-sm ${className}`}
      {...props}
    />
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ className = "", children, ...props }: SelectProps) {
  return (
    <select
      className={`min-h-12 w-full rounded-2xl border border-neutral-300 bg-white px-4 py-3 text-base text-neutral-950 transition focus-visible:border-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 aria-[invalid=true]:border-red-600 aria-[invalid=true]:bg-red-50/40 md:text-sm ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
