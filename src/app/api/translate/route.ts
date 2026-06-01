import { NextResponse } from "next/server";

const GOOGLE_TRANSLATE_URL =
  "https://translate.googleapis.com/translate_a/single";

async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const params = new URLSearchParams({
    client: "gtx",
    sl: sourceLang,
    tl: targetLang,
    dt: "t",
    q: text,
  });

  const response = await fetch(`${GOOGLE_TRANSLATE_URL}?${params}`);
  if (!response.ok) return text;

  const data = await response.json();
  if (!Array.isArray(data) || !Array.isArray(data[0])) return text;

  return data[0]
    .filter((item: unknown) => Array.isArray(item) && item[0])
    .map((item: unknown[]) => item[0])
    .join("");
}

export async function POST(request: Request) {
  const { texts, sourceLang = "en", targetLang = "tr" } = await request.json();

  if (!Array.isArray(texts) || texts.length === 0) {
    return NextResponse.json(
      { error: "texts array is required" },
      { status: 400 }
    );
  }

  const batchSize = 10;
  const translations: string[] = [];

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map((text: string) => translateText(text, sourceLang, targetLang))
    );
    translations.push(...results);
  }

  return NextResponse.json({ translations });
}
