"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";

import { registerAction, type AuthState } from "@/app/(auth)/actions";
import { AuthFormError } from "@/components/auth/auth-form-error";

const initialState: AuthState = { error: "" };
const field = "mt-1 h-12 w-full rounded-field border border-edge px-3";

export function AuthForm() {
  const [state, formAction, pending] = useActionState(
    registerAction,
    initialState
  );
  const [role, setRole] = useState<"buyer" | "vendor">("buyer");
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "";

  return (
    <>
      <h1 className="text-headline">Create an account</h1>

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={next} />

        <label className="block text-callout">
          Full name
          <input
            name="name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            className={field}
          />
        </label>
        {state.fieldErrors?.name?.map((error) => (
          <p key={error} role="alert" className="text-caption text-danger">
            {error}
          </p>
        ))}

        <label className="block text-callout">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            className={field}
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
            autoComplete="new-password"
            required
            minLength={8}
            className={field}
          />
        </label>
        {state.fieldErrors?.password?.map((error) => (
          <p key={error} role="alert" className="text-caption text-danger">
            {error}
          </p>
        ))}

        <label className="block text-callout">
          Account type
          <select
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value as "buyer" | "vendor")}
            className={field}
          >
            <option value="buyer">Buyer — reserve and review</option>
            <option value="vendor">Vendor — sell on CampusMart</option>
          </select>
        </label>

        {role === "vendor" && (
          <label className="block text-callout">
            Shop name
            <input
              name="shopName"
              type="text"
              required
              minLength={2}
              maxLength={120}
              placeholder="e.g. Ali Books"
              className={field}
            />
            <span className="mt-1 block text-caption text-ink-muted">
              Your store starts as pending until an admin approves it.
            </span>
          </label>
        )}

        <AuthFormError state={state} />

        <button
          type="submit"
          disabled={pending}
          className="w-full h-12 rounded-pill bg-accent font-medium text-white transition-colors hover:bg-accent-hover active:bg-accent-press disabled:opacity-50"
        >
          {pending ? "Creating account..." : "Create account"}
        </button>
      </form>

      <Link
        href={"/login" + (next ? "?next=" + encodeURIComponent(next) : "")}
        className="mt-4 inline-block text-link underline"
      >
        Already have an account? Log in
      </Link>
    </>
  );
}
