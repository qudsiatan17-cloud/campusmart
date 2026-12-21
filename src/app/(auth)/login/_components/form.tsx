"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";

import { loginAction } from "@/app/(auth)/actions";
import type { AuthState } from "@/app/(auth)/actions";
import { AuthFormError } from "@/components/auth/auth-form-error";

const initialState: AuthState = { error: "" };

export function AuthForm() {
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState
  );

  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "";

  return (
    <>
      <h1 className="text-headline">Log in</h1>

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={next} />

        <label className="block text-callout">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-1 h-12 w-full rounded-field border border-edge px-3"
          />
        </label>

        {state.fieldErrors?.email?.map((error) => (
          <p key={error} role="alert" className="text-caption text-danger">
            {error}
          </p>
        ))}

        <label className="block text-callout">
          Password
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className="mt-1 h-12 w-full rounded-field border border-edge px-3"
          />
        </label>

        {state.fieldErrors?.password?.map((error) => (
          <p key={error} role="alert" className="text-caption text-danger">
            {error}
          </p>
        ))}

        <AuthFormError state={state} />

        <button
          type="submit"
          disabled={pending}
          className="w-full h-12 rounded-pill bg-accent font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press disabled:opacity-50"
        >
          {pending ? "Logging in..." : "Log in"}
        </button>
      </form>

      <Link
        href={"/register" + (next ? "?next=" + encodeURIComponent(next) : "")}
        className="mt-4 inline-block text-link underline"
      >
        Create an account
      </Link>
    </>
  );
}

