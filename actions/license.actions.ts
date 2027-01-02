"use server";

import { cookies } from "next/headers";
import { apiFetch } from "@/lib/api-client";

export interface LicenseKey {
  id: string;
  code: string;
  note: string;
  days: number;
  locked: boolean;
  hasMachine: boolean;
  activatedAt: string | null;
  expiresAt: string | null;
  lastSeenAt: string | null;
  createdAt: string;
}

export interface LicenseList {
  ready: boolean;
  now: string;
  keys: LicenseKey[];
}

export type LicenseChange =
  | { action: "lock" | "unlock" | "release" }
  | { action: "note"; note: string }
  | { action: "extend"; days: number };

interface Result<T> {
  data?: T;
  error?: string;
}

async function call<T>(
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<Result<T>> {
  const token = (await cookies()).get("super_admin_token")?.value;
  if (!token) return { error: "Bạn cần đăng nhập lại" };
  try {
    return { data: await apiFetch<T>(path, { token, method, body }) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Có lỗi xảy ra" };
  }
}

export async function listLicensesAction() {
  return call<LicenseList>("/api/licenses", "GET");
}

export async function createLicensesAction(payload: {
  count: number;
  days: number;
  note: string;
}) {
  return call<{ codes: string[] }>("/api/licenses", "POST", payload);
}

export async function changeLicenseAction(id: string, change: LicenseChange) {
  return call<null>(`/api/licenses/${encodeURIComponent(id)}`, "PATCH", change);
}

export async function deleteLicenseAction(id: string) {
  return call<null>(`/api/licenses/${encodeURIComponent(id)}`, "DELETE");
}
