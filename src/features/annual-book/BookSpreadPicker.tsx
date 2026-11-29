import { useState } from "react";
import { BookPhotoSpread } from "@/components/BookPhotoSpread";
import { exampleSpreads } from "./exampleSpreads";

export function BookSpreadPicker() {
  const [selected, setSelected] = useState(0);
  const { memory } = exampleSpreads[selected];

  return (
    <div className="book-spread-picker">
      <div className="book-spread-options" role="group" aria-label="Valitse esimerkkiaukeama">
        {exampleSpreads.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={selected === index}
            aria-controls="book-example-spread"
            onClick={() => setSelected(index)}
          >
            {label}
          </button>
        ))}
      </div>
      <div id="book-example-spread">
        <BookPhotoSpread animated memory={memory} />
      </div>
      <p className="sr-only" role="status">{memory.title}</p>
    </div>
  );
}
