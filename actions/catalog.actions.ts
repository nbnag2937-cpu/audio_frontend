"use server";

import { cookies } from "next/headers";
import { apiFetch } from "@/lib/api-client";
import { Category, SeriesItem } from "@/types/catalog";

export type Scope = "admin" | "super";

async function call<T>(
  scope: Scope,
  path: string,
  method = "GET",
  body?: unknown,
): Promise<{ data?: T; error?: string }> {
  const cookieStore = await cookies();
  const token = cookieStore.get(
    scope === "super" ? "super_admin_token" : "admin_token",
  )?.value;
  if (!token) return { error: "Bạn cần đăng nhập lại" };
  try {
    return { data: await apiFetch<T>(path, { token, method, body }) };
  } catch (error) {
    // Tra ve thay vi throw de form hien duoc thong bao that
    return { error: error instanceof Error ? error.message : "Có lỗi xảy ra" };
  }
}

export async function listCategoriesAction() {
  try {
    return await apiFetch<Category[]>("/api/public/categories");
  } catch {
    return [];
  }
}

export async function saveCategoryAction(id: string | null, name: string) {
  return call<unknown>(
    "super",
    id ? `/api/categories/${id}` : "/api/categories",
    id ? "PUT" : "POST",
    { name },
  );
}

export async function deleteCategoryAction(id: string) {
  return call<unknown>("super", `/api/categories/${id}`, "DELETE");
}

export async function listSeriesAction(scope: Scope) {
  return call<SeriesItem[]>(scope, "/api/series");
}

export async function saveSeriesAction(
  scope: Scope,
  id: string | null,
  payload: { name: string; categoryId: string },
) {
  return call<unknown>(
    scope,
    id ? `/api/series/${id}` : "/api/series",
    id ? "PUT" : "POST",
    payload,
  );
}

export async function deleteSeriesAction(scope: Scope, id: string) {
  return call<unknown>(scope, `/api/series/${id}`, "DELETE");
}
