import { NextResponse } from "next/server";

const ALLOWED_HOST = /(^|\.)tiktok\.com$/i;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get("url");

  if (!targetUrl) {
    return NextResponse.json({ error: "Thiếu tham số url" }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(targetUrl);
  } catch {
    return NextResponse.json({ error: "Link không hợp lệ" }, { status: 400 });
  }

  if (!ALLOWED_HOST.test(parsed.hostname)) {
    return NextResponse.json(
      { error: "Hiện chỉ hỗ trợ link TikTok Shop" },
      { status: 400 },
    );
  }

  try {
    const res = await fetch(targetUrl, {
      redirect: "follow", // đi theo link rút gọn vt.tiktok.com
      headers: {
        "User-Agent": UA,
        "Accept-Language": "vi-VN,vi;q=0.9",
      },
    });

    if (!res.ok) {
      console.error("[product-image] TikTok trả status", res.status, targetUrl);
      return NextResponse.json({
        imageUrl: null,
        error: `TikTok trả về ${res.status}`,
      });
    }

    const html = await res.text();

    const ogImageMatch =
      html.match(
        /<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i,
      ) ||
      html.match(
        /<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i,
      ) ||
      html.match(
        /<meta[^>]*name=["']twitter:image["'][^>]*content=["']([^"']+)["']/i,
      );

    const imageUrl = ogImageMatch
      ? ogImageMatch[1].replace(/&amp;/g, "&")
      : null;

    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error("[product-image] lỗi fetch:", error);
    return NextResponse.json({ imageUrl: null, error: "Không tải được trang" });
  }
}
