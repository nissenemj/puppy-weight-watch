import { ArrowRight, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";
import SEO from "@/components/SEO";
import {
  exampleBook,
  exampleBookPages,
  exampleScrapbookPages,
} from "@/features/annual-book/exampleBook";
import { StoryView } from "./StoryView";
import type { Moment, StoryInput } from "./story";

const memories: Moment[] = [
  ...exampleBook.entries.map((e) => {
    const [title, ...body] = e.caption.split("\n");
    const page = exampleBookPages.find(
      (p) =>
        p.page.entries.some((row) => row.id === e.id) &&
        p.page.key.startsWith("2026-"),
    );
    return {
      id: e.id,
      title,
      date: e.date,
      text: body.join("\n"),
      image: e.image
        ? {
            kind: "example" as const,
            src: e.image,
            alt: "Kultaisennoutajan pentu kotona",
          }
        : undefined,
      page: page ? "/muistokirja?sivu=" + page.slug : undefined,
    };
  }),
  ...exampleScrapbookPages.map((p) => ({
    id: p.id,
    title: p.title,
    date: p.date,
    text: p.caption,
    image: p.image
      ? { kind: "example" as const, src: p.image, alt: p.imageDescription }
      : undefined,
    page:
      "/muistokirja?sivu=" +
      exampleBookPages.find((item) => item.page.scrapbook?.id === p.id)?.slug,
  })),
];
const demo: StoryInput = {
  demo: true,
  memories,
  weights: exampleBook.weights.map((w) => ({
    id: w.date,
    date: w.date,
    weight: w.kg,
  })),
  name: exampleBook.puppyName,
};
export default function ExampleStory() {
  return (
    <div className="gs-public">
      <SEO
        title="Nupun kasvutarina | Pentulaskuri"
        description="Selaa pennun ensimmäisen vuoden kuvia ja punnituksia. Kokeile Nupun esimerkkitarinaa."
      />
      <header className="gs-title">
        <div>
          <p>
            Esimerkkikirja · {memories.length} kuvaa · {demo.weights.length}{" "}
            punnitusta
          </p>
          <h1>
            Nupun <em>kasvutarina</em>
          </h1>
        </div>
        <Link to="/muistokirja">
          <BookOpen size={19} aria-hidden /> <span>Esimerkkikirja</span>
        </Link>
      </header>
      <StoryView input={demo} />
      <div className="gs-next">
        <p>
          Nuppu ja punnitukset ovat kuvitteellisia. Kuvat on luotu tekoälyllä.
        </p>
        <Link to="/puppy-book-landing#kokeile-kantta">
          Tee oma kasvutarina <ArrowRight size={17} aria-hidden />
        </Link>
      </div>
    </div>
  );
}
