import { NextResponse } from "next/server";
import { getAllClips, getRandomClip, getClipsByGenre } from "@/lib/archive";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const genre = searchParams.get("genre");
  const random = searchParams.get("random");

  if (random === "true") {
    return NextResponse.json(getRandomClip());
  }

  if (genre) {
    return NextResponse.json(getClipsByGenre(genre));
  }

  return NextResponse.json(getAllClips());
}
