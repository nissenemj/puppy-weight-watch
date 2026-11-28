import { useId, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { sendContactFeedback } from "@/services/contactFeedback";
import { trackGa4FoodIssue } from "@/utils/ga4";

const maxProductNameLength = 120;

export function MissingFoodFeedback({ stage }: { stage: "puppy" | "adult" }) {
  const id = useId();
  const reported = useRef(false);
  const sending = useRef(false);
  const [product, setProduct] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = product.trim();
    if (!name || name.length > maxProductNameLength || sending.current) return;

    const formData = new FormData(event.currentTarget);
    formData.set("message", name);
    formData.set("subject", "Ruokatoive ruokalaskuriin");
    formData.set("topic", "food_request");
    formData.set("life_stage", stage);

    sending.current = true;
    setStatus("sending");
    try {
      const response = await sendContactFeedback(formData);
      if (!response.ok) throw new Error("Feedback request failed");
      setProduct("");
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      sending.current = false;
    }
  }

  return (
    <details
      className="border-y border-stone-300 py-1"
      onToggle={(event) => {
        if (event.currentTarget.open && !reported.current) {
          reported.current = trackGa4FoodIssue(stage, "product");
        }
      }}
    >
      <summary className="min-h-11 cursor-pointer py-3 font-semibold underline underline-offset-4">
        En löydä ruokaani
      </summary>
      {status === "sent" ? (
        <p role="status" className="pb-3">
          Kiitos, tuote-ehdotus lähetettiin.
        </p>
      ) : (
        <form
          aria-label="Puuttuvan ruoan ilmoittaminen"
          className="space-y-3 pb-3"
          onSubmit={submit}
        >
          <label htmlFor={id} className="block font-medium">
            Ruoan nimi (vapaaehtoinen)
          </label>
          <p id={`${id}-help`} className="text-sm">
            Ehdota ruokaa valikoimaan. Kirjoita pakkauksesta tuotteen tarkka
            nimi ja maku.
          </p>
          <Input
            id={id}
            value={product}
            onChange={(event) => setProduct(event.target.value)}
            autoComplete="off"
            maxLength={maxProductNameLength}
            aria-describedby={`${id}-help`}
            disabled={status === "sending"}
          />
          <input
            name="_gotcha"
            type="text"
            style={{ display: "none" }}
            tabIndex={-1}
            autoComplete="off"
          />
          <Button
            type="submit"
            variant="outline"
            className="min-h-11"
            disabled={!product.trim() || status === "sending"}
          >
            {status === "sending" ? "Lähetetään…" : "Lähetä tuote-ehdotus"}
          </Button>
          {status === "error" && (
            <p role="alert" className="text-sm text-red-700">
              Ehdotusta ei voitu lähettää. Yritä uudelleen tai{" "}
              <Link to="/contact" className="underline underline-offset-4">
                lähetä palaute yhteydenottosivulta
              </Link>
              .
            </p>
          )}
          <p className="text-sm">
            Tuotenimi lähetetään Pentulaskurin ylläpidolle.
          </p>
        </form>
      )}
    </details>
  );
}
