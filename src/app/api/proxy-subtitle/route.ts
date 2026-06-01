import { NextResponse } from "next/server";

const ALLOWED_HOST = "archive.org";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const url = searchParams.get("url");

  if (!url) {
    return NextResponse.json({ error: "url required" }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return NextResponse.json({ error: "invalid url" }, { status: 400 });
  }

  if (!parsed.hostname.endsWith(ALLOWED_HOST)) {
    return NextResponse.json({ error: "forbidden host" }, { status: 403 });
  }

  const res = await fetch(url, {
    headers: { "User-Agent": "DubMake/1.0" },
    redirect: "follow",
  });

  if (!res.ok) {
    return new NextResponse("upstream error", { status: res.status });
  }

  const text = await res.text();
  return new NextResponse(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
