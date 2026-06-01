"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import ClipCard from "@/components/ClipCard";
import { getAllClips, getAvailableGenres, getRandomClip } from "@/lib/archive";

export default function Home() {
  const router = useRouter();
  const [selectedGenre, setSelectedGenre] = useState<string>("Tümü");

  const clips = getAllClips();
  const genres = ["Tümü", ...getAvailableGenres()];

  const filteredClips = useMemo(() => {
    if (selectedGenre === "Tümü") return clips;
    return clips.filter((c) => c.genre === selectedGenre);
  }, [clips, selectedGenre]);

  const handleRandomClip = () => {
    const clip = getRandomClip();
    router.push(`/practice/${clip.id}`);
  };

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <div className="bg-gradient-to-b from-amber-900/20 to-gray-950 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-12 lg:py-20">
          <h1 className="text-4xl lg:text-5xl font-bold text-white">
            Dub<span className="text-amber-500">Make</span>
          </h1>
          <p className="text-lg text-gray-400 mt-3 max-w-xl">
            Public domain film klipleriyle Türkçe dublaj pratiği yapın.
            Altyazıyı okuyun, mikrofona kaydedin, kendinizi dinleyin.
          </p>
          <button
            onClick={handleRandomClip}
            className="mt-6 px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-semibold text-lg transition-colors"
          >
            🎲 Rastgele Klip
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Genre filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {genres.map((genre) => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedGenre === genre
                  ? "bg-amber-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200"
              }`}
            >
              {genre}
            </button>
          ))}
        </div>

        {/* Clips grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredClips.map((clip) => (
            <ClipCard key={clip.id} clip={clip} />
          ))}
        </div>

        {filteredClips.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            Bu kategoride klip bulunamadı.
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
          <p>
            Tüm videolar Internet Archive üzerindeki kamu malı (public domain)
            içeriklerden alınmıştır.
          </p>
          <p className="mt-1">
            Bu uygulama eğitim amaçlıdır. Yayın öncesi hukuk danışmanı ile
            lisans kontrolü yapılmalıdır.
          </p>
        </div>
      </footer>
    </main>
  );
}
