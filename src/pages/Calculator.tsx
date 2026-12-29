import { PUPPY_DOG_FOODS } from "@/data/puppyDogFoods";
import { ADULT_DOG_FOODS } from "@/data/adultDogFoods";
import { MealPhoto } from "@/components/MealPhoto";
import { lazy, Suspense, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { PageIntro } from "@/components/PageIntro";
import AdvancedFoodCalculator from "@/components/AdvancedFoodCalculator";
import AdultFoodCalculator from "@/components/AdultFoodCalculator";
import "@/styles/adult-food.css";
import VeterinaryDisclaimer from "@/components/VeterinaryDisclaimer";
import { trackPageViewed } from "@/utils/analytics";

const BreederCard = lazy(() => import("@/features/food-calculation/BreederCard"));

const MANUFACTURER_LINKS = {
  kuivaruoat: [
    { name: "Brit", url: "https://brit-petfood.com/en/products/dogs/" },
    {
      name: "Hau-Hau Champion",
      url: "https://hauhau.fi/blogs/koiran-ruokinta/",
    },
    { name: "Royal Canin", url: "https://royalcanin.com/fi/dogs/products/" },
    { name: "Josera (saksaksi)", url: "https://www.josera.de/hundefutter.html" },
    { name: "Eukanuba", url: "https://www.eukanuba.eu/fi-fi/koira/kuivaruoka" },
    { name: "Hill's", url: "https://hillspet.fi/dog-food" },
  ],
  raakaruoat: [
    { name: "MUSH", url: "https://www.mushbarf.com/raakaruoka/koiran-raakaruokinta/koiranpennun-raakaruokinta/" },
    { name: "Best-In", url: "https://best-in.fi/koiranruokinta/" },
    { name: "Kennelpakaste", url: "https://kennelpakaste.fi/" },
  ],
  markaruoat: [
    { name: "Dagsmark", url: "https://dagsmarkpetfood.fi/blogs/oppaat/" },
  ],
};

export default function Calculator() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedFood = searchParams.get("ruoka");
  const mixedRequested = requestedFood === "royal-canin-mini-puppy-gravy" && searchParams.get("tapa") === "seka";
  const adult = searchParams.get("vaihe") === "aikuinen";
  useEffect(() => {
    trackPageViewed("Calculator", "/calculator");
  }, []);
  if (searchParams.get("kortti") === "pentu")
    return (
      <div className="site-page site-tool site-food-page">
        <SEO title="Kasvattajan maksuton ruokakortti" description="Tee QR-kortti pentueen ruoasta uusiin koteihin." />
        <Suspense fallback={<p role="status">Avataan ruokakorttia…</p>}>
          <BreederCard key={requestedFood} initial={requestedFood} />
        </Suspense>
        <Footer />
      </div>
    );
  const sharedFood = !adult && searchParams.get("utm_source") === "kasvattaja"
    ? PUPPY_DOG_FOODS.find(f => f.id === requestedFood) : undefined;
  return (
    <div className="site-page site-tool site-food-page">
      <SEO
        title="Ruokalaskuri pennulle ja aikuiselle koiralle"
        siteName="Pentulaskuri"
        description="Laske koiran päiväannos, katso kuinka pitkään pakkaus riittää ja vertaile päivän hintaa. Valitse pentu- tai aikuisruoka ja tarkista valmistajan ohje."
      />
      <PageIntro
        title="Ruokamäärät arkeen."
        description={sharedFood ? "Ruokakortin tuote on valittu. Tarkista pakkaus ja valitse oman pentusi painoluokka ja ikä." :
          `Katso päiväannos, pakkauksen riittävyys ja hinta päivässä. Valittavana ${PUPPY_DOG_FOODS.length} penturuokaa ja ${ADULT_DOG_FOODS.length} aikuisruokaa.`}
      />
      <div className="dog-life-stage">
        <label htmlFor="food-life-stage">Koiran elämänvaihe</label>
        <select
          id="food-life-stage"
          name="dog-life-stage"
          value={adult ? "aikuinen" : "pentu"}
          onChange={(event) => {
            const next = new URLSearchParams(searchParams);
            next.delete("ruoka");
            next.delete("tapa");
            if (event.target.value === "aikuinen")
              next.set("vaihe", "aikuinen");
            else next.delete("vaihe");
            setSearchParams(next, { replace: true, preventScrollReset: true });
          }}
        >
          <option value="pentu">Pentu, kasvu on vielä kesken</option>
          <option value="aikuinen">Aikuinen, täysikasvuinen koira</option>
        </select>
      </div>
      {adult ? <AdultFoodCalculator key={requestedFood} requestedFood={requestedFood} /> : <AdvancedFoodCalculator
        key={`${requestedFood}-${mixedRequested}`}
        mixedRequested={mixedRequested}
        requestedFood={requestedFood}
      />}
      <section
        className="site-manufacturers"
        aria-labelledby="manufacturer-title"
      >
        <h2 id="manufacturer-title">Ruokavalmistajien ohjeet</h2>
        <p>
          Tarkista valitun tuotteen ajantasainen annosteluohje pakkauksesta tai
          valmistajalta. Tuotteiden koostumus ja annostelu voivat vaihdella.
        </p>
        <div className="site-manufacturer-links">
          {Object.values(MANUFACTURER_LINKS)
            .flat()
            .map((m) => (
              <a
                key={m.name}
                href={m.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {m.name}
                <ExternalLink size={16} aria-hidden="true" />
                <span className="sr-only"> (avautuu uuteen välilehteen)</span>
              </a>
            ))}
        </div>
      </section>
      <MealPhoto />
      <VeterinaryDisclaimer variant="compact" />
      <Footer />
    </div>
  );
}
