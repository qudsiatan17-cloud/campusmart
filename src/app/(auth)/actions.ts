"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import bcrypt from "bcryptjs";

import { db } from "@/db";
import { users, vendors } from "@/db/schema";
import { setSession, clearSession } from "@/lib/auth";
import { logEvent } from "@/lib/logger";
import { isSafeRedirect } from "@/lib/session";
import { slugify } from "@/lib/validation";

export type AuthState = {
  error: string;
  fieldErrors?: {
    email?: string[];
    password?: string[];
    name?: string[];
  };
};

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").max(255),
  password: z.string().min(1, "Enter your password").max(200),
});

const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100),
  email: z.string().trim().email("Enter a valid email address").max(255),
  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(200),
  role: z.enum(["buyer", "vendor"]).default("buyer"),
  shopName: z.string().trim().max(120).optional(),
});

type Attempt = { count: number; resetAt: number };

// Process-local login rate limiting (NFR security): 5 attempts per
// email+IP per 15 minutes. For multi-instance production use Redis.
const loginAttempts = new Map<string, Attempt>();
const RATE_LIMIT = 5;
const WINDOW_MS = 15 * 60 * 1000;

function getString(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function checkRateLimit(key: string): boolean {
  const now = Date.now();
  const current = loginAttempts.get(key);
  if (!current || current.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (current.count >= RATE_LIMIT) return false;
  current.count += 1;
  return true;
}

function safeNext(value: string, fallback = "/account"): string {
  // Open-redirect protection: only relative internal paths (M3.2).
  return isSafeRedirect(value) ? value : fallback;
}

export async function loginAction(
  _previousState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = getString(formData, "email").trim().toLowerCase();
  const password = getString(formData, "password");
  const next = getString(formData, "next");

  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) {
    return {
      error: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const headerStore = await headers();
  const ip =
    headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headerStore.get("x-real-ip") ??
    "unknown";

  if (!checkRateLimit(email + "|" + ip)) {
    logEvent("auth.login.rate-limited", {});
    return { error: "Too many login attempts. Try again in 15 minutes." };
  }

  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  const user = rows[0];
  // Same message for unknown email and wrong password (no user enumeration).
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "Invalid email or password." };
  }

  await setSession(user.id, user.role);
  logEvent("auth.login", { role: user.role });
  redirect(safeNext(next, user.role === "vendor" ? "/vendor/dashboard" : user.role === "admin" ? "/admin" : "/account"));
}

export async function registerAction(
  _previousState: AuthState,
  formData: FormData
): Promise<AuthState> {
  const name = getString(formData, "name").trim();
  const email = getString(formData, "email").trim().toLowerCase();
  const password = getString(formData, "password");
  const role = getString(formData, "role") === "vendor" ? "vendor" : "buyer";
  const shopName = getString(formData, "shopName").trim();
  const next = getString(formData, "next");

  const parsed = registerSchema.safeParse({
    name,
    email,
    password,
    role,
    shopName: shopName || undefined,
  });
  if (!parsed.success) {
    return {
      error: "Please correct the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }
  if (role === "vendor" && shopName.length < 2) {
    return { error: "Vendor accounts need a shop name (at least 2 characters)." };
  }

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  if (existing.length > 0) {
    return { error: "An account with this email already exists." };
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const userId = randomUUID();

  try {
    await db.transaction(async (tx) => {
      await tx.insert(users).values({
        id: userId,
        email,
        passwordHash,
        name,
        role,
      });
      if (role === "vendor") {
        const base = slugify(shopName) || "vendor";
        let slug = base;
        for (let i = 2; ; i++) {
          const clash = await tx
            .select({ id: vendors.id })
            .from(vendors)
            .where(eq(vendors.slug, slug))
            .limit(1);
          if (!clash.length) break;
          slug = base + "-" + i;
        }
        // Pending until an admin approves the store (brief section 3).
        await tx.insert(vendors).values({
          id: randomUUID(),
          ownerId: userId,
          slug,
          name: shopName,
          description: null,
          status: "pending",
        });
      }
    });
  } catch {
    return { error: "Could not create your account. Please try again." };
  }

  await setSession(userId, role);
  logEvent("auth.register", { role });
  redirect(
    safeNext(next, role === "vendor" ? "/vendor/dashboard" : "/account")
  );
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/login");
}
