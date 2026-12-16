"use server";

import { cookies } from "next/headers";
import { apiFetch } from "@/lib/api-client";

export interface AdDefault {
  adLinkUrl: string;
  adImageUrl: string;
}

async function call(
  scope: "admin" | "super",
  body?: AdDefault,
): Promise<{ data?: AdDefault; error?: string }> {
  const cookieStore = await cookies();
  const token = cookieStore.get(
    scope === "super" ? "super_admin_token" : "admin_token",
  )?.value;
  if (!token) return { error: "Bạn cần đăng nhập lại" };
  try {
    const data = await apiFetch<AdDefault>("/api/ad-default", {
      token,
      method: body ? "PUT" : "GET",
      body,
    });
    return { data };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Có lỗi xảy ra" };
  }
}

export async function getAdDefaultAction(scope: "admin" | "super") {
  return call(scope);
}

export async function saveAdDefaultAction(
  scope: "admin" | "super",
  value: AdDefault,
) {
  return call(scope, value);
}
