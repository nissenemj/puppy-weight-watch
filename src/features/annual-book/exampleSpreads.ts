import ballPhoto from "@/assets/editorial-ball.webp";
import ballPreview from "@/assets/editorial-ball.webp?book-preview";
import snowPhoto from "@/assets/editorial-snow.webp";
import snowPreview from "@/assets/editorial-snow.webp?book-preview";
import { sandMemory, type BookPhotoMemory } from "./sandMemory";

export const exampleSpreads: { label: string; memory: BookPhotoMemory }[] = [
  { label: "Hiekka", memory: sandMemory },
  {
    label: "Pallo",
    memory: {
      src: ballPhoto,
      preview: ballPreview,
      width: 860,
      height: 645,
      alt: "Pentu makaa lattialla vihreä pallo tassujensa välissä.",
      position: "42% 32%",
      category: "Kotona",
      title: "Pallo tassujen välissä.",
      caption: "Vihreä pallo tassujen välissä, kuono melkein lattiassa.",
    },
  },
  {
    label: "Lumi",
    memory: {
      src: snowPhoto,
      preview: snowPreview,
      width: 768,
      height: 1024,
      alt: "Kaksi koiraa seisoo lumessa ulkoilutakeissa.",
      position: "48% 74%",
      category: "Yhdessä",
      title: "Lumiset kuonot.",
      caption: "Kaksi takkia, kahdeksan tassua ja kaksi lumista kuonoa.",
    },
  },
];
