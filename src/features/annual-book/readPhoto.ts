import { validatePuppyImage } from "@/services/puppyBookStorage";
import { encodeBookImage } from "./imageEncoding";

export async function readPhoto(file: File) {
  const invalid = validatePuppyImage(file);
  if (invalid) throw new Error(invalid);
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => {
      throw new Error("Kuvaa ei voitu avata. Valitse toinen kuva.");
    });
    return encodeBookImage(image);
  } finally {
    URL.revokeObjectURL(url);
  }
}
