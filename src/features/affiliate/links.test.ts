import { describe, expect, it } from "vitest";
import {
  PARTIOAITTA_DESTINATIONS,
  PETEN_DESTINATIONS,
  readAdtractionLinks,
} from "./links";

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

  it("accepts Partioaitta's branded tracker only for the matching destination", () => {
    const [headlamps, thermos] = Object.values(PARTIOAITTA_DESTINATIONS);
    const tracking = `https://in.partioaitta.fi/t/t?a=1&as=2&t=2&tk=1&epi=talvilenkki&url=${headlamps}`;
    expect(
      readAdtractionLinks(
        JSON.stringify({
          partioaitta_headlamps: tracking,
          partioaitta_thermos: tracking,
          [destination]: tracking.replace(headlamps, exactProduct),
        }),
      ),
    ).toEqual({ partioaitta_headlamps: tracking });
    expect(
      readAdtractionLinks(
        JSON.stringify({
          partioaitta_thermos: tracking
            .replace(headlamps, thermos)
            .replace("in.partioaitta.fi", "track.adtraction.com"),
        }),
      ),
    ).toEqual({});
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
