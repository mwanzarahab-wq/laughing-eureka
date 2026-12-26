import { useRef, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { addSpotPhoto, deleteSpotPhoto } from "@/server/spots.functions";

const MAX_PHOTO_BYTES = 3 * 1024 * 1024;
const ACCEPTED_TYPES = new Set<PhotoContentType>([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

interface Photo {
  id: number;
  sourceUrl: string | null;
}

type PhotoFile = File & { type: PhotoContentType };

export function PhotoManager({
  spotId,
  photos,
}: {
  spotId: number;
  photos: Photo[];
}) {
  const router = useRouter();
  const { user } = useAuth();
  const isAdmin = user?.roles?.includes("admin") ?? false;
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useServerFn(addSpotPhoto);
  const remove = useServerFn(deleteSpotPhoto);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingFiles, setPendingFiles] = useState<PhotoFile[]>([]);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const onFilesSelected = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (!files.length) return;

    setError(null);
    setSavedMessage(null);
    try {
      const validFiles: PhotoFile[] = [];
      for (const file of files) {
        if (!isPhotoFile(file)) {
          throw new Error("Choose JPEG, PNG, WebP, or GIF photos.");
        }
        if (file.size > MAX_PHOTO_BYTES) {
          throw new Error("Each photo must be smaller than 3 MB.");
        }
        validFiles.push(file);
      }
      setPendingFiles((pending) => [...pending, ...validFiles]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not select photo.");
    }
  };

  const onSavePhotos = async () => {
    const files = pendingFiles;
    if (!files.length) return;

    setError(null);
    setSavedMessage(null);
    setProgress({ current: 0, total: files.length });
    setBusy(true);
    let savedCount = 0;
    try {
      let saveError: string | null = null;
      try {
        for (let index = 0; index < files.length; index++) {
          const file = files[index];
          setProgress({ current: index + 1, total: files.length });
          const dataUrl = await readAsDataUrl(file);
          await upload({ data: { spotId, contentType: file.type, dataUrl } });
          savedCount++;
          setPendingFiles((pending) => pending.filter((item) => item !== file));
        }
      } catch (err) {
        saveError = err instanceof Error ? err.message : "Could not save photo.";
      }
      if (savedCount > 0) {
        try {
          await router.invalidate();
        } catch {
          setSavedMessage(
            `${savedCount} ${savedCount === 1 ? "photo" : "photos"} saved successfully.`,
          );
          setError("Photos were saved, but the gallery could not refresh. Reload to see them.");
          return;
        }
        setSavedMessage(
          `${savedCount} ${savedCount === 1 ? "photo" : "photos"} saved successfully.`,
        );
      }
      if (saveError) {
        setError(
          savedCount > 0
            ? `Saved ${savedCount} photo${savedCount === 1 ? "" : "s"}, but could not save the remaining photos: ${saveError}`
            : saveError,
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const onRemove = async (photoId: number) => {
    if (!window.confirm("Remove this photo?")) return;
    setError(null);
    setSavedMessage(null);
    setBusy(true);
    try {
      await remove({ data: { spotId, photoId } });
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove photo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mt-7 border-t border-line pt-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-medium text-ink">Photos</h2>
          <p className="mt-1 text-xs text-ink-soft">
            Choose JPEG, PNG, WebP, or GIF · up to 3 MB each
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          <ImagePlus size={16} />
          Choose photos
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          onChange={onFilesSelected}
          className="sr-only"
          aria-label="Choose photos to upload"
        />
      </div>

      {pendingFiles.length > 0 && (
        <div className="mb-4 rounded-2xl bg-paper-soft p-4">
          <p role="status" aria-live="polite" className="text-sm font-medium text-ink">
            {busy
              ? `Saving photo ${progress.current} of ${progress.total}…`
              : `${pendingFiles.length} ${pendingFiles.length === 1 ? "photo" : "photos"} ready to save`}
          </p>
          <ul className="mt-2 space-y-1 text-xs text-ink-soft">
            {pendingFiles.map((file, index) => (
              <li key={`${file.name}-${file.lastModified}-${index}`} className="truncate">
                {file.name}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => void onSavePhotos()}
            disabled={busy}
            className="mt-3 rounded-full bg-ink px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {busy
              ? "Saving…"
              : `Save ${pendingFiles.length === 1 ? "photo" : `${pendingFiles.length} photos`}`}
          </button>
        </div>
      )}

      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {photos.map((photo) => (
            <li key={photo.id} className="relative overflow-hidden rounded-2xl bg-paper-soft">
              <img
                src={photo.sourceUrl ?? `/api/photos/${photo.id}`}
                alt="Spot"
                loading="lazy"
                className="h-32 w-full object-cover"
              />
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => void onRemove(photo.id)}
                  disabled={busy}
                  aria-label="Remove photo"
                  className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-black/65 text-white disabled:opacity-60"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {savedMessage && (
        <p role="status" className="mt-3 text-sm font-medium text-forest">
          {savedMessage}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-clay">
          {error}
        </p>
      )}
    </section>
  );
}

type PhotoContentType = "image/jpeg" | "image/png" | "image/webp" | "image/gif";

function isPhotoContentType(value: string): value is PhotoContentType {
  return ACCEPTED_TYPES.has(value as PhotoContentType);
}

function isPhotoFile(file: File): file is PhotoFile {
  return isPhotoContentType(file.type);
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Could not read photo."));
        return;
      }
      resolve(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read photo."));
    reader.readAsDataURL(file);
  });
}
