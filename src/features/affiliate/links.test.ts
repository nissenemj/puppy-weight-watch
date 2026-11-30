import { describe, expect, it } from "vitest";
import { PETEN_DESTINATIONS, readAdtractionLinks } from "./links";

const destination = "royal-canin-mini-puppy-fi";
const exactProduct = PETEN_DESTINATIONS[destination];
const trackingUrl = `https://track.adtraction.com/t/t?a=1&as=2&t=2&tk=1&epi=ruokalaskuri&url=${encodeURIComponent(exactProduct)}`;

describe("Adtraction configuration", () => {
  it("uses the full generated link for the exact destination", () => {
    expect(
      readAdtractionLinks(JSON.stringify({ [destination]: trackingUrl })),
    ).toEqual({
      [destination]: trackingUrl,
    });
  });

  it("ignores malformed, unmatched and untrusted links", () => {
    expect(readAdtractionLinks("bad JSON")).toEqual({});
    expect(
      readAdtractionLinks(
        JSON.stringify({
          preparation: trackingUrl,
          unknown: trackingUrl,
          [destination]: trackingUrl.replace(
            "track.adtraction.com",
            "other.example",
          ),
        }),
      ),
    ).toEqual({});
    expect(
      readAdtractionLinks(
        JSON.stringify({
          [destination]: `${trackingUrl}&url=https://other.example`,
        }),
      ),
    ).toEqual({});
  });
});
