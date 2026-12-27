import {
  SCRAPBOOK_TOPICS,
  type ScrapbookDraft,
  type ScrapbookPage,
} from "./scrapbook";

// The trial editor starts with one placeholder. Keep any page the owner has edited.
export function withMemory(
  draft: ScrapbookDraft,
  page: ScrapbookPage,
): ScrapbookDraft {
  const first = draft.pages[0];
  const empty =
    draft.pages.length === 1 &&
    first.topic === "moment" &&
    first.title === SCRAPBOOK_TOPICS.moment.title &&
    first.layout === "polaroid" &&
    first.sticker === "none" &&
    !first.image &&
    !first.caption &&
    !first.quote &&
    !first.date &&
    !first.imageDescription;
  if (!empty && draft.pages.length >= 24) {
    throw new Error(
      "Kirjan kaikki 24 sivua ovat käytössä. Avaa kirja ja vapauta sivu uudelle muistolle.",
    );
  }
  const pages = empty ? [page] : [...draft.pages, page];
  return { ...draft, selectedPageId: page.id, pages };
}
