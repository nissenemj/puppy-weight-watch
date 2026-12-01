import { useState } from "react";

export function useRememberedFood(
  stage: "puppy" | "adult",
  foods: readonly { id: string }[],
) {
  const key = `pentulaskuri-food-${stage}-v1`;
  const [remembered, setRemembered] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return foods.find((food) => food.id === stored)?.id ?? "";
    } catch {
      return "";
    }
  });
  const [notice, setNotice] = useState("");
  function remember(id: string) {
    try {
      if (id) localStorage.setItem(key, id);
      else localStorage.removeItem(key);
      setRemembered(id);
      setNotice(
        id
          ? "Ruokavalinta tallennettu tähän selaimeen."
          : "Ruokavalinta poistettu selaimen muistista.",
      );
    } catch {
      setNotice("Ruokavalintaa ei voitu muuttaa selaimen muistissa.");
    }
  }
  return { remembered, remember, notice };
}
