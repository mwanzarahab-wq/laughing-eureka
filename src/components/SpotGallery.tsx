import { useRef, useState } from "react";

// Number of gallery photos per place: /images/spots/<slug>-1.jpg to <slug>-N.jpg
const PHOTO_COUNTS: Record<string, number> = {
  "bojangles": 2,
  "cappello-lusaka": 4,
  "cargo88-hotel": 4,
  "chilenje-house": 4,
  "ciela-resort-spa": 3,
  "coffee-berry": 3,
  "cremosa-zambia": 5,
  "cubana-lusaka": 3,
  "kabwata-cultural-village": 6,
  "kampamba-bush-camp": 3,
  "kukaya-lodge": 5,
  "lechwe-trust-art-gallery": 4,
  "lusaka-national-park": 4,
  "meraki": 2,
  "munda-wanga": 5,
  "nkamba-bay-lodge": 6,
  "prime-venue": 4,
  "radisson-blu-resort-mosi-oa-tunya": 6,
  "sakae-paradise-resort": 5,
  "tazara-memorial-park": 6,
  "unji-resort": 2,
  "whispers-bush-resort": 3,
  "white-arcades": 2,
  "wild-dogs-nature-safaris-lodge": 3,
  "wiseapple-cafe": 5,
  "zambezi-grande": 5,
};

function photosFor(imageUrl: string): string[] {
  const slug = imageUrl.match(/^\/images\/spots\/(.+)\.jpg$/)?.[1];
  const count = slug ? PHOTO_COUNTS[slug] : undefined;
  if (!count) return [imageUrl];
  return Array.from({ length: count }, (_, i) => `/images/spots/${slug}-${i + 1}.jpg`);
}

export function SpotGallery({ imageUrl, name }: { imageUrl: string; name: string }) {
  const photos = photosFor(imageUrl);
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);

  const showNext = () => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: ((index + 1) % photos.length) * el.clientWidth, behavior: "smooth" });
  };

  return (
    <>
      <div
        ref={track}
        onScroll={(e) =>
          setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
        }
        className="flex h-full w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]"
      >
        {photos.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={photos.length > 1 ? `${name}, photo ${i + 1}` : name}
            loading={i === 0 ? "eager" : "lazy"}
            className="h-full w-full shrink-0 snap-center object-cover"
          />
        ))}
      </div>
      {photos.length > 1 && (
        <button
          type="button"
          onClick={showNext}
          aria-label="Next photo"
          className="absolute bottom-4 right-5 z-10 rounded-full bg-black/55 px-3 py-1.5 text-xs font-medium tabular-nums text-white backdrop-blur"
        >
          {index + 1} / {photos.length}
        </button>
      )}
    </>
  );
}
