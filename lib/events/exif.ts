"use client";

// Just enough EXIF reading to tell a front-camera selfie from other photos.
// iPhones record the lens in LensModel, e.g. "iPhone 15 front camera 2.69mm f/1.9".

const LENS_MODEL = 0xa434;
const EXIF_IFD_POINTER = 0x8769;

function readLensModel(view: DataView, tiff: number): string | null {
  const little = view.getUint16(tiff) === 0x4949; // "II" = Intel byte order
  const u16 = (offset: number) => view.getUint16(offset, little);
  const u32 = (offset: number) => view.getUint32(offset, little);

  const entry = (ifd: number, tag: number) => {
    const count = u16(ifd);
    for (let i = 0; i < count; i++) {
      const at = ifd + 2 + i * 12;
      if (u16(at) === tag) return at;
    }
    return -1;
  };

  const exifPointer = entry(tiff + u32(tiff + 4), EXIF_IFD_POINTER);
  if (exifPointer < 0) return null;
  const lens = entry(tiff + u32(exifPointer + 8), LENS_MODEL);
  if (lens < 0) return null;

  const length = u32(lens + 4);
  const start = length <= 4 ? lens + 8 : tiff + u32(lens + 8);
  let text = "";
  for (let i = 0; i < length && start + i < view.byteLength; i++) {
    const code = view.getUint8(start + i);
    if (code === 0) break;
    text += String.fromCharCode(code);
  }
  return text;
}

/** True when a JPEG's EXIF says it came from a front (selfie) camera. */
export async function isFrontCameraPhoto(file: File): Promise<boolean> {
  if (file.type !== "image/jpeg") return false;
  try {
    const view = new DataView(await file.slice(0, 256 * 1024).arrayBuffer());
    if (view.getUint16(0) !== 0xffd8) return false; // not a JPEG
    let offset = 2;
    while (offset + 10 < view.byteLength) {
      const marker = view.getUint16(offset);
      if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) break; // start of image data
      const size = view.getUint16(offset + 2);
      if (marker === 0xffe1 && view.getUint32(offset + 4) === 0x45786966) {
        // "Exif\0\0", then the TIFF header.
        return /front/i.test(readLensModel(view, offset + 10) ?? "");
      }
      offset += 2 + size;
    }
  } catch {
    // Unreadable metadata: treat as an ordinary photo.
  }
  return false;
}
