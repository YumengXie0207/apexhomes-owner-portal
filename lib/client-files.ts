/**
 * Turning a picked file into something the in-memory store can hold.
 *
 * Runs in the browser, on purpose. A phone photo is several megabytes of
 * detail nobody looks at in a progress note, and sending it whole would both
 * blow the server action's body limit and park it in memory for the rest of
 * the server's life. Shrinking it here means what crosses the wire is already
 * the size it will be displayed at.
 */

export interface Attachment {
  name: string;
  url: string;
  mime: string;
  /** Bytes after shrinking, which is what is actually stored. */
  size: number;
}

/** Longest edge, in pixels, that a stored photo keeps. */
const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.82;

/** Anything bigger than this is refused rather than quietly truncated. */
export const MAX_BYTES = 10 * 1024 * 1024;

export const isImageFile = (file: File) =>
  file.type.startsWith("image/") && file.type !== "image/svg+xml";

const readAsDataURL = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("read failed"));
    reader.readAsDataURL(file);
  });

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("not a readable image"));
    image.src = url;
  });

/** Rough byte count of a data URL's payload. */
const dataUrlBytes = (url: string) => {
  const base64 = url.slice(url.indexOf(",") + 1);
  return Math.round((base64.length * 3) / 4);
};

async function shrinkImage(file: File): Promise<Attachment> {
  const original = await readAsDataURL(file);
  const image = await loadImage(original);

  const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));
  // Already small enough: re-encoding would only lose detail for nothing.
  if (scale === 1 && dataUrlBytes(original) <= 900_000) {
    return {
      name: file.name,
      url: original,
      mime: file.type,
      size: dataUrlBytes(original),
    };
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas unavailable");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const url = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  return {
    name: file.name.replace(/\.(png|heic|heif|webp|tiff?)$/i, ".jpg"),
    url,
    mime: "image/jpeg",
    size: dataUrlBytes(url),
  };
}

export async function fileToAttachment(file: File): Promise<Attachment> {
  if (isImageFile(file)) return shrinkImage(file);

  if (file.size > MAX_BYTES) {
    throw new Error(
      `${file.name} is ${formatBytes(file.size)} — the limit here is ${formatBytes(MAX_BYTES)}.`,
    );
  }
  const url = await readAsDataURL(file);
  return {
    name: file.name,
    url,
    mime: file.type || "application/octet-stream",
    size: file.size,
  };
}

/**
 * A name for a file that arrived without a useful one.
 *
 * Every screenshot pasted from the clipboard is called "image.png", so a
 * milestone with four of them ends up with four identical rows. The date and
 * time at least say which is which.
 */
export function pastedName(file: File): string {
  const stamp = new Date()
    .toLocaleString("sv-SE")
    .replace(/[: ]/g, "-")
    .slice(0, 19);
  const ext = file.name.includes(".") ? file.name.split(".").pop() : "png";
  return `pasted-${stamp}.${ext}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
