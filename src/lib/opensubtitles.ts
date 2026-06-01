const BASE_URL = "https://api.opensubtitles.com/api/v1";
const API_KEY = process.env.OPENSUBTITLES_API_KEY ?? "";

const HEADERS = {
  "Api-Key": API_KEY,
  "User-Agent": "DubMake v1.0",
  "Content-Type": "application/json",
};

interface OSFile {
  file_id: number;
  file_name: string;
}

interface OSSubtitle {
  id: string;
  attributes: {
    language: string;
    release: string;
    download_count: number;
    ratings: number;
    files: OSFile[];
    feature_details: { title: string; year: number };
  };
}

export async function searchSubtitles(
  imdbId: string,
  language = "en"
): Promise<OSFile | null> {
  const params = new URLSearchParams({
    imdb_id: imdbId.replace("tt", ""),
    languages: language,
    type: "movie",
    order_by: "download_count",
  });

  const res = await fetch(`${BASE_URL}/subtitles?${params}`, { headers: HEADERS });
  if (!res.ok) return null;

  const data = await res.json();
  const results: OSSubtitle[] = data.data ?? [];

  // Pick highest download_count subtitle that has files
  const best = results.find((r) => r.attributes.files.length > 0);
  return best?.attributes.files[0] ?? null;
}

export async function downloadSubtitle(fileId: number): Promise<string | null> {
  const res = await fetch(`${BASE_URL}/download`, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify({ file_id: fileId }),
  });
  if (!res.ok) return null;

  const data = await res.json();
  const link: string = data.link;
  if (!link) return null;

  const srtRes = await fetch(link);
  if (!srtRes.ok) return null;

  return srtRes.text();
}
