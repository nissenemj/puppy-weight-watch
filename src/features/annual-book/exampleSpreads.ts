import ballPhoto from "@/assets/editorial-ball.webp";
import sandPhoto from "@/assets/editorial-sand.webp";
import snowPhoto from "@/assets/editorial-snow.webp";

export type BookPhotoMemory = {
  src: string;
  width: number;
  height: number;
  alt: string;
  position?: string;
  category: string;
  title: string;
  caption: string;
};

export const sandMemory: BookPhotoMemory = {
  src: sandPhoto,
  width: 640,
  height: 853,
  alt: "Pentu seisoo hiekalla kieli ulkona ja hiekkaa kuonossaan.",
  category: "Ulkoilu",
  title: "Hiekkaa kuonossa.",
  caption: "Kieli ulkona ja tassut keskellä hiekkakasaa.",
};

export const exampleSpreads: { label: string; memory: BookPhotoMemory }[] = [
  { label: "Hiekka", memory: sandMemory },
  {
    label: "Pallo",
    memory: {
      src: ballPhoto,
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
