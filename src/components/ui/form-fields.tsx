import { ChevronDown, CircleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Accessible, Apple-style form controls (WCAG 1.3.1 / 3.3.1 / 4.1.2):
 *  - every control has a visible <label> tied to it with htmlFor/id
 *  - hints and errors are linked with aria-describedby
 *  - errors set aria-invalid and are announced with role="alert"
 *  - 48px tall, 17px text (no zoom on iOS), border colour with ≥ 3:1 contrast
 */

const control =
  "w-full rounded-field border border-edge bg-canvas px-4 text-body text-ink " +
  "placeholder:text-ink-muted transition-[border-color,box-shadow] duration-200 ease-apple " +
  "focus-visible:border-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/25 " +
  "aria-[invalid=true]:border-danger aria-[invalid=true]:focus-visible:ring-danger/20 " +
  "disabled:bg-canvas-alt disabled:text-ink-muted";

type FieldMeta = { label: string; hint?: string; error?: string };

/** Label + control slot + hint/error. Shared by TextField, TextAreaField and SelectField. */
function FieldShell({
  id,
  label,
  hint,
  error,
  className,
  children,
}: FieldMeta & { id: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-callout font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-callout text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="flex items-center gap-1.5 text-callout text-danger">
          <CircleAlert aria-hidden strokeWidth={1.75} className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

/** Builds the aria-describedby value that points at whichever helper text is visible. */
function describedBy(id: string, { hint, error }: Pick<FieldMeta, "hint" | "error">) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

type TextFieldProps = FieldMeta & Omit<ComponentProps<"input">, "id"> & { name: string; id?: string };

export function TextField({ label, hint, error, className, name, id, ...props }: TextFieldProps) {
  const fieldId = id ?? name;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={className}>
      <input
        id={fieldId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, { hint, error })}
        className={cn(control, "h-12")}
        {...props}
      />
    </FieldShell>
  );
}

type TextAreaFieldProps = FieldMeta &
  Omit<ComponentProps<"textarea">, "id"> & { name: string; id?: string };

export function TextAreaField({ label, hint, error, className, name, id, ...props }: TextAreaFieldProps) {
  const fieldId = id ?? name;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={className}>
      <textarea
        id={fieldId}
        name={name}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, { hint, error })}
        className={cn(control, "min-h-28 resize-y py-3")}
        {...props}
      />
    </FieldShell>
  );
}

type SelectFieldProps = FieldMeta & Omit<ComponentProps<"select">, "id"> & { name: string; id?: string };

/** Native <select> (best accessibility and mobile behaviour) with a custom chevron. */
export function SelectField({ label, hint, error, className, name, id, children, ...props }: SelectFieldProps) {
  const fieldId = id ?? name;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={className}>
      <div className="relative">
        <select
          id={fieldId}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, { hint, error })}
          className={cn(control, "h-12 appearance-none pr-11")}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          strokeWidth={1.75}
          className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-ink-muted"
        />
      </div>
    </FieldShell>
  );
}
