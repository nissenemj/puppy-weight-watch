import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { PUPPY_DOG_FOODS } from "@/data/puppyDogFoods";
import AdvancedFoodCalculator from "../AdvancedFoodCalculator";

function renderCalculator() {
  const client = new QueryClient();
  client.setQueryData(["peten-food-offers"], { checkedAt: Date.now() / 1000, offers: {} });
  render(<QueryClientProvider client={client}><MemoryRouter><AdvancedFoodCalculator /></MemoryRouter></QueryClientProvider>);
}

function select(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

function showPortion(food: string, weight: string, age: string) {
  renderCalculator();
  select("Käytössä oleva penturuoka", food);
  select("Arvioitu aikuispaino taulukossa", weight);
  select("Pennun ikä taulukossa", age);
  fireEvent.click(screen.getByRole("button", { name: "Laske päiväannos" }));
  return within(
    screen.getByRole("region", { name: "Pennun ruoka-annoksen tulos" }),
  );
}

describe("valmistajan penturuokataulukko", () => {
  it.each([
    ["hau-hau-puppy", "20", "3–4", "4", "200 g", "50 g / ateria"],
    [
      "brit-care-hypoallergenic-puppy",
      "10",
      "4–6",
      "3",
      "130 g",
      "43,3 g / ateria",
    ],
    ["royal-canin-labrador-puppy", "32", "4", "4", "312 g", "78 g / ateria"],
    ["royal-canin-mini-puppy-fi", "2,5", "4", "2", "65 g", "32,5 g / ateria"],
    ["royal-canin-x-small-puppy-fi", "2,5", "4", "2", "66 g", "33 g / ateria"],
    ["royal-canin-giant-puppy-fi", "60", "8", "4", "760 g", "190 g / ateria"],
    ["royal-canin-maxi-puppy-fi", "32", "13", "4", "340 g", "85 g / ateria"],
    [
      "royal-canin-medium-puppy-fi",
      "20",
      "5",
      "3",
      "310 g",
      "103,3 g / ateria",
    ],
    [
      "brit-care-hypoallergenic-junior-large",
      "40",
      "6–12",
      "2",
      "380 g",
      "190 g / ateria",
    ],
  ])(
    "näyttää oikean taulukkoannoksen ja lähteen, %s",
    (product, weight, age, meals, day, meal) => {
      const result = showPortion(product, weight, age);
      expect(result.getByText(day, { exact: true })).toBeInTheDocument();
      fireEvent.click(result.getByText("Jaa aterioille"));
      select("Aterioita päivässä", meals);
      expect(result.getByText(new RegExp(meal))).toBeInTheDocument();
      expect(
        result.getByRole("link", { name: "Valmistajan annosteluohje" }),
      ).toHaveAttribute("href", expect.stringMatching(/^https:\/\//));
    },
  );

  it("näyttää märkäruoan pussit, grammojen desimaalit ja kaksi eri pakkausta", () => {
    const result = showPortion("royal-canin-mini-puppy-gravy", "5", "4");
    expect(screen.getByRole("link", { name: /12 × 85 g/ })).toHaveTextContent("noin 2,2 vrk");
    expect(screen.getByRole("link", { name: /48 × 85 g/ })).toHaveTextContent("noin 8,7 vrk");
    expect(result.getByText("467,5 g")).toBeInTheDocument();
    expect(result.getByText(/5,5 annospussia/)).toBeInTheDocument();
    const weights = screen.getByLabelText<HTMLSelectElement>("Arvioitu aikuispaino taulukossa");
    expect(Array.from(weights.options, option => option.value)).toEqual(["", "2", "2,5", "3", "3,5", "4", "5", "6", "7", "8", "10"]);
    expect(screen.getByRole("link", { name: /12 × 85 g/ })).toHaveAttribute("href", expect.stringContaining("?pid=139342"));
    expect(screen.getByRole("link", { name: /48 × 85 g/ })).toHaveAttribute("href", expect.stringContaining("48x85g-1393421393424"));
  });

  it.each([
    ["2", "212,5"], ["2,5", "255"], ["3", "297,5"], ["3,5", "340"],
  ])("näyttää %s kg:n lähderivin ja poistaa aiemman tuloksen sekä ostolinkit", (weight, grams) => {
    showPortion("royal-canin-mini-puppy-gravy", "5", "4");
    select("Arvioitu aikuispaino taulukossa", weight);
    expect(screen.getByText(/tuotekuvauksessa aikuispainoksi ilmoitetaan 4–10 kg/)).toBeVisible();
    const chart = within(screen.getByRole("table", { name: `Valmistajan lähdetaulukko, aikuispaino ${weight} kg` }));
    expect(chart.getByRole("row", { name: `4 kk ${grams}` })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Laske päiväannos" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Pennun ruoka-annoksen tulos" })).toBeNull();
    expect(screen.queryByRole("link", { name: /Peten Koiratarvike/ })).toBeNull();
    select("Arvioitu aikuispaino taulukossa", "4");
    expect(screen.getByRole("button", { name: "Laske päiväannos" })).toBeEnabled();
  });

  it("käyttää sekaruokinnan omaa taulukkoa ja pitää märkäruoan, nappulat ja pakkausten riittävyyden erillään", () => {
    showPortion("royal-canin-mini-puppy-gravy", "5", "4");
    fireEvent.click(screen.getByRole("radio", { name: "Märkäruoka ja nappulat" }));
    expect(screen.queryByRole("region", { name: "Pennun ruoka-annoksen tulos" })).toBeNull();
    expect(screen.queryByRole("link", { name: /12 × 85 g/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Laske päiväannos" }));
    const result = within(screen.getByRole("region", { name: "Pennun ruoka-annoksen tulos" }));
    expect(result.getByText("1 annospussi").parentElement).toHaveTextContent("1 annospussi (85 g)");
    expect(result.getByText("89 g").parentElement).toHaveTextContent("89 g Royal Canin Mini Puppy -kuivaruokaa");
    expect(result.queryByText(/kcal|467,5/)).toBeNull();
    fireEvent.click(result.getByText("Jaa aterioille"));
    select("Aterioita päivässä", "2");
    expect(result.getByText("42,5 g märkäruokaa ja 44,5 g nappuloita / ateria.")).toBeVisible();
    expect(screen.getByRole("link", { name: /12 × 85 g/ })).toHaveTextContent("noin 12 vrk");
    expect(screen.getByRole("link", { name: /48 × 85 g/ })).toHaveTextContent("noin 48 vrk");
    select("Arvioitu aikuispaino taulukossa", "2,5");
    const chart = within(screen.getByRole("table", { name: /Valmistajan lähdetaulukko, aikuispaino 2,5 kg/ }));
    expect(chart.getByRole("row", { name: "4 kk 44" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Laske päiväannos" })).toBeNull();
    expect(screen.queryByRole("link", { name: /48 × 85 g/ })).toBeNull();
    select("Käytössä oleva penturuoka", "royal-canin-mini-puppy-fi");
    expect(screen.queryByRole("radio", { name: "Märkäruoka ja nappulat" })).toBeNull();
    select("Käytössä oleva penturuoka", "royal-canin-mini-puppy-gravy");
    expect(screen.getByRole("radio", { name: "Pelkkä märkäruoka" })).toBeChecked();
  });

  it("säilyttää vehnä- ja kanarajaukset ja kertoo, mikä tieto puuttuu", () => {
    renderCalculator();
    fireEvent.click(screen.getByText("Suodata proteiinin ja ainesosien mukaan"));
    for (const name of ["Vehnä", "Kana"]) fireEvent.click(screen.getByRole("checkbox", { name }));
    expect(within(screen.getByLabelText("Käytössä oleva penturuoka")).getAllByRole("option")).toHaveLength(4);
    fireEvent.click(screen.getByRole("checkbox", { name: "Herne" }));
    fireEvent.click(screen.getByText(/Tarkista tuotetiedot/));
    const mush = screen.getByRole("link", { name: /MUSH Everyday Iceblue/ }).closest("li")!;
    expect(mush).toHaveTextContent("Reseptistä poissuljettu · kana");
    expect(mush).toHaveTextContent("Poissulku vahvistamatta · vehnä");
    expect(mush).toHaveTextContent("ei ole varmistettua annostaulukkoa");
    expect(screen.queryByRole("link", { name: /Brit Care Dog Hypoallergenic/ })).toBeNull();
    expect(within(screen.getByLabelText("Käytössä oleva penturuoka")).getAllByRole("option")).toHaveLength(1);
    for (const name of ["Vehnä", "Kana"]) expect(screen.getByRole("checkbox", { name })).toBeChecked();
  });

  it("ei täydennä valmistajan tyhjää taulukkosolua", () => {
    const result = showPortion(
      "brit-care-hypoallergenic-puppy",
      "25",
      "3–4",
    );
    expect(result.getByText(/taulukossa ei ole annosta/)).toBeInTheDocument();
    expect(result.queryByText(/g \/ ateria/)).not.toBeInTheDocument();
  });

  it("ei käytä Maxi Puppyn tarkistamatonta solua", () => {
    const result = showPortion("royal-canin-maxi-puppy-fi", "32", "12");
    expect(result.getByText(/taulukossa ei ole annosta/)).toBeInTheDocument();
    expect(result.queryByText(/442 g|342 g|g \/ ateria/)).not.toBeInTheDocument();
  });

  it("näyttää Giant Junioriin siirtymisen ilman annosta", () => {
    const result = showPortion("royal-canin-giant-puppy-fi", "60", "9");
    expect(result.getByText("Valmistaja ohjaa vaihtamaan ruokaa")).toBeInTheDocument();
    expect(result.getByText(/Giant Junior/)).toBeInTheDocument();
    expect(result.queryByText(/g \/ ateria/)).not.toBeInTheDocument();
  });

  it("näyttää valitun painon annokset ja siirtymän aikuisruokaan ilman annosta", () => {
    renderCalculator();
    select("Käytössä oleva penturuoka", "royal-canin-medium-puppy-fi");
    select("Arvioitu aikuispaino taulukossa", "11");
    fireEvent.click(screen.getByText("Valitun ruoan ruokintataulukko"));
    const chart = within(
      screen.getByRole("table", { name: "Päiväannokset, aikuispaino 11 kg" }),
    );
    expect(chart.getByRole("row", { name: "3 kk 182" })).toBeInTheDocument();
    expect(
      chart.getByRole("row", { name: "12 kk Ei taulukkoannosta" }),
    ).toBeInTheDocument();
    select("Pennun ikä taulukossa", "12");
    fireEvent.click(screen.getByRole("button", { name: "Laske päiväannos" }));
    expect(screen.getByText(/taulukossa ei ole annosta/)).toBeInTheDocument();
    expect(screen.queryByText(/kcal \/ päivä/)).not.toBeInTheDocument();
  });

  it("laskee energian taulukkoannoksesta ja tuotteen ilmoittamasta kcal/kg-arvosta", () => {
    const result = showPortion("royal-canin-mini-puppy-fi", "5", "4");
    expect(result.getByText(/448 kcal \/ päivä/)).toBeInTheDocument();
  });

  it("piilottaa vanhan tuloksen ja tyhjentää tuotekohtaiset valinnat tuotteen vaihtuessa", () => {
    showPortion("hau-hau-puppy", "20", "3–4");
    select("Käytössä oleva penturuoka", "royal-canin-labrador-puppy");
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(
      screen.getByLabelText("Arvioitu aikuispaino taulukossa"),
    ).toHaveValue("");
    expect(screen.getByLabelText("Pennun ikä taulukossa")).toHaveValue("");
  });

  it("tyhjentää valitun ruoan ja tuloksen, jos ainesosa rajataan pois", () => {
    showPortion("brit-care-hypoallergenic-puppy", "10", "4–6");
    const food = screen.getByLabelText("Käytössä oleva penturuoka");
    fireEvent.click(screen.getByText("Suodata proteiinin ja ainesosien mukaan"));
    select("Eläinproteiinin lähde", "lamb");
    expect(food).toHaveValue("brit-care-hypoallergenic-puppy");
    expect(screen.getByRole("region", { name: "Pennun ruoka-annoksen tulos" })).toBeInTheDocument();
    expect(within(food).getAllByRole("option")).toHaveLength(5);

    const chicken = screen.getByRole("checkbox", { name: /^Kana$/ });
    fireEvent.click(chicken);
    expect(chicken).toBeChecked();
    expect(food).toHaveValue("");
    expect(within(food).getAllByRole("option")).toHaveLength(1);
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(screen.getByText(/ei löydy laskuriruokaa/i)).toBeInTheDocument();

    fireEvent.click(chicken);
    expect(within(food).getAllByRole("option")).toHaveLength(5);
    fireEvent.click(screen.getByRole("button", { name: "Tyhjennä suodattimet" }));
    expect(within(food).getAllByRole("option")).toHaveLength(PUPPY_DOG_FOODS.length + 1);
  });
});
