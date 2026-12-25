import { useRef, useState } from "react";

function photosFor(imageUrl: string): string[] {
  if (!imageUrl) return [];
  return [imageUrl];
}

export function SpotGallery({
  imageUrl,
  name,
  extraPhotos = [],
}: {
  imageUrl: string;
  name: string;
  extraPhotos?: { id: number; url: string }[];
}) {
  const photos = extraPhotos.length
    ? extraPhotos.map((photo) => photo.url)
    : photosFor(imageUrl);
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
