import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import AdultFoodCalculator from "../AdultFoodCalculator";

it("näyttää Britin painoluokat ja lisukeannokset myös rajapainolla", () => {
  render(<MemoryRouter><AdultFoodCalculator requestedFood="brit-premium-beef-with-tripe" /></MemoryRouter>);
  const weight = screen.getByRole("textbox", { name: /Nykyinen paino/ });
  const button = screen.getByRole("button", { name: /Laske aikuisen/ });
  fireEvent.click(screen.getByRole("checkbox", { name: /Koira on täysikasvuinen/ }));
  for (const [kg, expected] of [["31", 1], ["25", 2], ["71", 0]] as const) {
    fireEvent.change(weight, { target: { value: kg } });
    fireEvent.click(button);
    const result = within(screen.getByRole("region", { name: "Aikuisen ruoka-annoksen tulos" }));
    if (expected) {
      expect(result.getAllByRole("row")).toHaveLength(expected + 1);
      expect(result.getByText("250–415")).toBeInTheDocument();
      expect(result.queryByText(/kcal \/ päivä/)).toBeNull();
    } else {
      expect(result.getByRole("heading", { name: /ei ole tätä painoa/ })).toBeInTheDocument();
      expect(result.queryByRole("table")).toBeNull();
    }
  }
});
