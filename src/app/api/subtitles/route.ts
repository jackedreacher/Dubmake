import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { searchSubtitles, downloadSubtitle } from "@/lib/opensubtitles";

// Cache directory inside the project (ignored by git via .gitignore)
const CACHE_DIR = path.join(process.cwd(), ".subtitle-cache");

async function getCachedSRT(imdbId: string): Promise<string | null> {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    const file = path.join(CACHE_DIR, `${imdbId}.srt`);
    return await fs.readFile(file, "utf-8");
  } catch {
    return null;
  }
}

async function setCachedSRT(imdbId: string, content: string): Promise<void> {
  await fs.mkdir(CACHE_DIR, { recursive: true });
  const file = path.join(CACHE_DIR, `${imdbId}.srt`);
  await fs.writeFile(file, content, "utf-8");
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const imdbId = searchParams.get("imdbId");

  if (!imdbId) {
    return NextResponse.json({ error: "imdbId required" }, { status: 400 });
  }

  // 1. Check disk cache first (never uses quota)
  const cached = await getCachedSRT(imdbId);
  if (cached) {
    return new NextResponse(cached, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Cache": "HIT",
      },
    });
  }

  // 2. Search OpenSubtitles for the best English subtitle
  const file = await searchSubtitles(imdbId, "en");
  if (!file) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  // 3. Download the SRT (uses 1 daily quota slot)
  const srtContent = await downloadSubtitle(file.file_id);
  if (!srtContent) {
    return NextResponse.json({ error: "download_failed" }, { status: 502 });
  }

  // 4. Cache to disk for future requests
  await setCachedSRT(imdbId, srtContent);

  return new NextResponse(srtContent, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Cache": "MISS",
    },
  });
}
