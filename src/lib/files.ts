// What can be shared in an event or school space. The type is read from the file itself, not from what the browser says.
export const MAX_FILE = 2 * 1024 * 1024;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

const starts = (b: Uint8Array, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);

export function fileType(name: string, b: Uint8Array): string | null {
  if (starts(b, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (starts(b, [0x89, 0x50, 0x4e, 0x47])) return "image/png";
  if (starts(b, [0x47, 0x49, 0x46, 0x38])) return "image/gif";
  if (starts(b, [0x52, 0x49, 0x46, 0x46]) && starts(b, [0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  if (starts(b, [0x25, 0x50, 0x44, 0x46])) return "application/pdf";
  if (/\.(txt|csv|gpx)$/i.test(name) && !b.includes(0)) return "text/plain";
  return null;
}

export const safeName = (name: string) => name.replace(/[^\w .()-]+/g, "_").slice(-80) || "file";
