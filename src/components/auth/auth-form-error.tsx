import type { AuthState } from "@/app/(auth)/actions";

export function AuthFormError({ state }: { state: AuthState }) {
  if (!state.error) return null;

  return (
    <p
      role="alert"
      className="rounded-field bg-red-50 px-4 py-3 text-callout text-red-700"
    >
      {state.error}
    </p>
  );
}

