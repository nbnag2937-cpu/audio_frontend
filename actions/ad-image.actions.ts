"use server";

import { cookies } from "next/headers";
import { apiFetch } from "@/lib/api-client";

// Tra ve { error } thay vi throw, de form hien duoc thong bao that (production an loi bi throw)
export async function uploadAdImageAction(
  formData: FormData,
): Promise<{ url?: string; error?: string }> {
  const cookieStore = await cookies();
  const token =
    cookieStore.get("admin_token")?.value ??
    cookieStore.get("super_admin_token")?.value;
  if (!token) return { error: "Bạn cần đăng nhập lại" };
  try {
    return await apiFetch<{ url: string }>("/api/audios/ad-image", {
      method: "POST",
      token,
      body: formData,
    });
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Không tải được ảnh",
    };
  }
}
