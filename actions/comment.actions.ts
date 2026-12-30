"use server";

import { cookies } from "next/headers";
import { apiFetch } from "@/lib/api-client";

export interface AdminComment {
  id: string;
  authorName: string;
  content: string;
  createdAt: string;
  audioId: string;
  audioTitle: string;
  commenterId: string;
  isReply: boolean;
  isAdmin: boolean;
}

type Scope = "admin" | "super";

async function call<T>(
  scope: Scope,
  path: string,
  method: "GET" | "DELETE" | "POST",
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
    return { error: error instanceof Error ? error.message : "Có lỗi xảy ra" };
  }
}

export async function listAdminCommentsAction(scope: Scope) {
  return call<AdminComment[]>(scope, "/api/comments", "GET");
}

export async function deleteCommentAction(scope: Scope, id: string) {
  return call<null>(scope, `/api/comments/${id}`, "DELETE");
}

export async function blockCommenterAction(scope: Scope, id: string) {
  return call<null>(scope, `/api/comments/${id}/block`, "POST");
}

export async function replyAsAdminAction(
  scope: Scope,
  id: string,
  content: string,
) {
  return call<{ id: string }>(scope, `/api/comments/${id}/reply`, "POST", {
    content,
  });
}
