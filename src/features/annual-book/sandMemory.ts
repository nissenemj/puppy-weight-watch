import sandPhoto from "@/assets/editorial-sand.webp";
import sandPreview from "@/assets/editorial-sand.webp?book-preview";

export type BookPhotoMemory = {
  src: string;
  preview: string;
  width: number;
  height: number;
  alt: string;
  position?: string;
  category: string;
  title: string;
  caption: string;
};

// The home page only uses this spread. Load the others with the book page.
export const sandMemory: BookPhotoMemory = {
  src: sandPhoto,
  preview: sandPreview,
  width: 640,
  height: 853,
  alt: "Pentu seisoo hiekalla kieli ulkona ja hiekkaa kuonossaan.",
  category: "Ulkoilu",
  title: "Hiekkaa kuonossa.",
  caption: "Kieli ulkona ja tassut keskellä hiekkakasaa.",
};
